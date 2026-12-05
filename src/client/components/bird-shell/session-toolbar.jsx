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

export default auto(function BirdSessionToolbar ({ tab, onMonitor, onFullscreen, onSearch, onClear, onFiles }) {
  const { store } = window
  const handleOpenSettings = store.openSetting
  const handleRunCommands = store.openQuickCommandsPanel
  const disconnected = tab.status === statusMap.error
  const shiftLayout = {
    items: Object.entries(splitMapDesc).map(([key, label]) => ({
      key, label: window.translate(label)
    })),
    onClick: ({ key }) => store.setLayout(key)
  }
  const afterMenu = {
    items: [
      { key: 'monitor', label: t('服务器监控', 'Server monitor'), icon: <BarChartOutlined /> },
      { key: 'search', label: t('搜索终端', 'Find in terminal'), icon: <SearchOutlined /> },
      { key: 'files', label: t('远程文件', 'Remote files') },
      { key: 'file-tab', label: t('在新标签页打开 SFTP', 'Open SFTP in a new tab'), icon: <FolderOutlined />, disabled: disconnected || tab.enableSsh === false },
      { key: 'clear', label: t('清屏', 'Clear terminal') },
      { key: 'settings', label: t('设置', 'Settings') }
    ],
    onClick: ({ key }) => ({
      monitor: onMonitor,
      search: onSearch,
      clear: onClear,
      files: onFiles,
      settings: store.openSetting,
      'file-tab': () => store.duplicateTab(tab.id, false, { fileOnly: true })
    })[key]?.()
  }
  return (
    <div className='bird-session-actions'>
      <button type='button' onClick={() => disconnected ? store.reloadTab(tab.id) : store.delTab(tab.id)}>
        {disconnected ? <ReloadOutlined /> : <DisconnectOutlined />}
        <span>{disconnected ? t('重连', 'Reconnect') : t('断开', 'Disconnect')}</span>
      </button>
      <button type='button' onClick={() => store.duplicateTab(tab.id, true)} disabled={disconnected || tab.status === statusMap.processing || tab.enableSsh === false}>
        <CodeOutlined /><span>{t('新终端', 'New terminal')}</span>
      </button>
      <Dropdown menu={shiftLayout} trigger={['click']}>
        <button type='button' aria-label={t('分屏', 'Split')}>
          <LayoutOutlined /><span>{t('分屏', 'Split')}</span><DownOutlined className='bird-toolbar-caret' />
        </button>
      </Dropdown>
      <Popover
        content={store.fileTransfers.length || store.transferHistory.length
          ? <TransferModal fileTransfers={store.fileTransfers.slice()} transferHistory={store.transferHistory.slice()} transferTab={store.transferTab} />
          : t('暂无文件传输', 'No transfers')} trigger='click' placement='bottom'
      >
        <button type='button' aria-label={t('文件传输', 'File transfers')}><SwapOutlined /><span>{t('文件传输', 'File transfers')}</span></button>
      </Popover>
      {tab.enableSsh !== false && <SshTunnelControl tabId={tab.id} results={tab.sshTunnelResults || []} label={t('端口转发', 'Port forwarding')} />}
      <button className='bird-action-scripts' type='button' disabled={tab.enableSsh === false} onClick={handleRunCommands}>
        <CaretRightOutlined /><span>{t('执行脚本', 'Run commands')}</span><DownOutlined className='bird-toolbar-caret' />
      </button>
      <div className='bird-toolbar-spacer' />
      <button type='button' aria-label={t('设置', 'Settings')} title={t('设置', 'Settings')} onClick={handleOpenSettings}><SettingOutlined /></button>
      <button type='button' aria-label={t('终端全屏', 'Terminal fullscreen')} title={t('终端全屏', 'Terminal fullscreen')} disabled={tab.enableSsh === false} onClick={onFullscreen}><FullscreenOutlined /></button>
      <Dropdown menu={afterMenu} trigger={['click']}>
        <button type='button' aria-label={t('更多操作', 'More actions')} title={t('更多操作', 'More actions')}><MoreOutlined /></button>
      </Dropdown>
    </div>
  )
})
