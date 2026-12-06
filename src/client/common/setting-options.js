import { isWin, webAppHiddenSettings, settingMap, noTerminalBgValue, textTerminalBgValue } from './constants'

export const commonSettingToggles = [
  'autoRefreshWhenSwitchToSftp',
  'showHiddenFilesOnSftpStart',
  'screenReaderMode',
  'disableConnectionHistory',
  'disableTransferHistory',
  'checkUpdateOnStart',
  'useSystemTitleBar',
  'confirmBeforeExit',
  'hideIP',
  'allowMultiInstance',
  'disableDeveloperTool',
  'switchTabOnHover',
  'doubleClickToOpenBookmark',
  'disableTabIndex',
  'onlyShowTitleInTab',
  'disableShortcutBar',
  'autoDistributeTabsWhenLayoutChange',
  'debug'
]

export const terminalSettingToggles = [
  'cursorBlink',
  'scrollOnEraseInDisplay',
  'rightClickSelectsWord',
  'mouseEventsRequireAlt',
  'copyWhenSelect',
  'disableConfirmForLargeClipboardContent',
  'ctrlOrMetaOpenTerminalLink',
  'sftpPathFollowSsh',
  'sshSftpSplitView',
  'showCmdSuggestions',
  'autoReconnectTerminal',
  'restoreTerminalSessionOnReload'
]

export function isSettingAvailable (name) {
  return !(window.et.isWebApp && webAppHiddenSettings.includes(name)) &&
    !(isWin && name === 'useSystemTitleBar')
}

export function uiThemes (store) {
  return store.getSidebarList(settingMap.terminalThemes).filter(d => d.id && d.name && d.uiThemeConfig)
}

export const cursorStyles = [
  { id: 'block', title: '▊' },
  { id: 'underline', title: '_' },
  { id: 'bar', title: '|' }
]
export const backspaceModes = ['^?', '^H']
export const keywordColors = ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']

export function backgroundOptions (e, isGlobal) {
  const options = [
    { value: '', desc: e('default') },
    { value: noTerminalBgValue, desc: e('noTerminalBg') },
    { value: textTerminalBgValue, desc: `📝 ${e('editWithTextEditor')}` }
  ]
  if (isGlobal) {
    options.push(
      { value: 'index', desc: e('tabNumber') },
      { value: 'randomShape', desc: `🎨 ${e('randomShape')}` }
    )
  }
  return options
}
