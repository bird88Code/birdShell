export const birdTitleHeight = 46
export const birdTabsHeight = 42
export const birdControlHeight = 44
export const birdFilesHeaderHeight = 44

// Keep these in sync with bird-shell.css: the docked monitor starts at 1024px
// and the toolbar's "Run commands" button is hidden at 1100px and below.
export const birdMonitorBreakpoint = 1024
export const birdScriptsBreakpoint = 1101

export function isBirdShell (store) {
  return !window.et.isWebApp && !store.isMobile &&
    (store.hasBirdWindowControls || store.isWindowControlsOverlay)
}

export function getBirdColumns (width, monitorOpen) {
  return {
    left: Math.round(Math.min(264, Math.max(178, width * 0.166))),
    right: monitorOpen && width >= birdMonitorBreakpoint
      ? Math.round(Math.min(320, Math.max(218, width * 0.2)))
      : 0
  }
}

export function birdText (chinese, english) {
  // Some form configs call this at module scope, before the store is created,
  // so read the language the renderer booted with when the store is not there.
  const language = window.store?.config?.language || window.initLanguage
  return /^zh(?:[-_]|$)/i.test(language || '') ? chinese : english
}

// Settings that describe upstream chrome the A version no longer renders.
// They stay readable in saved config (local import and export still support them), but
// the portable build must not offer an editor for something that cannot take
// effect. The decision follows the platform, never the window width.
export const birdLegacySettingKeys = [
  'checkUpdateOnStart',
  'remoteMonitorBarEnabled',
  'leftSideBarIcons',
  'sshSftpSplitView',
  'useSystemTitleBar'
]

export function birdHidesSetting (key, { webApp, mobile, windowControlsOverlay }) {
  return birdLegacySettingKeys.includes(key) &&
    !webApp && !mobile && !!windowControlsOverlay
}

export function isBirdSettingHidden (store, key) {
  return birdHidesSetting(key, {
    webApp: !!(window.et && window.et.isWebApp),
    mobile: !!(store && store.isMobile),
    windowControlsOverlay: !!(store && (store.hasBirdWindowControls || store.isWindowControlsOverlay))
  })
}
