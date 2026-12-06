const { build } = require('electron-builder')
const { resolve } = require('path')
const { readFileSync, writeFileSync } = require('fs')

const root = resolve(__dirname, '../../..')
const config = require('../electron-builder.json')
const { version } = require('../../../package.json')
const installSource = resolve(root, 'work/app/lib/install-src.js')
const portableSource = "module.exports = 'birdshell-win-x64-portable.zip'\n"

async function buildPortable () {
  const originalSource = readFileSync(installSource)
  try {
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
        directories: { ...config.directories, output: process.env.BIRDSHELL_PORTABLE_OUTPUT || 'dist/birdshell' }
      }
    })
  } finally {
    writeFileSync(installSource, originalSource)
  }
}

buildPortable().catch(error => {
  console.error(error)
  process.exitCode = 1
})
