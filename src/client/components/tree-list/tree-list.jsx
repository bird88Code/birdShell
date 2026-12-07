/**
 * tree list for bookmarks
 */

import React from 'react'
import { Component } from 'manate/react/class-components'
import { LoadingOutlined } from '@ant-design/icons'
import { filter, pick } from 'lodash-es'
import {
  maxBookmarkGroupTitleLength,
  rootBookmarkGroupId,
  settingMap,
  treeSortLsKey
} from '../../common/constants'
import { getItemJSON, setItemJSON } from '../../common/safe-local-storage'
import findParentBySel from '../../common/find-parent'
import { isDropAfterHalf, setDropIndicator, clearDropIndicator } from '../../common/drop-position'
import copy from 'json-deep-copy'
import NewButtonsGroup from './bookmark-toolbar'
import findBookmarkGroupId from '../../common/find-bookmark-group-id'
import { birdText } from '../bird-shell/design'
import { getConnectionDropPosition, moveConnectionTreeItem, planConnectionDrop } from '../bird-shell/connection-drag'
import getInitItem from '../../common/init-setting-item'
import uid from '../../common/uid'
import { action } from 'manate'
import './tree-list.styl'
import TreeListRow from './tree-list-row'
import TreeListEditorOverlay from './tree-list-editor-overlay.jsx'
import TreeSearch from './tree-search'
import VirtualTreeList from './virtual-tree-list'
import { buildVisibleTreeRows, getRowKey } from './tree-list-rows'
import { getRandomDefaultColor } from '../../common/rand-hex-color.js'
import {
  treeEditorRowHeight,
  treeGroupPaddingPx,
  treeIndentPx,
  treeRowHeight
} from './tree-list-layout'

export default class ItemListTree extends Component {
  constructor (props) {
    super(props)
    this.state = {
      ready: false,
      keyword: '',
      searchRevision: 0,
      parentId: '',
      showNewBookmarkGroupForm: false,
      bookmarkGroupTitle: '',
      bookmarkGroupColor: '',
      bookmarkGroupIcon: '',
      categoryTitle: '',
      categoryColor: '',
      categoryIcon: '',
      categoryId: '',
      selectedRowKey: '',
      sort: getItemJSON(treeSortLsKey, null)
    }
    this.listRef = React.createRef()
  }

  onSubmit = false

  onSubmitEdit = false

  componentDidMount () {
    this.timer = setTimeout(() => {
      this.setState({
        ready: true
      })
    }, 0)
  }

  componentWillUnmount () {
    clearTimeout(this.timer)
  }

  scrollTreeToTop = () => {
    const listWrap = this.listRef.current
    if (listWrap) {
      listWrap.scrollTop = 0
    }
  }

  onCancelMoveItem = () => {
    this.setState({
      openMoveModal: false,
      moveItem: null,
      moveItemIsGroup: false
    })
  }

  onExpandKey = group => {
    const {
      expandedKeys
    } = window.store
    expandedKeys.push(group.id)
    this.onExpand()
  }

  onUnExpandKey = group => {
    const {
      expandedKeys
    } = window.store
    const index = expandedKeys.findIndex(
      d => d === group.id
    )
    if (index < 0) {
      return
    }
    expandedKeys.splice(index, 1)
    this.onExpand(expandedKeys)
  }

  handleChange = keyword => {
    this.setState({
      keyword: keyword.trim(),
      selectedRowKey: ''
    })
  }

  handleSortChange = sort => {
    setItemJSON(treeSortLsKey, sort)
    this.setState({ sort })
  }

  // arrow keys / enter while the search box has focus: only the matching rows
  // are in play
  handleKeyDown = (e) => {
    const { keyword } = this.state
    if (!keyword) return
    const { rows, matchedRowKeys } = this.getVisibleTreeData()
    this.handleRowKeyDown(e, rows, matchedRowKeys)
  }

  // the same keys once the list itself has focus (a click anywhere in it gives
  // it focus), now over every visible row, categories included
  handleListKeyDown = (e) => {
    // the inline category/group editor is rendered inside the list, typing in it
    // must never be read as navigation
    const { tagName, isContentEditable } = e.target
    if (
      tagName === 'INPUT' ||
      tagName === 'TEXTAREA' ||
      tagName === 'SELECT' ||
      tagName === 'BUTTON' ||
      isContentEditable
    ) {
      return
    }
    const { rows } = this.getVisibleTreeData()
    this.handleRowKeyDown(e, rows, rows.map(row => row.key))
  }

  handleRowKeyDown = (e, rows, rowKeys) => {
    if (!rowKeys.length) {
      return
    }

    const { selectedRowKey } = this.state
    const currentIndex = rowKeys.indexOf(selectedRowKey)

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const nextIndex = (currentIndex + 1) % rowKeys.length
      const rowKey = rowKeys[nextIndex]
      this.setState({ selectedRowKey: rowKey })
      this.scrollRowIntoView(rows, rowKey)
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const nextIndex = currentIndex <= 0 ? rowKeys.length - 1 : currentIndex - 1
      const rowKey = rowKeys[nextIndex]
      this.setState({ selectedRowKey: rowKey })
      this.scrollRowIntoView(rows, rowKey)
      return
    }

    if (e.key === 'Enter') {
      e.preventDefault()
      // nothing selected yet: enter acts on the first row
      const rowKey = currentIndex >= 0
        ? rowKeys[currentIndex]
        : rowKeys[0]
      this.activateRow(
        rows.find(item => item.key === rowKey)
      )
    }
  }

  // enter on a category toggles it, exactly like a click on the row does; enter
  // on a bookmark opens it
  activateRow = row => {
    if (!row) {
      return
    }
    if (row.isGroup) {
      const func = this.props.expandedKeys.includes(row.item.id)
        ? this.onUnExpandKey
        : this.onExpandKey
      func({ id: row.item.id })
      return
    }
    if (row.item.id) {
      // Enter is a deliberate activation, so it opens the bookmark even when
      // doubleClickToOpenBookmark makes a single click only mark the row. The
      // settings bookmarks tab passes no onDoubleClickItem, so there Enter
      // still selects for editing, exactly like a click.
      this.selectBookmarkById(row.item.id, this.props.onDoubleClickItem)
    }
  }

  scrollRowIntoView = (rows, rowKey) => {
    const listWrap = this.listRef.current
    if (!listWrap) {
      return
    }
    const rowIndex = rows.findIndex(row => row.key === rowKey)
    if (rowIndex < 0) {
      return
    }
    const rowHeight = this.getRowHeight()
    const rowTop = rowIndex * rowHeight
    const rowBottom = rowTop + rowHeight
    const viewportTop = listWrap.scrollTop
    const viewportBottom = viewportTop + listWrap.clientHeight

    if (rowTop < viewportTop) {
      listWrap.scrollTop = rowTop
    } else if (rowBottom > viewportBottom) {
      listWrap.scrollTop = rowBottom - listWrap.clientHeight
    }
  }

  getVisibleTreeData = () => {
    const sort = this.state.sort
    return buildVisibleTreeRows({
      bookmarkGroups: this.props.bookmarkGroups,
      bookmarkGroupTree: this.props.bookmarkGroupTree,
      bookmarksMap: this.props.bookmarksMap,
      expandedKeys: this.props.expandedKeys,
      keyword: this.state.keyword,
      sortTitle: sort?.field === 'title' ? sort.dir : null,
      sortHost: sort?.field === 'host' ? sort.dir : null
    })
  }

  handleCancelNew = () => {
    this.setState({
      showNewBookmarkGroupForm: false,
      parentId: '',
      bookmarkGroupTitle: '',
      bookmarkGroupColor: '',
      bookmarkGroupIcon: ''
    })
  }

  handleCancelNewSub = () => {
    this.setState({
      bookmarkGroupSubParentId: ''
    })
  }

  handleCancelEdit = () => {
    this.setState({
      categoryId: '',
      categoryTitle: '',
      categoryColor: '',
      categoryIcon: ''
    })
  }

  handleChangeEdit = e => {
    let { value } = e.target
    if (value.length > maxBookmarkGroupTitleLength) {
      value = value.slice(0, maxBookmarkGroupTitleLength)
    }
    this.setState({
      categoryTitle: value
    })
  }

  handleSubmitEdit = () => {
    const {
      categoryTitle,
      categoryColor,
      categoryIcon,
      categoryId
    } = this.state
    if (!categoryTitle) {
      return
    }
    const { bookmarkGroups } = window.store
    const obj = bookmarkGroups.find(
      bg => bg.id === categoryId
    )
    if (!obj) {
      return this.handleCancelEdit()
    }
    obj.title = categoryTitle
    if (categoryColor) {
      obj.color = categoryColor
    }
    // unlike the colour, the icon has to be removable: the picker's default
    // button sets it back to an empty value
    if (categoryIcon) {
      obj.icon = categoryIcon
    } else {
      delete obj.icon
    }
    this.setState({
      categoryId: ''
    })
  }

  onClick = () => {

  }

  openMoveModal = (e, item, isGroup) => {
    e.stopPropagation()
    window.store.storeAssign({
      openMoveModal: true,
      moveItem: item,
      moveItemIsGroup: isGroup
    })
  }

  handleChangeBookmarkGroupTitle = e => {
    let { value } = e.target
    if (value.length > maxBookmarkGroupTitleLength) {
      value = value.slice(0, maxBookmarkGroupTitleLength)
    }
    this.setState({
      bookmarkGroupTitle: value
    })
  }

  handleChangeBookmarkGroupColor = color => {
    this.setState({
      bookmarkGroupColor: color
    })
  }

  handleChangeBookmarkGroupIcon = icon => {
    this.setState({
      bookmarkGroupIcon: icon
    })
  }

  handleChangeCategoryColor = color => {
    this.setState({
      categoryColor: color
    })
  }

  handleChangeCategoryIcon = icon => {
    this.setState({
      categoryIcon: icon
    })
  }

  handleNewBookmark = () => {
    if (window.store.hasBirdWindowControls) {
      window.store.onNewSsh()
      return
    }
    this.props.onClickItem(getInitItem([], settingMap.bookmarks))
  }

  handleSubmit = () => {
    const { parentId, bookmarkGroupTitle, bookmarkGroupColor, bookmarkGroupIcon } = this.state
    const title = bookmarkGroupTitle.trim()
    if (this.onSubmit || !title) {
      return
    }
    const group = {
      id: uid(),
      title,
      bookmarkIds: [],
      bookmarkGroupIds: []
    }
    if (parentId) {
      group.level = 2
    }
    if (bookmarkGroupColor) {
      group.color = bookmarkGroupColor
    }
    if (bookmarkGroupIcon) {
      group.icon = bookmarkGroupIcon
    }
    this.onSubmit = true
    this.setState({
      showNewBookmarkGroupForm: false,
      parentId: ''
    }, () => {
      this.onSubmit = false
      window.store.addBookmarkGroup(group, parentId)
    })
  }

  handleNewBookmarkGroup = () => this.beginCreateBookmarkGroup()

  beginCreateBookmarkGroup = (parentId = '') => {
    const { store } = window
    const { expandedKeys } = store
    if (parentId) {
      const parentRow = this.getVisibleTreeData().rows.find(row => row.isGroup && row.item.id === parentId)
      const groupIds = (parentRow?.parentId || '').split('#').filter(Boolean)
      for (const id of [...groupIds, parentId]) {
        if (!expandedKeys.includes(id)) expandedKeys.push(id)
      }
    }
    if (store.hasBirdWindowControls) {
      this.setState(state => ({
        keyword: '',
        searchRevision: state.searchRevision + Number(Boolean(state.keyword)),
        categoryId: ''
      }))
      store.newBookmarkGroupParent = parentId
      return
    }
    this.setState(state => ({
      showNewBookmarkGroupForm: true,
      bookmarkGroupTitle: '',
      bookmarkGroupColor: getRandomDefaultColor(),
      bookmarkGroupIcon: '',
      keyword: '',
      searchRevision: state.searchRevision + Number(Boolean(state.keyword)),
      categoryId: '',
      parentId
    }), parentId ? undefined : this.scrollTreeToTop)
  }

  del = action((item, e, isGroup) => {
    e?.stopPropagation()
    const { store } = window
    if (isGroup) {
      return store.delBookmarkGroup(item)
    }
    store.delItem(item, this.props.type)
    store.onDelItem(item, this.props.type)
    for (const group of store.bookmarkGroups) {
      if (group.bookmarkIds?.includes(item.id)) {
        group.bookmarkIds = group.bookmarkIds.filter(id => id !== item.id)
      }
    }
  })

  closeNewGroupForm = () => {
    this.setState({
      showNewBookmarkGroupForm: false,
      parentId: ''
    })
  }

  onExpand = () => {
    this.closeNewGroupForm()
  }

  onSelect = (
    e
  ) => {
    const id = e.currentTarget.getAttribute('data-item-id')
    const isGroup = e.currentTarget.getAttribute('data-is-group') === 'true'
    // let the arrow keys carry on from the row that was just clicked
    this.setState({
      selectedRowKey: getRowKey(id, isGroup)
    })
    const { store } = window
    if (isGroup) {
      store.storeAssign({
        currentBookmarkGroupId: id
      })
      const func = this.props.expandedKeys.includes(id)
        ? this.onUnExpandKey
        : this.onExpandKey
      func({ id })
    } else {
      this.selectBookmarkById(id)
    }
  }

  // `act` overrides what a selection does; only the Enter path passes it, so a
  // click keeps whatever meaning the consumer gave onClickItem.
  selectBookmarkById = (id, act) => {
    const { store } = window
    store.storeAssign({
      currentBookmarkGroupId: findBookmarkGroupId(store.bookmarkGroups, id)
    })
    const { bookmarks } = this.props
    const bookmark = bookmarks.find(
      d => d.id === id
    )
    if (bookmark) {
      (act || this.props.onClickItem)(bookmark)
    }
  }

  handleDoubleClick = (e) => {
    // only the static list (the sidebar) passes this, so the bookmark edit page
    // keeps its single click to select behaviour
    const { onDoubleClickItem, bookmarks } = this.props
    if (!onDoubleClickItem) {
      return
    }
    const item = findParentBySel(e.target, '.tree-item')
    // a group toggles on a single click, so a double click would just toggle it
    // twice and land back where it started
    if (!item || item.getAttribute('data-is-group') === 'true') {
      return
    }
    const bookmark = bookmarks.find(
      d => d.id === item.getAttribute('data-item-id')
    )
    if (bookmark) {
      onDoubleClickItem(bookmark)
    }
  }

  renderSearch = () => {
    return (
      <div className='pd1y'>
        <TreeSearch
          key={this.state.searchRevision}
          onSearch={this.handleChange}
          birdPlaceholder={this.props.bird ? birdText('搜索主机（名称 / 地址 / 标签）', 'Search hosts (name / address / tags)') : undefined}
          keyword={this.state.keyword}
          autoFocus={this.props.autoFocus}
          onKeyDown={this.handleKeyDown}
          sort={this.state.sort}
          onSortChange={this.handleSortChange}
        />
      </div>
    )
  }

  editItem = (e, item, isGroup) => {
    e.stopPropagation()
    if (isGroup) {
      this.setState({
        categoryTitle: '' + item.title,
        categoryColor: item.color || '',
        categoryIcon: item.icon || '',
        categoryId: item.id,
        bookmarkGroupSubParentId: ''
      })
    } else {
      window.store.openBookmarkEdit(item)
    }
  }

  addSubCat = (e, item) => this.beginCreateBookmarkGroup(item.id)

  openAll = (item) => {
    window.store.openAllBookmarkInCategory(item, this.props.panel)
  }

  getBirdDragRow = element => {
    const row = element.closest('.tree-list-row')?.querySelector('.tree-item')
    return row && {
      id: row.dataset.itemId,
      isGroup: row.dataset.isGroup === 'true',
      parentId: row.dataset.parentId.split('#').at(-1)
    }
  }

  onBirdDragStart = e => {
    const row = this.getBirdDragRow(e.target)
    if (!row || !e.target.closest('.tree-item')) return
    this.birdDragged = row
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('application/x-birdshell-tree-item', row.id)
    this.listRef.current.classList.add('bird-tree-dragging')
  }

  getBirdDrop = e => {
    if (!this.birdDragged) return null
    const row = e.target.closest('.tree-list-row')
    const element = row || e.currentTarget.querySelector('.bird-tree-root-drop')
    const target = row && this.getBirdDragRow(row)
    const rect = element.getBoundingClientRect()
    const position = getConnectionDropPosition(this.birdDragged, target, (e.clientY - rect.top) / rect.height)
    const plan = planConnectionDrop(window.store.bookmarkGroups, this.birdDragged, target, position)
    return plan && { element, plan }
  }

  highlightBirdDrop = (element, position) => {
    const indicator = position && `dnd-${position}`
    if (this.birdDropElement === element && this.birdDropIndicator === indicator) return
    this.birdDropElement?.classList.remove(this.birdDropIndicator)
    this.birdDropElement = element
    this.birdDropIndicator = indicator
    element?.classList.add(indicator)
  }

  onBirdDragOver = e => {
    if (!this.birdDragged) return
    const drop = this.getBirdDrop(e)
    this.highlightBirdDrop(drop?.element, drop?.plan.position)
    if (drop) e.preventDefault()
    e.dataTransfer.dropEffect = drop ? 'move' : 'none'
  }

  onBirdDragLeave = e => {
    if (!e.currentTarget.contains(e.relatedTarget)) this.highlightBirdDrop()
  }

  onBirdDragEnd = () => {
    this.birdDragged = null
    this.highlightBirdDrop()
    this.listRef.current?.classList.remove('bird-tree-dragging')
  }

  onBirdDrop = action(e => {
    e.preventDefault()
    const source = this.birdDragged
    const drop = this.getBirdDrop(e)
    this.onBirdDragEnd()
    if (!drop) return

    const { store } = window
    const { plan } = drop
    moveConnectionTreeItem(store.bookmarkGroups, source, plan, window.translate('ROOT'))
    if (!source.isGroup) {
      setItemJSON(treeSortLsKey, null)
      this.setState({ sort: null })
    }
    if (plan.parentId && plan.parentId !== rootBookmarkGroupId && !store.expandedKeys.includes(plan.parentId)) {
      store.expandedKeys.push(plan.parentId)
    }
  })

  onDragStart = e => {
    let {
      target
    } = e
    const tar = findParentBySel(target, '.tree-item')
    if (tar) {
      target = tar
    }
    const id = target.getAttribute('data-item-id')
    const pid = target.getAttribute('data-parent-id')
    const isGroup = target.getAttribute('data-is-group')
    e.dataTransfer
      .setData(
        'idDragged', `${id}@${pid}@${isGroup}`
      )
  }

  // resolve the .tree-item under the pointer and show a directional
  // drop indicator (top edge = before, bottom edge = after).
  // NOTE: preventDefault on dragover is required for onDrop to fire.
  updateDropIndicator = e => {
    let {
      target
    } = e
    const tar = findParentBySel(target, '.tree-item')
    if (tar) {
      target = tar
    }
    setDropIndicator(target, isDropAfterHalf(e, target))
  }

  onDragEnter = e => {
    e.preventDefault()
    this.updateDropIndicator(e)
  }

  onDragLeave = e => {
    e.preventDefault()
    let {
      target
    } = e
    const tar = findParentBySel(target, '.tree-item')
    if (tar) {
      target = tar
    }
    clearDropIndicator(target)
  }

  onDragOver = e => {
    e.preventDefault()
    this.updateDropIndicator(e)
  }

  onDrop = action(e => {
    e.preventDefault()
    const elems = document.querySelectorAll(
      '.tree-item.dnd-before, .tree-item.dnd-after'
    )
    elems.forEach(elem => {
      clearDropIndicator(elem)
    })
    let {
      target
    } = e
    const tar = findParentBySel(target, '.tree-item')
    if (tar) {
      target = tar
    }
    const dataDragged = e.dataTransfer.getData('idDragged')
    const [idDragged, pidDrags, isGroupDragged] = dataDragged.split('@')
    const isGroupDrag = isGroupDragged === 'true'
    const pidDragsArr = pidDrags.split('#')
    const pidDragged = pidDragsArr[pidDragsArr.length - 1]
    const idDrop = target.getAttribute('data-item-id')
    const isGroupDrop = target.getAttribute('data-is-group') === 'true'
    const pidDrops = target.getAttribute('data-parent-id') || ''
    const pidDropsArr = pidDrops.split('#')
    const pidDrop = pidDropsArr[pidDropsArr.length - 1]
    // bottom half of the target row => insert after it, so the last
    // item/group in a list can receive a drop (append to the end).
    const insertAfter = isDropAfterHalf(e, target)
    // can not drag item to its own children
    if (
      (idDragged === 'default' &&
      pidDrop !== '') ||
      (
        pidDrop &&
        pidDrags !== pidDrops &&
        pidDrops.includes(idDragged)
      ) ||
      idDragged === idDrop ||
      (isGroupDrag && pidDrop === rootBookmarkGroupId)
    ) {
      return
    }

    const {
      bookmarkGroups
    } = window.store

    if (!pidDragged && !pidDrop) {
      const indexDrag = bookmarkGroups.findIndex(item => item.id === idDragged)
      if (indexDrag < 0) {
        return
      }
      const dragItem = bookmarkGroups.splice(indexDrag, 1)[0]
      dragItem.level = 1
      const indexDrop = bookmarkGroups.findIndex(item => item.id === idDrop)
      if (indexDrop < 0) {
        return
      }
      const insertIndex = insertAfter ? indexDrop + 1 : indexDrop
      bookmarkGroups.splice(
        insertIndex,
        0,
        dragItem
      )
      return
    }
    if (isGroupDrag) {
      const parentDrag = pidDragged
        ? bookmarkGroups.find(
          item => item.id === pidDragged
        )
        : false
      if (parentDrag) {
        // remove from old parent IN PLACE: manate only reacts to in-place
        // array mutations (the delete inside splice), not reassignment.
        const fromArr = parentDrag.bookmarkGroupIds || []
        const fromIdx = fromArr.indexOf(idDragged)
        if (fromIdx >= 0) {
          fromArr.splice(fromIdx, 1)
        }
      }
      const parentDrop = pidDrop
        ? bookmarkGroups.find(
          item => item.id === pidDrop
        )
        : bookmarkGroups.find(
          item => item.id === idDrop
        )
      if (!parentDrop) {
        return
      }
      const dropArr = parentDrop.bookmarkGroupIds || []
      if (!pidDrop) {
        if (!dropArr.includes(idDragged)) {
          dropArr.push(idDragged)
        }
      } else {
        let index = dropArr.findIndex(item => item === idDrop)
        if (index < 0) {
          index = 0
        }
        const insertIndex = insertAfter ? index + 1 : index
        dropArr.splice(insertIndex, 0, idDragged)
      }
    } else {
      const parentDrag = bookmarkGroups.find(
        item => item.id === pidDragged
      )
      if (!parentDrag) {
        return
      }
      // remove from old parent IN PLACE: manate only reacts to in-place
      // array mutations (the delete inside splice), not reassignment.
      const fromArr = parentDrag.bookmarkIds || []
      const fromIdx = fromArr.indexOf(idDragged)
      if (fromIdx >= 0) {
        fromArr.splice(fromIdx, 1)
      }
      const parentDrop = isGroupDrop
        ? bookmarkGroups.find(
          item => item.id === idDrop
        )
        : bookmarkGroups.find(
          item => item.id === pidDrop
        )
      if (!parentDrop) {
        return
      }
      const dropArr = parentDrop.bookmarkIds || []
      if (isGroupDrop) {
        if (!dropArr.includes(idDragged)) {
          dropArr.push(idDragged)
        }
      } else {
        let index = dropArr.findIndex(item => item === idDrop)
        if (index < 0) {
          index = 0
        }
        const insertIndex = insertAfter ? index + 1 : index
        dropArr.splice(insertIndex, 0, idDragged)
      }
      // a manual bookmark reorder overrides any active sort, otherwise
      // buildVisibleTreeRows would re-sort bookmarks and hide this order.
      setItemJSON(treeSortLsKey, null)
      this.setState({
        sort: null
      })
    }
    if (
      isGroupDrag &&
      pidDrop &&
      !pidDragged
    ) {
      const i = bookmarkGroups.findIndex(item => item.id === idDragged)
      if (i >= 0) {
        const item = bookmarkGroups[i]
        item.level = 2
      }
    }
  })

  duplicateItem = (e, item) => {
    e.stopPropagation()
    const { addItem, setBookmarkGroup } = window.store
    const { bookmarkGroups } = this.props

    const newbookmark = copy(item)
    newbookmark.id = uid()
    const bookmarkWithSameTitle = this.findBookmarkByTitle(this.props.bookmarks, item)
    let deplicateIndex
    if (bookmarkWithSameTitle.length === 1) {
      deplicateIndex = 1
    } else {
      deplicateIndex = bookmarkWithSameTitle.length
    }
    newbookmark.title = item.title + '(' + deplicateIndex + ')'
    const categoryId = findBookmarkGroupId(bookmarkGroups, item.id)
    window.store.storeAssign({
      currentBookmarkGroupId: categoryId
    })
    // add bookmark to store
    addItem(newbookmark, settingMap.bookmarks)
    // update bookmark groups
    setBookmarkGroup(newbookmark.id, categoryId)
    this.props.onClickItem(newbookmark)
  }

  findBookmarkByTitle = (bookmarks, oldBookmark) => {
    return filter(bookmarks, bookmark => {
      return (bookmark.title || '').includes(oldBookmark.title) && bookmark.host === oldBookmark.host && bookmark.port === oldBookmark.port
    })
  }

  renderVirtualRow = (row, editor) => {
    const { keyword } = this.state
    const { expandedKeys } = this.props
    return (
      <TreeListRow
        row={row}
        bird={this.props.bird}
        connected={this.props.birdConnected?.has(row.item.id)}
        keyword={keyword}
        expanded={Boolean(keyword) || expandedKeys.includes(row.item.id)}
        activeItemId={this.props.activeItemId}
        selectedRowKey={this.state.selectedRowKey}
        staticList={this.props.staticList}
        onRowMenu={this.props.onRowMenu}
        leftSidePanelWidth={this.props.leftSidePanelWidth}
        {...pick(
          this,
          [
            'del',
            'openAll',
            'openMoveModal',
            'editItem',
            'addSubCat',
            'onSelect',
            'duplicateItem',
            'onDragStart',
            'onDrop',
            'onDragEnter',
            'onDragLeave',
            'onDragOver'
          ]
        )}
        handleExpand={this.onExpandKey}
        handleUnExpand={this.onUnExpandKey}
        isHidden={editor?.hideRowKey === row.key}
      />
    )
  }

  getEditorOverlayState = (rows) => {
    const {
      categoryColor,
      categoryIcon,
      categoryId,
      categoryTitle,
      bookmarkGroupColor,
      bookmarkGroupIcon,
      bookmarkGroupTitle,
      parentId,
      showNewBookmarkGroupForm
    } = this.state

    if (categoryId) {
      const rowIndex = rows.findIndex(row => row.isGroup && row.item.id === categoryId)
      if (rowIndex < 0) {
        return null
      }
      const row = rows[rowIndex]
      return {
        top: rowIndex * this.getRowHeight(),
        // same capped offset as the row it edits (tree-list-layout.js)
        left: treeGroupPaddingPx(row.depth),
        title: categoryTitle,
        color: categoryColor,
        icon: categoryIcon,
        handleTitleChange: this.handleChangeEdit,
        handleColorChange: this.handleChangeCategoryColor,
        handleIconChange: this.handleChangeCategoryIcon,
        handleSubmit: this.handleSubmitEdit,
        handleCancel: this.handleCancelEdit,
        selectall: true,
        hideRowKey: row.key
      }
    }

    if (!showNewBookmarkGroupForm) {
      return null
    }

    if (!parentId) {
      return {
        top: 0,
        left: 0,
        placeholder: birdText('分组名称', 'Group name'),
        title: bookmarkGroupTitle,
        color: bookmarkGroupColor,
        icon: bookmarkGroupIcon,
        handleTitleChange: this.handleChangeBookmarkGroupTitle,
        handleColorChange: this.handleChangeBookmarkGroupColor,
        handleIconChange: this.handleChangeBookmarkGroupIcon,
        handleSubmit: this.handleSubmit,
        handleCancel: this.handleCancelNew,
        insertionGap: {
          index: 0,
          height: treeEditorRowHeight
        }
      }
    }

    const parentIndex = rows.findIndex(row => row.isGroup && row.item.id === parentId)
    if (parentIndex < 0) {
      return null
    }
    const parentRow = rows[parentIndex]
    return {
      top: (parentIndex + 1) * this.getRowHeight(),
      left: treeIndentPx(parentRow.depth),
      placeholder: birdText('分组名称', 'Group name'),
      title: bookmarkGroupTitle,
      color: bookmarkGroupColor,
      icon: bookmarkGroupIcon,
      handleTitleChange: this.handleChangeBookmarkGroupTitle,
      handleColorChange: this.handleChangeBookmarkGroupColor,
      handleIconChange: this.handleChangeBookmarkGroupIcon,
      handleSubmit: this.handleSubmit,
      handleCancel: this.handleCancelNew,
      insertionGap: {
        index: parentIndex + 1,
        height: treeEditorRowHeight
      }
    }
  }

  getRowHeight = () => this.props.bird ? 34 : treeRowHeight

  renderVirtualTreeContent = (rows, editor) => {
    return (
      <VirtualTreeList
        items={rows}
        rowHeight={this.getRowHeight()}
        containerRef={this.listRef}
        insertionGap={editor?.insertionGap}
        renderItem={row => this.renderVirtualRow(row, editor)}
      />
    )
  }

  renderEditorOverlay = (editor) => {
    return <TreeListEditorOverlay editor={editor} />
  }

  handleExport = () => {
    document.querySelector('.download-bookmark-icon')?.click()
  }

  handleSshConfigs = () => {
    window.store.showSshConfigModal = true
  }

  renderNewButtons = () => {
    return (
      <NewButtonsGroup
        onNewBookmark={this.handleNewBookmark}
        onNewBookmarkGroup={this.handleNewBookmarkGroup}
        onExport={this.handleExport}
        onSshConfigs={this.handleSshConfigs}
        bookmarkGroups={this.props.bookmarkGroups}
        bookmarks={this.props.bookmarks}
      />
    )
  }

  render () {
    const { ready } = this.state
    if (!ready || this.props.initLoadingData) {
      return (
        <div className='pd3 aligncenter'>
          <LoadingOutlined />
        </div>
      )
    }
    const {
      bird,
      type,
      staticList,
      listStyle = {}
    } = this.props
    const { rows } = this.getVisibleTreeData()
    const editor = this.getEditorOverlayState(rows)
    return (
      <div className={`tree-list item-type-${type}`}>
        <div className='tree-list-header'>
          {
            staticList
              ? null
              : this.renderNewButtons()
          }
          {
            this.renderSearch()
          }
        </div>
        <div
          className='item-list-wrap'
          style={listStyle}
          ref={this.listRef}
          tabIndex={0}
          onKeyDown={this.handleListKeyDown}
          onDoubleClick={this.handleDoubleClick}
          onDragStart={bird ? this.onBirdDragStart : undefined}
          onDragOver={bird ? this.onBirdDragOver : undefined}
          onDragLeave={bird ? this.onBirdDragLeave : undefined}
          onDragEnd={bird ? this.onBirdDragEnd : undefined}
          onDrop={bird ? this.onBirdDrop : undefined}
        >
          {this.renderVirtualTreeContent(rows, editor)}
          {this.renderEditorOverlay(editor)}
          {this.props.bird && !rows.length && !this.state.keyword && (
            <p className='bird-tree-empty'>
              {birdText('还没有连接，点击上方的加号添加', 'No connections yet. Use the plus button to add one.')}
            </p>
          )}
          {bird && (
            <div className='bird-tree-root-drop'>
              <span>{birdText('移到顶层', 'Move to top level')}</span>
            </div>
          )}
        </div>
      </div>
    )
  }
}
