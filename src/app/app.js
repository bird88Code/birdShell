/**
 * app entry
 */
const { app: electronApp, dialog } = require('electron')
const { mkdirSync } = require('fs')
const { resolve } = require('path')
const { appPath } = require('./common/app-props')
const profilePath = resolve(process.env.DATA_PATH || appPath, 'profile')
mkdirSync(profilePath, { recursive: true })
electronApp.setPath('userData', profilePath)
const log = require('./common/log')
const { createApp } = require('./lib/create-app')
const globalState = require('./lib/glob-state')

globalState.set('initTime', Date.now())

log.debug('birdShell start')

// createApp() is async, so anything thrown inside it (a failed require, an
// unreadable config, a bad platform integration) used to surface only as an
// UnhandledPromiseRejection while the app silently never opened a window.
// Fail loudly instead, so the next one of these is diagnosable from the message.
const app = createApp().catch((err) => {
  log.error('Failed to start birdShell:', err)
  try {
    dialog.showErrorBox(
      'birdShell',
      `Failed to start birdShell:\n\n${err?.stack || err}`
    )
  } catch (_) {}
  process.exit(1)
})
globalState.set('app', app)
