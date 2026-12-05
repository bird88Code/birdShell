import { useState } from 'react'
import { Dropdown } from 'antd'
import {
  ArrowLeftOutlined, ArrowRightOutlined, ArrowUpOutlined, FolderOutlined, MoreOutlined, UploadOutlined,
  DownloadOutlined, PlusSquareOutlined, DownOutlined, DeleteOutlined, EditOutlined,
  KeyOutlined, ReloadOutlined, SearchOutlined, MinusOutlined, BorderOutlined, CopyOutlined
} from '@ant-design/icons'
import { typeMap } from '../../common/constants'
import { birdText as t } from './design'

export function BirdFilesHeader ({ manager, mode, onMode, only }) {
  const ready = !!manager.sftp && !!manager.state.remotePath && !manager.state.remoteLoading
  const selected = manager.getSelectedFiles().filter(file => file.type === typeMap.remote)
  const newMenu = {
    items: [
      { key: 'file', label: t('新建文件', 'New file') },
      { key: 'folder', label: t('新建文件夹', 'New folder') }
    ],
    onClick: ({ key }) => manager.birdCreate(key === 'folder')
  }
  const tools = [
    [UploadOutlined, t('上传', 'Upload'), manager.birdUpload, !ready],
    [DownloadOutlined, t('下载', 'Download'), manager.birdDownload, !ready || !selected.length],
    [DeleteOutlined, t('删除', 'Delete'), () => manager.delFiles(typeMap.remote, selected), !ready || !selected.length],
    [EditOutlined, t('重命名', 'Rename'), () => manager.birdSelectedAction('doRename'), !ready || selected.length !== 1],
    [KeyOutlined, t('权限', 'Permissions'), () => manager.birdSelectedAction('editPermission'), !ready || selected.length !== 1],
    [ReloadOutlined, t('刷新', 'Refresh'), () => manager.onGoto(typeMap.remote), !ready]
  ]
  const [upload, download, ...later] = tools
  const compactMenu = {
    items: [
      ...[upload, download].map(([, label, , disabled]) => ({ key: label, label, disabled })),
      { key: 'create', label: t('新建', 'New'), children: newMenu.items.map(item => ({ ...item, disabled: !ready })) },
      ...later.map(([, label, , disabled]) => ({ key: label, label, disabled }))
    ],
    onClick: ({ key }) => {
      if (key === 'file' || key === 'folder') newMenu.onClick({ key })
      else tools.find(([, label]) => label === key)?.[2]()
    }
  }
  function renderTool ([Icon, title, action, disabled]) {
    return (
      <button key={title} type='button' aria-label={title} title={title} onClick={action} disabled={disabled}>
        <Icon /><span className='bird-file-action-text'>{title}</span>
      </button>
    )
  }
  const minimize = t('最小化远程文件', 'Minimize remote files')
  const restore = t('还原远程文件', 'Restore remote files')
  const maximize = t('最大化远程文件', 'Maximize remote files')
  return (
    <header className='bird-files-header'>
      <h2><FolderOutlined />{t('远程文件', 'Remote files')} (SFTP)</h2>
      <div className='bird-file-actions'>
        {mode !== 'minimized' && (
          <div className='bird-file-operations'>
            {[upload, download].map(renderTool)}
            <Dropdown menu={newMenu} trigger={['click']} disabled={!ready}>
              <button type='button' aria-label={t('新建', 'New')} title={t('新建', 'New')} disabled={!ready}>
                <PlusSquareOutlined /><span className='bird-file-action-text'>{t('新建', 'New')}</span><DownOutlined className='bird-toolbar-caret' />
              </button>
            </Dropdown>
            {later.map(renderTool)}
          </div>
        )}
        {mode !== 'minimized' && (
          <Dropdown menu={compactMenu} trigger={['click']}>
            <button className='bird-file-compact' type='button' aria-label={t('文件操作', 'File actions')} title={t('文件操作', 'File actions')}><MoreOutlined /></button>
          </Dropdown>
        )}
        {!only && (
          <div className='bird-dock-buttons'>
            {mode !== 'minimized' && <button type='button' aria-label={minimize} title={minimize} onClick={() => onMode('minimized')}><MinusOutlined /></button>}
            {mode !== 'normal' && <button type='button' aria-label={restore} title={restore} onClick={() => onMode('normal')}><CopyOutlined /></button>}
            {mode !== 'maximized' && <button type='button' aria-label={maximize} title={maximize} onClick={() => onMode('maximized')}><BorderOutlined /></button>}
          </div>
        )}
      </div>
    </header>
  )
}

export function BirdFileNavigation ({ manager }) {
  const [historyOpen, setHistoryOpen] = useState(false)
  const type = typeMap.remote
  const { remotePath, remotePathTemp, remoteLoading, remoteKeyword } = manager.state
  const history = manager.histories.remote.read()
  const recent = history.filter(entry => entry.path !== remotePath)
  const historyMenu = {
    items: recent.map(entry => ({ key: entry.path, label: entry.path, title: entry.path })),
    onClick: ({ key }) => manager.navigate(type, key)
  }
  return (
    <div className='bird-file-navigation'>
      <button type='button' title={t('后退', 'Back')} aria-label={t('后退', 'Back')} disabled={remoteLoading || manager.birdHistoryIndex < 1} onClick={() => manager.birdMoveHistory(-1)}><ArrowLeftOutlined /></button>
      <button type='button' title={t('前进', 'Forward')} aria-label={t('前进', 'Forward')} disabled={remoteLoading || manager.birdHistoryIndex >= manager.birdPathHistory.length - 1} onClick={() => manager.birdMoveHistory(1)}><ArrowRightOutlined /></button>
      <button type='button' title={t('上级目录', 'Parent directory')} aria-label={t('上级目录', 'Parent directory')} disabled={remoteLoading || !remotePath || remotePath === '/'} onClick={() => manager.goParent(type)}><ArrowUpOutlined /></button>
      <form className='bird-file-path' onSubmit={event => manager.onGoto(type, event)}>
        <input aria-label={t('远程路径', 'Remote path')} spellCheck={false} value={remotePathTemp} onChange={event => manager.onChange(event, 'remotePathTemp')} />
        <Dropdown menu={historyMenu} trigger={['click']} open={historyOpen && !!recent.length} onOpenChange={setHistoryOpen} disabled={!recent.length}>
          <button type='button' aria-label={t('路径历史', 'Path history')} title={t('路径历史', 'Path history')} disabled={!recent.length}><DownOutlined /></button>
        </Dropdown>
      </form>
      <label className='bird-file-filter'><SearchOutlined /><input type='search' value={remoteKeyword} aria-label={t('搜索文件名', 'Search filenames')} placeholder={t('搜索文件名', 'Search filenames')} onChange={event => manager.updateKeyword(event.target.value, type)} /></label>
    </div>
  )
}
