/**
 * bookmark group functions
 */

import {
  defaultBookmarkGroupId,
  rootBookmarkGroupId,
  settingMap
} from '../common/constants'
import { findBookmarkGroupParent } from '../common/bookmark-group-tree.js'
import { action } from 'manate'

export default Store => {
  Store.prototype.getBookmarkGroupsTotal = function () {
    return window.store.bookmarkGroups
  }

  Store.prototype.setBookmarkGroups = function (items) {
    return window.store.setItems('bookmarkGroups', items)
  }

  Store.prototype.addBookmarkGroup = action(function (group, parentId) {
    const { store } = window
    const parent = parentId && store.bookmarkGroups.find(item => item.id === parentId)
    if (parentId && !parent) return
    store.addItem(group, settingMap.bookmarkGroups)
    if (parent) {
      parent.bookmarkGroupIds = [...(parent.bookmarkGroupIds || []), group.id]
    }
  })

  Store.prototype.setBookmarkGroup = action(function (bookmarkId, groupId) {
    const { bookmarkGroups } = window.store
    let target = bookmarkGroups.find(group => group.id === groupId)
    // Keep top-level connections in the same storage and sync model as grouped ones.
    if (!target && groupId === rootBookmarkGroupId) {
      bookmarkGroups.push({
        id: rootBookmarkGroupId,
        title: window.translate('ROOT'),
        bookmarkIds: [],
        bookmarkGroupIds: []
      })
      target = bookmarkGroups.at(-1)
    }
    target ??= bookmarkGroups.find(group => group.id === defaultBookmarkGroupId)
    if (!target) return
    const ids = target.bookmarkIds || []
    target.bookmarkIds = [...new Set(ids.includes(bookmarkId) ? ids : [bookmarkId, ...ids])]
    for (const group of bookmarkGroups) {
      if (group.id !== target.id && group.bookmarkIds?.includes(bookmarkId)) {
        group.bookmarkIds = group.bookmarkIds.filter(id => id !== bookmarkId)
      }
    }
  })

  Store.prototype.editBookmarkGroup = function (id, updates) {
    window.store.editItem(id, updates, settingMap.bookmarkGroups)
  }

  Store.prototype.openAllBookmarkInCategory = function (item, panel) {
    const { store } = window
    let ids = item.bookmarkIds
    const gids = item.bookmarkGroupIds || []
    const bookmarkGroups = store.bookmarkGroups
    for (const gid of gids) {
      const g = bookmarkGroups.find(g => g.id === gid)
      if (g && g.bookmarkIds && g.bookmarkIds.length) {
        ids = [
          ...ids,
          ...g.bookmarkIds
        ]
      }
    }
    store.openBookmarks(ids, panel)
  }

  Store.prototype.delBookmarkGroup = action(function ({ id }) {
    const { store } = window

    // Cannot delete default group
    if (id === defaultBookmarkGroupId || id === rootBookmarkGroupId) {
      return
    }

    const { bookmarkGroups } = store
    const index = bookmarkGroups.findIndex(bg => bg.id === id)

    // If group not found, return
    if (index === -1) {
      return
    }

    const tobeDel = bookmarkGroups[index]

    // find the parent by reference rather than by `level`: imported groups may
    // carry no level at all, and the fallback would then hand a nested group's
    // bookmarks and children to `default` instead of to its real parent
    const parentGroup = findBookmarkGroupParent(bookmarkGroups, tobeDel.id) ||
      bookmarkGroups.find(bg => bg.id === defaultBookmarkGroupId)

    // Ensure parent group has bookmarkIds and bookmarkGroupIds arrays
    if (!parentGroup.bookmarkIds) {
      parentGroup.bookmarkIds = []
    }
    if (!parentGroup.bookmarkGroupIds) {
      parentGroup.bookmarkGroupIds = []
    }

    // Transfer bookmarkIds to parent
    if (tobeDel.bookmarkIds && tobeDel.bookmarkIds.length) {
      parentGroup.bookmarkIds = [
        ...new Set([...parentGroup.bookmarkIds, ...tobeDel.bookmarkIds])
      ]
    }

    // Transfer child groups to parent
    if (tobeDel.bookmarkGroupIds && tobeDel.bookmarkGroupIds.length) {
      parentGroup.bookmarkGroupIds = [
        ...new Set([...parentGroup.bookmarkGroupIds, ...tobeDel.bookmarkGroupIds])
      ].filter(groupId => groupId !== parentGroup.id)
    }

    for (const group of bookmarkGroups) {
      if (group.bookmarkGroupIds?.includes(id)) {
        group.bookmarkGroupIds = group.bookmarkGroupIds.filter(groupId => groupId !== id)
      }
    }
    bookmarkGroups.splice(index, 1)
    store.expandedKeys = store.expandedKeys.filter(groupId => groupId !== id)

    // Reset current group if it was deleted
    if (id === store.currentBookmarkGroupId) {
      store.currentBookmarkGroupId = parentGroup.id
    }
  })

  Store.prototype.fixBookmarkGroups = function ({ bookmarks, bookmarkGroups } = window.store) {
    // Create sets for quick lookup
    const bookmarkIds = new Set(bookmarks.map(b => b.id))
    const groupIds = new Set(bookmarkGroups.map(g => g.id))

    // Fix bookmarkGroups
    for (const group of bookmarkGroups) {
      // Fix bookmarkIds - remove non-existent bookmark references
      if (group.bookmarkIds) {
        group.bookmarkIds = group.bookmarkIds.filter(id => bookmarkIds.has(id))
      } else {
        group.bookmarkIds = []
      }

      // Fix bookmarkGroupIds - remove non-existent group references
      if (group.bookmarkGroupIds) {
        group.bookmarkGroupIds = group.bookmarkGroupIds.filter(id =>
          groupIds.has(id) && id !== group.id // Prevent self-reference
        )
      } else {
        group.bookmarkGroupIds = []
      }
    }

    // Find stray bookmarks (not belonging to any group)
    const assignedBookmarkIds = new Set(
      bookmarkGroups.reduce((acc, group) =>
        [...acc, ...(group.bookmarkIds || [])],
      [])
    )
    const defaultGroup = bookmarkGroups.find(g => g.id === defaultBookmarkGroupId)
    const strayBookmarkIds = bookmarks
      .map(b => b.id)
      .filter(id => !assignedBookmarkIds.has(id))

    // Add stray bookmarks to default group
    if (strayBookmarkIds.length) {
      if (defaultGroup) {
        defaultGroup.bookmarkIds = [
          ...new Set([...defaultGroup.bookmarkIds, ...strayBookmarkIds])
        ]
      }
    }

    // Find stray groups (not belonging to any parent group and not being a top-level group)
    const assignedGroupIds = new Set(
      bookmarkGroups.reduce((acc, group) =>
        [...acc, ...(group.bookmarkGroupIds || [])],
      [])
    )

    const strayGroups = bookmarkGroups.filter(group =>
      group.level === 2 && // Only check non-top-level groups
      group.id !== defaultBookmarkGroupId && // Exclude default group
      !assignedGroupIds.has(group.id) // Not assigned to any parent
    )

    // Find a suitable parent for stray groups
    if (strayGroups.length) {
      defaultGroup.bookmarkGroupIds = [
        ...new Set([...defaultGroup.bookmarkGroupIds, ...strayGroups.map(g => g.id)])
      ]
    }
  }
}
