/**
 * app path
 */
const { app } = require('electron')
const { dirname, resolve } = require('path')
const constants = require('./runtime-constants')
const installSrc = require('../lib/install-src')

function getDataPath () {
  const defaultValue = {
    appPath: resolve(app.getPath('appData'), 'birdShell'),
    isPortable: false
  }
  if (!constants.isWin) {
    return defaultValue
  }
  const exePath = dirname(app.getPath('exe'))
  const p = resolve(exePath, 'birdShell-data')
  if (
    installSrc === 'win-x64-portable.tar.gz' ||
    installSrc === 'birdshell-win-x64-portable.zip' ||
    require('fs').existsSync(
      p
    )
  ) {
    return {
      appPath: p,
      exePath,
      isPortable: true
    }
  }
  return {
    ...defaultValue,
    exePath
  }
}

module.exports = {
  ...getDataPath(),
  sshKeysPath: resolve(
    app.getPath('home'),
    '.ssh'
  ),
  ...constants
}
