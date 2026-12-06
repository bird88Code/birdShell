import copy from 'json-deep-copy'
import { action } from 'manate'
import { settingMap } from '../common/constants'
import { getData } from '../common/db'
import download from '../common/download'
import { confirmBackupExport } from '../components/setting-panel/backup-confirmation'
import { fixBookmarks } from '../common/db-fix'
import { collectUncategorizedBookmarks } from '../common/bookmark-uncategorized'
import dayjs from 'dayjs'
import { runImportTask } from '../common/import-task'

const e = window.translate
const backupTables = [
  settingMap.bookmarks,
  'bookmarkGroups',
  settingMap.terminalThemes,
  settingMap.quickCommands,
  settingMap.profiles,
  settingMap.aiConfigs,
  settingMap.addressBookmarks,
  settingMap.workspaces,
  settingMap.triggers
]

// Keep connection session credentials, machine paths and retired online
// settings out of backup configuration. Saved connection entries still export.
const localConfigKeys = [
  'tokenElecterm',
  'host',
  'port',
  'server',
  'wsHost',
  'wsPort',
  'useSystemTitleBar',
  'sessionLogPath',
  'syncSetting',
  'dataSyncSelected'
]

function stripLocalConfigKeys (conf) {
  if (!conf || typeof conf !== 'object') return conf
  const safe = { ...conf }
  for (const k of localConfigKeys) {
    delete safe[k]
  }
  return safe
}

function applyImportedConfig (store, config) {
  if (!config || typeof config !== 'object') return
  const clean = store.importLegacyAIConfig(stripLocalConfigKeys(config))
  if (clean.activeAIConfigId && !store.aiConfigs.some(item => item.id === clean.activeAIConfigId)) {
    delete clean.activeAIConfigId
  }
  store.setConfig(clean)
  if (config.theme) {
    store.setTheme(config.theme)
  }
}

function prepareImportedItems (store, name, rows) {
  if (name === settingMap.terminalThemes) return store.fixThemes(rows)
  if (name === settingMap.bookmarks) return fixBookmarks(rows)
  return rows
}

export default Store => {
  Store.prototype.handleExportAllData = async function () {
    if (!await confirmBackupExport()) return false
    const { store } = window
    const objs = {}
    for (const n of backupTables) {
      objs[n] = [...store.getItems(n)]
      const order = await getData(`${n}:order`)
      if (order && order.length) {
        objs[n].sort((a, b) => {
          const ai = order.findIndex(r => r === a.id)
          const bi = order.findIndex(r => r === b.id)
          return ai - bi
        })
      }
    }
    objs.config = stripLocalConfigKeys(store.config)
    const text = JSON.stringify(objs)
    const name = dayjs().format('YYYY-MM-DD-HH-mm-ss') + '-birdshell-all-data.json'
    return download(name, text)
  }

  Store.prototype.importAll = async function (file) {
    const txt = file.fileContent !== undefined
      ? file.fileContent
      : await window.fs.readFile(file.filePath)
    const { store } = window
    const objs = JSON.parse(txt)
    // Backups made before AI configurations had their own table only carry
    // the active configuration in settings. Keep other local configurations.
    const names = backupTables.filter(n => n !== settingMap.aiConfigs || n in objs)
    const fixed = {}
    for (const n of names) {
      fixed[n] = prepareImportedItems(store, n, objs[n] || [])
    }
    // Import replaces data sets, so the store has to end up holding exactly
    // `fixed`. Keep a copy of what it holds now: if the import is cancelled or
    // throws, this goes back, so the store and the watcher snapshots agree
    // again and the watcher restart cannot be mistaken for a mass deletion.
    const backup = new Map(
      names.map(n => [n, copy(store.getItems(n))])
    )
    const { cancelled, error } = await runImportTask({
      title: e('import'),
      batch: 200,
      stopWatchers: names,
      // Clearing happens *inside* the task, i.e. while the watchers are
      // stopped, rather than before it. Doing it earlier meant the empty store
      // was already in place while the snapshots still described the full
      // table, so any path that restarted a watcher without the import having
      // finished (cancel, throw) deleted every record on disk.
      steps: [
        {
          label: e('import'),
          weight: 1,
          run: () => {
            action(() => {
              for (const n of names) {
                store.setItems(n, [])
              }
            })()
          }
        },
        // one chunked step per data set (bookmarks, groups, themes, ...),
        // so the progress bar advances per batch instead of per data set
        ...names.map((n) => {
          const arr = fixed[n]
          return {
            label: n,
            items: arr,
            process: (chunk) => {
              store[n].push(...chunk)
            }
          }
        }),
        // the same sweep the bookmarks-only import does: a bookmark the file
        // left without a category reference is invisible in the sidebar tree,
        // which is built from those references
        {
          label: e('bookmarkCategory'),
          weight: 1,
          run: () => {
            action(() => {
              collectUncategorizedBookmarks(store.bookmarks, store.bookmarkGroups)
            })()
          }
        }
      ],
      // The import did not complete: put the store back the way it was so the
      // watcher restart below is a no-op instead of deleting the untouched
      // records. (import-task.js also reseeds each watcher before restarting.)
      onAbort: () => {
        action(() => {
          for (const [n, arr] of backup) {
            store.setItems(n, copy(arr))
          }
        })()
      }
    })
    if (!cancelled && !error) {
      applyImportedConfig(store, objs.config)
    }
  }
}
