export const birdTitleHeight = 46
export const birdTabsHeight = 42
export const birdControlHeight = 44
export const birdFilesHeaderHeight = 44

export function isBirdShell (store) {
  return !window.et.isWebApp && !store.isMobile && store.isWindowControlsOverlay
}

export function getBirdColumns (width, monitorOpen) {
  return {
    left: Math.round(Math.min(264, Math.max(178, width * 0.166))),
    right: monitorOpen && width >= 1024
      ? Math.round(Math.min(320, Math.max(218, width * 0.2)))
      : 0
  }
}

export function birdText (chinese, english) {
  const language = window.store.config.language || window.initLanguage
  return /^zh(?:[-_]|$)/i.test(language || '') ? chinese : english
}
