// Which saved connection the "Manage connections" entry should show.
// A tab created from a bookmark keeps that bookmark id in `srcId`; when the
// tab was created from a quick connect or the bookmark was deleted we fall
// back to the first saved connection so the list still opens on real data.
export function pickBookmarkForTab (bookmarks, tab) {
  const list = Array.isArray(bookmarks) ? bookmarks : []
  const srcId = tab && tab.srcId
  const current = srcId ? list.find(bookmark => bookmark.id === srcId) : null
  return current || list[0] || null
}
