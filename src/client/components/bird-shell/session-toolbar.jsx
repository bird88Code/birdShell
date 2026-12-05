import { useEffect, useState } from 'react'
import { auto } from 'manate/react'
import { Dropdown, Popover } from 'antd'
import {
  DisconnectOutlined, ReloadOutlined, CodeOutlined, LayoutOutlined, SwapOutlined,
  CaretRightOutlined, DownOutlined, SettingOutlined, FullscreenOutlined,
  MoreOutlined, SearchOutlined, BarChartOutlined, FolderOutlined
} from '@ant-design/icons'
import { statusMap, splitMapDesc } from '../../common/constants'
import SshTunnelControl from '../session/ssh-tunnel-control'
import TransferModal from '../sidebar/transfer-modal'
import { birdText as t } from './design'
import { birdSessionMenuKeys, birdTabActions } from './menu'

export default auto(function BirdSessionToolbar ({ tab, onMonitor, onFullscreen, onSearch, onClear, onFiles }) {
  const { store } = window
  const [transferOpen, setTransferOpen] = useState(false)
  // The toolbar and the "More actions" menu must agree with the CSS
  // breakpoint the moment the window is resized, not after the store's
  // debounced resize handler catches up.
  const [viewport, setViewport] = useState(window.innerWidth)
  useEffect(() => {
    const onResize = () => setViewport(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  const handleOpenSettings = store.openSetting
  const handleRunCommands = store.openQuickCommandsPanel
  const disconnected = tab.status === statusMap.error
  const { terminal, ssh } = birdTabActions(tab)
  const shiftLayout = {
    items: Object.entries(splitMapDesc).map(([key, label]) => ({
      key, label: window.translate(label)
    })),
    onClick: ({ key }) => store.setLayout(key)
  }
  const menuItems = {
    monitor: { key: 'monitor', label: t('服务器监控', 'Server monitor'), icon: <BarChartOutlined /> },
    search: { key: 'search', label: t('搜索终端', 'Find in terminal'), icon: <SearchOutlined /> },
    files: { key: 'files', label: t('远程文件', 'Remote files') },
    'file-tab': {
      key: 'file-tab',
      label: t('在新标签页打开 SFTP', 'Open SFTP in a new tab'),
      icon: <FolderOutlined />,
      disabled: disconnected || !ssh || !terminal
    },
    clear: { key: 'clear', label: t('清屏', 'Clear terminal') },
    settings: { key: 'settings', label: t('设置', 'Settings'), icon: <SettingOutlined /> },
    scripts: {
      key: 'scripts',
      label: t('执行脚本', 'Run commands'),
      icon: <CaretRightOutlined />,
      disabled: !terminal
    }
  }
  const menuActions = {
    monitor: onMonitor,
    search: onSearch,
    clear: onClear,
    files: onFiles,
    settings: handleOpenSettings,
    scripts: handleRunCommands,
    'file-tab': () => store.duplicateTab(tab.id, false, { fileOnly: true })
  }
  const afterMenu = {
    items: birdSessionMenuKeys(tab, viewport).map(key => menuItems[key]),
    onClick: ({ key }) => menuActions[key]?.()
  }
  const transferContent = store.fileTransfers.length || store.transferHistory.length
    ? (
      <TransferModal
        fileTransfers={store.fileTransfers.slice()}
        transferHistory={store.transferHistory.slice()}
        transferTab={store.transferTab}
        onClose={() => setTransferOpen(false)}
      />
      )
    : t('暂无文件传输', 'No transfers')
  return (
    <div className='bird-session-actions'>
      <button type='button' onClick={() => disconnected ? store.reloadTab(tab.id) : store.delTab(tab.id)}>
        {disconnected ? <ReloadOutlined /> : <DisconnectOutlined />}
        <span>{disconnected ? t('重连', 'Reconnect') : t('断开', 'Disconnect')}</span>
      </button>
      {terminal && ssh && (
        <button type='button' onClick={() => store.duplicateTab(tab.id, true)} disabled={disconnected || tab.status === statusMap.processing}>
          <CodeOutlined /><span>{t('新终端', 'New terminal')}</span>
        </button>
      )}
      {terminal && (
        <Dropdown menu={shiftLayout} trigger={['click']}>
          <button type='button' aria-label={t('分屏', 'Split')}>
            <LayoutOutlined /><span>{t('分屏', 'Split')}</span><DownOutlined className='bird-toolbar-caret' />
          </button>
        </Dropdown>
      )}
      <Popover
        content={transferContent} trigger='click' placement='bottom'
        open={transferOpen} onOpenChange={setTransferOpen}
      >
        <button type='button' aria-label={t('文件传输', 'File transfers')}><SwapOutlined /><span>{t('文件传输', 'File transfers')}</span></button>
      </Popover>
      {ssh && terminal && <SshTunnelControl tabId={tab.id} results={tab.sshTunnelResults || []} label={t('端口转发', 'Port forwarding')} />}
      {terminal && (
        <button className='bird-action-scripts' type='button' onClick={handleRunCommands}>
          <CaretRightOutlined /><span>{t('执行脚本', 'Run commands')}</span><DownOutlined className='bird-toolbar-caret' />
        </button>
      )}
      <div className='bird-toolbar-spacer' />
      <button type='button' aria-label={t('设置', 'Settings')} title={t('设置', 'Settings')} onClick={handleOpenSettings}><SettingOutlined /></button>
      {terminal && (
        <button type='button' aria-label={t('终端全屏', 'Terminal fullscreen')} title={t('终端全屏', 'Terminal fullscreen')} onClick={onFullscreen}><FullscreenOutlined /></button>
      )}
      <Dropdown menu={afterMenu} trigger={['click']}>
        <button type='button' aria-label={t('更多操作', 'More actions')} title={t('更多操作', 'More actions')}><MoreOutlined /></button>
      </Dropdown>
    </div>
  )
})
