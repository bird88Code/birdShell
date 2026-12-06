const { build } = require('electron-builder')
const { basename, dirname, join, resolve } = require('path')
const {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync
} = require('fs')

const root = resolve(__dirname, '../../..')
const config = require('../electron-builder.json')
const { version } = require('../../../package.json')
const installSource = resolve(root, 'work/app/lib/install-src.js')
const portableSource = "module.exports = 'birdshell-win-x64-portable.zip'\n"

// prepare.js creates these two directories for the other packaging targets.
// The portable build never reads them, so remove them again when they are empty
// instead of leaving empty folders in dist.
function cleanPrepareLeftovers () {
  for (const dir of [resolve(root, 'dist/latest'), resolve(root, 'dist/v' + version)]) {
    if (existsSync(dir) && readdirSync(dir).length === 0) {
      rmSync(dir, { recursive: true, force: true })
    }
  }
}

// A running birdShell keeps a lock on its exe. Check it before touching the
// output: partly deleting the folder first would leave a broken install, and
// moving birdShell-data away from a live app is worse.
function assertNotRunning (output) {
  const exe = join(output, 'win-unpacked', 'birdShell.exe')
  if (!existsSync(exe)) return
  const probe = exe + '.lock-probe'
  try {
    renameSync(exe, probe)
    renameSync(probe, exe)
  } catch (error) {
    throw new Error(
      `birdShell is still running from ${output}. Close it, then run the build again.\n${error.message}`
    )
  }
}

async function buildPortable () {
  const output = resolve(root, process.env.BIRDSHELL_PORTABLE_OUTPUT || 'dist/birdshell')
  const dataDir = join(output, 'win-unpacked', 'birdShell-data')
  // Same volume as output, so the data survives a clean without copying it.
  const dataStash = join(dirname(output), '.' + basename(output) + '-data-stash')
  const originalSource = readFileSync(installSource)
  let dataStashed = false
  cleanPrepareLeftovers()
  try {
    assertNotRunning(output)
    // The portable app stores connections/settings next to the exe. A rebuild
    // must not throw them away, so move the data aside while the output is
    // cleaned and put it back after the new unpacked app exists.
    if (existsSync(dataDir)) {
      rmSync(dataStash, { recursive: true, force: true })
      renameSync(dataDir, dataStash)
      dataStashed = true
      console.log('preserving portable user data: ' + dataDir)
    }
    rmSync(output, { recursive: true, force: true })
    writeFileSync(installSource, portableSource)
    await build({
      projectDir: root,
      win: ['zip'],
      x64: true,
      publish: 'never',
      config: {
        ...config,
        npmRebuild: false,
        artifactName: 'birdShell-' + version + '-win-x64-portable.zip',
        extraFiles: [
          { from: 'LICENSE', to: 'LICENSE.birdShell.txt' },
          { from: 'node_modules/@fontsource/maple-mono/LICENSE', to: 'licenses/Maple-Mono.txt' }
        ],
        win: {
          target: ['zip'],
          executableName: 'birdShell',
          icon: 'src/app/assets/bird-shell.ico'
        },
        directories: { ...config.directories, output }
      }
    })
    rmSync(join(output, 'builder-debug.yml'), { force: true })
    cleanPrepareLeftovers()
    console.log('portable package ready: ' + join(output, 'birdShell-' + version + '-win-x64-portable.zip'))
  } finally {
    writeFileSync(installSource, originalSource)
    if (dataStashed) {
      mkdirSync(dirname(dataDir), { recursive: true })
      renameSync(dataStash, dataDir)
    }
  }
}

buildPortable().catch(error => {
  console.error(error)
  process.exitCode = 1
})
