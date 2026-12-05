import { auto } from 'manate/react'
import {
  PlusOutlined, SettingOutlined, BarChartOutlined, MoreOutlined
} from '@ant-design/icons'
import { Dropdown } from 'antd'
import BookmarkSelect from '../sidebar/bookmark-select'
import birdLogo from './bird-shell.svg'
import { birdText as t } from './design'

export function BirdTitleBar () {
  return (
    <header className='bird-title-bar'>
      <img src={birdLogo} width='36' height='32' alt='' />
      <span>birdShell</span>
    </header>
  )
}

export const BirdConnections = auto(function BirdConnections ({ store, width, onMonitor }) {
  const handleNewConnection = store.onNewSsh
  const handleManageConnections = store.openBookmarkManager
  const menu = {
    items: [
      { key: 'new', label: t('新建连接', 'New connection'), icon: <PlusOutlined /> },
      { key: 'bookmarks', label: t('管理连接', 'Manage connections') },
      { key: 'monitor', label: t('服务器监控', 'Server monitor'), icon: <BarChartOutlined /> },
      { key: 'settings', label: t('设置', 'Settings'), icon: <SettingOutlined /> }
    ],
    onClick: ({ key }) => {
      if (key === 'monitor') onMonitor()
      else if (key === 'bookmarks') handleManageConnections()
      else if (key === 'new') handleNewConnection()
      else store.openSetting()
    }
  }
  return (
    <aside className='bird-connections' style={{ width }} aria-label={t('连接', 'Connections')}>
      <div className='bird-connections-heading'>
        <Dropdown menu={menu} trigger={['contextMenu']}>
          <h2>{t('连接', 'Connections')}</h2>
        </Dropdown>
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
          <button
            type='button'
            className='bird-connection-add'
            aria-label={t('新建连接', 'New connection')}
            title={t('新建连接', 'New connection')}
            onClick={handleNewConnection}
          >
            <PlusOutlined />
          </button>
        </div>
      </div>
      <BookmarkSelect store={store} from='bird' width={width} />
    </aside>
  )
})
