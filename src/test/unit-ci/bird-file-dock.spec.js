const assert = require('node:assert/strict')
const { test } = require('node:test')

const load = () => import('../../client/components/bird-shell/file-dock.js')

test('normal birdShell file dock keeps the chosen split when returning from window states', async () => {
  const { fileDockSize, defaultFileRatio } = await load()
  const available = 860
  const normal = fileDockSize(available, defaultFileRatio, 'normal')
  assert.equal(normal, 381)
  assert.equal(fileDockSize(available, defaultFileRatio, 'maximized'), available)
  assert.equal(fileDockSize(available, defaultFileRatio, 'minimized'), 44)
  assert.equal(fileDockSize(available, defaultFileRatio, 'normal'), normal)
  const resized = (normal + 80) / available
  assert.equal(fileDockSize(available, resized, 'normal'), normal + 80)
})

test('the file dock fits small and empty viewports', async () => {
  const { fileDockSize } = await load()
  assert.equal(fileDockSize(100, 0.9, 'normal'), 55)
  assert.equal(fileDockSize(24, 0.4, 'minimized'), 24)
  assert.equal(fileDockSize(-40, 0.5, 'maximized'), 0)
})
