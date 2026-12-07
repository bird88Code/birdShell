import { defaultBookmarkGroupId, rootBookmarkGroupId } from '../../common/constants.js'

export function getConnectionDropPosition (source, target, fraction) {
  if (!target || (target.isGroup && (!source.isGroup || (fraction >= 0.25 && fraction <= 0.75)))) {
    return 'inside'
  }
  return fraction < 0.5 ? 'before' : 'after'
}

// Walking actual child IDs also guards against stale levels and imported cycles.
function containsGroup (groups, source, groupId) {
  const seen = new Set()
  const pending = [source]
  while (pending.length) {
    const id = pending.pop()
    if (id === groupId) return true
    if (seen.has(id)) continue
    seen.add(id)
    pending.push(...(groups.find(group => group.id === id)?.bookmarkGroupIds || []))
  }
  return false
}

export function planConnectionDrop (groups, source, target, position) {
  const { id, isGroup } = source
  const field = isGroup ? 'bookmarkGroupIds' : 'bookmarkIds'
  if (target?.id === id && target.isGroup === isGroup) return null
  if (position === 'inside' ? target && !target.isGroup : target?.isGroup !== isGroup) return null

  const rootId = isGroup ? '' : rootBookmarkGroupId
  const parentId = position === 'inside' ? target?.id ?? rootId : target.parentId
  const parent = groups.find(group => group.id === parentId)
  const anchorId = position === 'inside' ? null : target.id
  const group = isGroup && groups.find(group => group.id === id)
  if (isGroup) {
    if (!group || id === rootBookmarkGroupId || parentId === rootBookmarkGroupId ||
        (parentId && (id === defaultBookmarkGroupId || containsGroup(groups, id, parentId)))) return null
  } else if (!groups.some(group => group.bookmarkIds?.includes(id))) {
    return null
  }

  if (parentId && parentId !== rootBookmarkGroupId && !parent) return null
  if (anchorId !== null && !(parentId ? parent?.[field]?.includes(anchorId) : groups.some(group => group.id === anchorId))) {
    return null
  }
  return { parentId, anchorId, position, field }
}

export function moveConnectionTreeItem (groups, source, { parentId, anchorId, position, field }, rootTitle) {
  const { id, isGroup } = source
  let parent = groups.find(group => group.id === parentId)
  if (!parent && parentId === rootBookmarkGroupId) {
    groups.push({ id: parentId, title: rootTitle, bookmarkIds: [], bookmarkGroupIds: [] })
    parent = groups.at(-1)
  }

  for (const group of groups) {
    if (group[field]?.includes(id)) group[field] = group[field].filter(itemId => itemId !== id)
  }
  const insertAt = (list, getId) => anchorId === null
    ? list.length
    : list.findIndex(item => getId(item) === anchorId) + Number(position === 'after')

  if (isGroup) {
    const group = groups.find(group => group.id === id)
    group.level = parent ? 2 : 1
    if (!parent) {
      groups.splice(groups.indexOf(group), 1)
      groups.splice(insertAt(groups, item => item.id), 0, group)
      return
    }
  }
  parent[field] ??= []
  parent[field].splice(insertAt(parent[field], itemId => itemId), 0, id)
}
