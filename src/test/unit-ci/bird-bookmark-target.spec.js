const assert = require('node:assert/strict')
const { test } = require('node:test')

const load = () => import('../../client/common/bookmark-target.js')

const bookmarks = [
  { id: 'b-1', title: 'one' },
  { id: 'b-2', title: 'two' }
]

test('manage connections opens on the bookmark behind the active tab', async () => {
  const { pickBookmarkForTab } = await load()
  assert.deepEqual(pickBookmarkForTab(bookmarks, { srcId: 'b-2' }), bookmarks[1])
})

test('manage connections falls back to the list, then to nothing', async () => {
  const { pickBookmarkForTab } = await load()
  assert.deepEqual(pickBookmarkForTab(bookmarks, { srcId: 'missing' }), bookmarks[0])
  assert.deepEqual(pickBookmarkForTab(bookmarks, null), bookmarks[0])
  assert.equal(pickBookmarkForTab([], { srcId: 'b-1' }), null)
  assert.equal(pickBookmarkForTab(undefined, null), null)
})
