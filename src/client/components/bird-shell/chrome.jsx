import { auto } from 'manate/react'
import { useRef, useState } from 'react'
import {
  PlusOutlined, SettingOutlined, BarChartOutlined, MoreOutlined, FolderAddOutlined, FullscreenExitOutlined,
  EditOutlined, DeleteOutlined
} from '@ant-design/icons'
import { Dropdown, Modal } from 'antd'
import { defaultBookmarkGroupId, rootBookmarkGroupId } from '../../common/constants'
import createTitle from '../../common/create-title'
import BookmarkSelect from '../sidebar/bookmark-select'
import WindowControl from '../tabs/window-control'
import { BookmarkGroupDialog } from './create-dialogs'
import birdLogo from './bird-shell.svg'
import { birdText as t } from './design'

export function BirdTitleBar ({ store }) {
  const exitLabel = t('退出会话全屏', 'Exit session fullscreen')
  return (
    <header className='bird-title-bar'>
      <img src={birdLogo} height='32' alt='' />
      <span>birdShell</span>
      <div className='bird-title-actions'>
        {store.hasBirdWindowControls && store.fullscreen && (
          <button
            type='button'
            className='bird-exit-fullscreen'
            title={exitLabel}
            aria-label={exitLabel}
            onClick={() => store.toggleSessFullscreen(false)}
          >
            <FullscreenExitOutlined />
          </button>
        )}
        <button
          type='button'
          className='bird-settings-button'
          title={t('设置', 'Settings')}
          aria-label={t('设置', 'Settings')}
          onClick={() => store.openSetting()}
        >
          <SettingOutlined />
        </button>
        {store.hasBirdWindowControls && <WindowControl store={store} />}
      </div>
    </header>
  )
}

export const BirdConnections = auto(function BirdConnections ({ store, width, onMonitor }) {
  const treeRef = useRef(null)
  const [context, setContext] = useState(null)
  const [editingGroupId, setEditingGroupId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const editingGroup = editingGroupId && store.bookmarkGroupTree.get(editingGroupId)
  const contextItem = context?.isGroup ? store.bookmarkGroupTree.get(context.id) : store.bookmarksMap?.get(context?.id)
  const createItems = [
    { key: 'new-connection', label: t('新建连接', 'New connection'), icon: <PlusOutlined /> },
    { key: 'new-group', label: t('新建分组', 'New group'), icon: <FolderAddOutlined /> }
  ]
  const create = (key, groupId) => {
    if (key === 'new-connection') {
      const targetGroupId = typeof groupId === 'string'
        ? groupId
        : (store.currentBookmarkGroupId || rootBookmarkGroupId)
      store.onNewSsh(targetGroupId)
    } else {
      const parentId = typeof groupId === 'string' ? groupId : rootBookmarkGroupId
      treeRef.current?.beginCreateBookmarkGroup(parentId === rootBookmarkGroupId ? '' : parentId)
    }
  }
  const showContext = (element, x, y) => {
    const row = element.closest('[data-create-group-id]')
    const item = row?.querySelector('.tree-item')
    setContext({
      groupId: row?.dataset.createGroupId || rootBookmarkGroupId,
      id: item?.dataset.itemId,
      isGroup: item?.dataset.isGroup === 'true',
      x,
      y
    })
  }
  const openContextMenu = event => {
    if (!event.currentTarget.contains(event.target)) return
    event.preventDefault()
    showContext(event.target, event.clientX, event.clientY)
  }
  const openRowMenu = event => {
    event.stopPropagation()
    const { left, bottom } = event.currentTarget.getBoundingClientRect()
    showContext(event.currentTarget, left, bottom)
  }
  const createMenu = {
    items: createItems,
    onClick: ({ key }) => create(key)
  }
  const rowItems = []
  if (contextItem) {
    rowItems.push({
      key: 'edit',
      label: context.isGroup ? t('编辑分组', 'Edit group') : t('编辑连接', 'Edit connection'),
      icon: <EditOutlined aria-hidden='true' />
    })
    if (!context.isGroup || context.id !== defaultBookmarkGroupId) {
      rowItems.push({
        key: 'delete',
        label: context.isGroup ? t('删除分组', 'Delete group') : t('删除连接', 'Delete connection'),
        icon: <DeleteOutlined aria-hidden='true' />,
        danger: true
      })
    }
    rowItems.push({ type: 'divider' })
  }
  const contextMenu = {
    items: [...rowItems, ...createItems],
    onClick: ({ key }) => {
      setContext(null)
      if (key === 'edit' && contextItem) {
        if (context.isGroup) setEditingGroupId(contextItem.id)
        else store.openBookmarkEdit(contextItem)
      } else if (key === 'delete' && contextItem) {
        setPendingDelete({
          item: contextItem,
          isGroup: context.isGroup,
          title: contextItem.title || (context.isGroup ? '' : createTitle(contextItem))
        })
      } else if (createItems.some(item => item.key === key)) {
        create(key, context?.groupId)
      }
    }
  }
  const menu = {
    items: [
      ...createItems,
      { type: 'divider' },
      { key: 'bookmarks', label: t('管理连接', 'Manage connections') },
      { key: 'monitor', label: t('服务器监控', 'Server monitor'), icon: <BarChartOutlined /> },
      { key: 'settings', label: t('设置', 'Settings'), icon: <SettingOutlined /> }
    ],
    onClick: ({ key }) => {
      if (key === 'monitor') onMonitor()
      else if (key === 'bookmarks') store.openBookmarkManager()
      else if (key === 'settings') store.openSetting()
      else create(key)
    }
  }
  return (
    <>
      <aside
        className='bird-connections'
        style={{ width }}
        aria-label={t('连接', 'Connections')}
        onContextMenu={openContextMenu}
      >
        <div className='bird-connections-heading'>
          <h2>{t('连接', 'Connections')}</h2>
          <div className='bird-connections-heading-actions'>
            <Dropdown menu={menu} trigger={['click']} placement='bottomRight'>
              <button
                type='button'
                className='bird-connections-menu'
                aria-label={t('连接菜单', 'Connections menu')}
                title={t('更多', 'More')}
              >
                <MoreOutlined />
              </button>
            </Dropdown>
            <Dropdown menu={createMenu} trigger={['click']} placement='bottomRight' autoFocus>
              <button
                type='button'
                className='bird-connection-add'
                aria-label={t('新建连接或分组', 'New connection or group')}
                title={t('新建连接或分组', 'New connection or group')}
                aria-haspopup='menu'
              >
                <PlusOutlined />
              </button>
            </Dropdown>
          </div>
        </div>
        <BookmarkSelect store={store} from='bird' width={width} treeRef={treeRef} onRowMenu={openRowMenu} />
      </aside>
      <Dropdown
        menu={contextMenu}
        trigger={['click']}
        open={!!context}
        onOpenChange={open => { if (!open) setContext(null) }}
        placement='bottomLeft'
        autoFocus
      >
        <span
          aria-hidden='true'
          className='bird-context-anchor'
          style={{ left: context?.x ?? 0, top: context?.y ?? 0 }}
        />
      </Dropdown>
      {editingGroup && (
        <BookmarkGroupDialog
          key={editingGroup.id}
          store={store}
          group={editingGroup}
          onClose={() => setEditingGroupId(null)}
        />
      )}
      {pendingDelete && (
        <Modal
          open centered width={380} getContainer={false}
          rootClassName='bird-create-dialog'
          title={pendingDelete.isGroup ? t('删除分组', 'Delete group') : t('删除连接', 'Delete connection')}
          okText={t('删除', 'Delete')}
          okButtonProps={{ danger: true }}
          cancelText={t('取消', 'Cancel')}
          onCancel={() => setPendingDelete(null)}
          onOk={() => {
            treeRef.current?.del(pendingDelete.item, null, pendingDelete.isGroup)
            setPendingDelete(null)
          }}
        >
          <p>{t(`确定删除「${pendingDelete.title}」吗？`, `Delete “${pendingDelete.title}”?`)}</p>
          {pendingDelete.isGroup && (pendingDelete.item.bookmarkIds?.length || pendingDelete.item.bookmarkGroupIds?.length)
            ? <p>{t('其中的连接和子分组会移到上一级。顶层分组的内容会移到默认分组。', 'Connections and subgroups will move to the parent group. Contents of a top-level group will move to the default group.')}</p>
            : null}
        </Modal>
      )}
    </>
  )
})
