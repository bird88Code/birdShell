const { _electron: electron, expect, test } = require('@playwright/test')
const { resolve } = require('node:path')

test('manage and move connections and groups from the Windows sidebar', async () => {
  test.skip(process.platform !== 'win32', 'Uses the Windows birdShell sidebar')
  test.setTimeout(60000)
  const env = { ...process.env, DATA_PATH: test.info().outputPath('data'), NODE_TEST: 'yes' }
  for (const key of ['ELECTRON_RUN_AS_NODE', 'electermPort', 'electermHost', 'tokenElecterm', 'requireAuth', 'wsPort', 'type']) {
    delete env[key]
  }
  const launch = () => electron.launch({ env, args: [resolve(process.cwd(), 'work/app')] })
  let app = await launch()
  try {
    const page = await app.firstWindow()
    page.setDefaultTimeout(8000)
    await page.waitForFunction(() => window.store?.configLoaded && !window.store.initLoadingData && window.store.bookmarksMap)
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1100, 740))
    await page.evaluate(() => {
      const store = window.store
      store.setItems('bookmarks', [
        { id: 'one', type: 'ssh', title: 'one', host: '127.0.0.1', port: 22 },
        { id: 'two', type: 'local', title: 'two' },
        { id: 'three', type: 'local', title: 'three' }
      ])
      store.setItems('bookmarkGroups', [
        { id: 'default', title: 'Default', bookmarkIds: [] },
        { id: 'a', title: 'Alpha', bookmarkIds: ['one', 'two'], bookmarkGroupIds: ['child'], level: 1 },
        { id: 'b', title: 'Beta', bookmarkIds: ['three'] },
        { id: 'child', title: 'Child', bookmarkIds: [], level: 2 }
      ])
      store.expandedKeys = ['a', 'b']
      store._config.language = 'en_us'
    })

    const sidebar = page.locator('.bird-connections')
    const row = id => sidebar.locator(`.tree-item[data-item-id="${id}"]`)
    const order = async () => sidebar.locator('.tree-item').evaluateAll(rows => rows.map(row => row.dataset.itemId))
    const dragTo = (id, target, y) => row(id).dragTo(target, { targetPosition: { x: 25, y } })
    const action = async (id, name) => {
      await row(id).click({ button: 'right', position: { x: 22, y: 15 } })
      await page.getByRole('menuitem', { name, exact: true }).click()
    }
    const dialog = page.getByRole('dialog')
    const rootDrop = sidebar.locator('.bird-tree-root-drop')
    const dragToRoot = async id => {
      const source = await row(id).boundingBox()
      await page.mouse.move(source.x + 20, source.y + 16)
      await page.mouse.down()
      await page.mouse.move(source.x + 36, source.y + 16, { steps: 4 })
      await expect(rootDrop.locator('span')).toBeVisible()
      const target = await rootDrop.boundingBox()
      await page.mouse.move(target.x + 25, target.y + 16, { steps: 4 })
      await page.mouse.move(target.x + 26, target.y + 16)
      await page.mouse.up()
    }

    await expect.poll(order).toEqual(['default', 'a', 'child', 'one', 'two', 'b', 'three'])
    await dragTo('one', row('two'), 29)
    await expect.poll(order).toEqual(['default', 'a', 'child', 'two', 'one', 'b', 'three'])
    await dragTo('one', row('b'), 16)
    await expect.poll(order).toEqual(['default', 'a', 'child', 'two', 'b', 'three', 'one'])
    await expect(row('a').locator('.bird-group-count')).toHaveText('(1)')
    await expect(row('b').locator('.bird-group-count')).toHaveText('(2)')
    await dragTo('b', row('a'), 3)
    await expect.poll(order).toEqual(['default', 'b', 'three', 'one', 'a', 'child', 'two'])
    await expect.poll(() => page.evaluate(async () => {
      const saved = await window.pre.runGlobalAsync('dbAction', 'data', 'findOne', { _id: 'bookmarkGroups:order' })
      return saved?.value
    })).toEqual(['default', 'b', 'a', 'child'])
    await dragTo('a', row('child'), 16)
    await expect.poll(order).toEqual(['default', 'b', 'three', 'one', 'a', 'child', 'two'])
    await dragTo('child', row('b'), 16)
    await expect(row('child')).toHaveAttribute('data-parent-id', '#b')
    await dragToRoot('child')
    await expect(row('child')).toHaveAttribute('data-parent-id', '')
    await dragTo('a', row('b'), 17)
    await expect(row('a')).toHaveAttribute('data-parent-id', '#b')
    await dragTo('child', row('a'), 2)
    await expect.poll(order).toEqual(['default', 'b', 'child', 'a', 'two', 'three', 'one'])
    await dragToRoot('two')
    await expect(row('two')).toHaveAttribute('data-parent-id', '#__birdshell_root_bookmarks__')

    await action('a', 'Edit group')
    await dialog.getByRole('textbox', { name: 'Group name' }).fill('Renamed Alpha')
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(row('a')).toHaveText('Renamed Alpha(0)')

    await row('one').hover()
    await row('one').locator('..').getByRole('button', { name: 'More actions' }).click()
    await page.getByRole('menuitem', { name: 'Edit connection', exact: true }).click()
    await page.locator('.setting-wrap .bookmark-form').getByRole('textbox', { name: 'Name', exact: true }).fill('Renamed connection')
    await page.locator('.setting-wrap .bookmark-form-actions-main button').filter({ has: page.locator('.anticon-save') }).click()
    await expect(row('one').locator('.elli')).toHaveText('Renamed connection')
    await page.locator('.setting-wrap .bookmark-form input#ssh-form_host').fill('127.0.0.2')
    await page.locator('.setting-wrap .bookmark-form-actions-main button').filter({ has: page.locator('.anticon-save') }).click()
    await expect(row('one').locator('.bird-bookmark-address')).toHaveText('127.0.0.2')
    await page.locator('.setting-wrap .close-setting-wrap').first().click()

    await action('three', 'Delete connection')
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(row('three')).toBeVisible()
    await action('three', 'Delete connection')
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(row('three')).toHaveCount(0)

    await action('b', 'Delete group')
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(row('b')).toHaveCount(0)
    await expect.poll(() => page.evaluate(async () => {
      const group = await window.pre.runGlobalAsync('dbAction', 'bookmarkGroups', 'findOne', { _id: 'default' })
      return group?.bookmarkGroupIds
    })).toEqual(['child', 'a'])
    await app.close()
    app = await launch()
    const reopened = await app.firstWindow()
    await reopened.waitForFunction(() => window.store?.configLoaded && !window.store.initLoadingData && window.store.bookmarksMap)
    const data = await reopened.evaluate(() => JSON.parse(JSON.stringify({
      groups: window.store.bookmarkGroups.map(({ id, title, bookmarkIds, bookmarkGroupIds }) => ({ id, title, bookmarkIds, bookmarkGroupIds })),
      connections: window.store.bookmarks.map(({ id, title }) => ({ id, title }))
    })))
    expect(data.groups.find(group => group.id === 'default')).toMatchObject({ bookmarkIds: ['one'], bookmarkGroupIds: ['child', 'a'] })
    expect(data.groups.find(group => group.id === 'a')).toMatchObject({ title: 'Renamed Alpha' })
    expect(data.groups.find(group => group.id === '__birdshell_root_bookmarks__')).toMatchObject({ bookmarkIds: ['two'] })
    expect(data.groups.map(group => group.id)).not.toContain('b')
    expect(data.connections).toEqual([{ id: 'one', title: 'Renamed connection' }, { id: 'two', title: 'two' }])
  } finally {
    await app.close()
  }
})
