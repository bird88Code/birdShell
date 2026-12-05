// Capability rules shared by the A-version toolbar and the window shell.
// The breakpoints live in design.js so the column maths and the menus agree.
import {
  birdMonitorBreakpoint,
  birdScriptsBreakpoint
} from './design.js'

export { birdMonitorBreakpoint, birdScriptsBreakpoint }

export function isBirdSshTab (tab) {
  return !!tab && !!tab.host && (!tab.type || tab.type === 'ssh')
}

// What the active tab can actually do. A file-only SFTP tab is still an SSH
// tab with `enableSsh: false`, so it must not offer terminal actions.
export function birdTabActions (tab) {
  return {
    terminal: !!tab && tab.enableSsh !== false,
    sftp: !!tab && tab.enableSftp !== false,
    ssh: isBirdSshTab(tab)
  }
}

export function birdShowsScriptsButton (width) {
  return Number.isFinite(width) ? width >= birdScriptsBreakpoint : true
}

export function birdCanDockMonitor (width) {
  return Number.isFinite(width) ? width >= birdMonitorBreakpoint : true
}

export function birdMonitorOverlayWidth (width) {
  return Number.isFinite(width)
    ? Math.round(Math.min(360, Math.max(280, width * 0.34)))
    : 320
}

// Menu keys for the current tab, in display order. Callers map keys to the
// actual menu items so a tab never shows an action it cannot perform.
export function birdSessionMenuKeys (tab, width) {
  const { terminal, ssh } = birdTabActions(tab)
  const keys = []
  if (terminal && ssh) keys.push('monitor')
  if (terminal) keys.push('search')
  if (terminal) keys.push('files')
  if (terminal && ssh) keys.push('file-tab')
  if (terminal) keys.push('clear')
  keys.push('settings')
  if (terminal && !birdShowsScriptsButton(width)) keys.push('scripts')
  return keys
}
