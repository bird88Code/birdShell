import { auto } from 'manate/react'
import { useRef, useState } from 'react'
import {
  PlusOutlined, SettingOutlined, BarChartOutlined, MoreOutlined, FolderAddOutlined, FullscreenExitOutlined
} from '@ant-design/icons'
import { Dropdown } from 'antd'
import { rootBookmarkGroupId } from '../../common/constants'
import BookmarkSelect from '../sidebar/bookmark-select'
import WindowControl from '../tabs/window-control'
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
  const openContextMenu = event => {
    if (!event.currentTarget.contains(event.target)) return
    event.preventDefault()
    const row = event.target.closest('[data-create-group-id]')
    setContext({
      groupId: row?.dataset.createGroupId || store.currentBookmarkGroupId || rootBookmarkGroupId,
      x: event.clientX,
      y: event.clientY
    })
  }
  const createMenu = {
    items: createItems,
    onClick: ({ key }) => create(key)
  }
  const contextMenu = {
    items: createItems,
    onClick: ({ key }) => {
      setContext(null)
      create(key, context?.groupId)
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
        <BookmarkSelect store={store} from='bird' width={width} treeRef={treeRef} />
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
    </>
  )
})
