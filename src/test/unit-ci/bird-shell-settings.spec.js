const assert = require('node:assert/strict')
const { test } = require('node:test')

const load = () => import('../../client/components/bird-shell/design.js')

const birdWindow = {
  webApp: false,
  mobile: false,
  windowControlsOverlay: true
}

test('the A-version window hides settings it cannot act on', async () => {
  const { birdHidesSetting, birdLegacySettingKeys } = await load()
  for (const key of birdLegacySettingKeys) {
    assert.equal(birdHidesSetting(key, birdWindow), true, key)
  }
})

test('other shells keep their own settings', async () => {
  const { birdHidesSetting } = await load()
  assert.equal(birdHidesSetting('checkUpdateOnStart', { ...birdWindow, webApp: true }), false)
  assert.equal(birdHidesSetting('checkUpdateOnStart', { ...birdWindow, mobile: true }), false)
  assert.equal(birdHidesSetting('checkUpdateOnStart', { ...birdWindow, windowControlsOverlay: false }), false)
  assert.equal(birdHidesSetting('theme', birdWindow), false)
})
