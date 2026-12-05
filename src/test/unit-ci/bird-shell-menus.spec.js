const assert = require('node:assert/strict')
const { test } = require('node:test')

const load = () => import('../../client/components/bird-shell/menu.js')

const sshTab = {
  id: 'ssh-1',
  host: 'example.com',
  type: 'ssh',
  enableSsh: true,
  enableSftp: true,
  status: 'success'
}

test('a terminal SSH tab keeps the full menu, including find and clear', async () => {
  const { birdSessionMenuKeys } = await load()
  assert.deepEqual(
    birdSessionMenuKeys(sshTab, 1440),
    ['monitor', 'search', 'files', 'file-tab', 'clear', 'settings']
  )
})

test('a file-only SFTP tab only offers actions it can perform', async () => {
  const { birdSessionMenuKeys } = await load()
  const fileTab = { ...sshTab, enableSsh: false, enableSftp: true, pane: 'fileManager' }
  const keys = birdSessionMenuKeys(fileTab, 1440)
  assert.deepEqual(keys, ['settings'])
  for (const key of ['monitor', 'search', 'files', 'file-tab', 'clear', 'scripts']) {
    assert.ok(!keys.includes(key), key + ' must not be offered without a terminal')
  }
})

test('a local terminal tab has terminal actions but no SSH-only actions', async () => {
  const { birdSessionMenuKeys } = await load()
  const localTab = { id: 'local-1', type: 'local' }
  const keys = birdSessionMenuKeys(localTab, 1440)
  assert.deepEqual(keys, ['search', 'files', 'clear', 'settings'])
})

test('the menu mirrors the responsive toolbar breakpoints', async () => {
  const { birdSessionMenuKeys, birdShowsScriptsButton, birdCanDockMonitor } = await load()
  assert.equal(birdCanDockMonitor(1000), false)
  assert.equal(birdCanDockMonitor(1023), false)
  assert.equal(birdCanDockMonitor(1024), true)
  assert.equal(birdCanDockMonitor(1440), true)

  assert.equal(birdShowsScriptsButton(1000), false)
  assert.equal(birdShowsScriptsButton(1100), false)
  assert.equal(birdShowsScriptsButton(1101), true)

  // the button is hidden at 1100 and below, so the menu carries the action
  assert.ok(birdSessionMenuKeys(sshTab, 1100).includes('scripts'))
  assert.ok(!birdSessionMenuKeys(sshTab, 1101).includes('scripts'))
})

test('the narrow monitor overlay stays within a usable width', async () => {
  const { birdMonitorOverlayWidth } = await load()
  assert.equal(birdMonitorOverlayWidth(1000), 340)
  assert.equal(birdMonitorOverlayWidth(600), 280)
  assert.equal(birdMonitorOverlayWidth(2000), 360)
  assert.equal(birdMonitorOverlayWidth(undefined), 320)
})
