const { build } = require('electron-builder')
const { resolve, join } = require('path')
const { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } = require('fs')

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

async function buildPortable () {
  const output = resolve(root, process.env.BIRDSHELL_PORTABLE_OUTPUT || 'dist/birdshell')
  const originalSource = readFileSync(installSource)
  cleanPrepareLeftovers()
  try {
    // Never mix a new package with stale unpacked files from an older build.
    // If birdShell is running from this folder Windows will refuse to remove
    // the executable; say what to do instead of failing with EBUSY.
    try {
      rmSync(output, { recursive: true, force: true })
    } catch (error) {
      throw new Error(
        `Cannot clean ${output}. Close the birdShell running from it, or build to another folder with BIRDSHELL_PORTABLE_OUTPUT.\n${error.message}`
      )
    }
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
  }
}

buildPortable().catch(error => {
  console.error(error)
  process.exitCode = 1
})
