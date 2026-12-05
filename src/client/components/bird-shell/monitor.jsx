import { useState } from 'react'
import { auto } from 'manate/react'
import { DashboardOutlined, HddOutlined, DatabaseOutlined, CloseOutlined } from '@ant-design/icons'
import { statusMap } from '../../common/constants'
import { useMonitorDetails } from '../remote-monitor/use-monitor-details'
import { formatBytes, groupOf, sortDisks } from '../remote-monitor/monitor-model'
import { compactDuration } from '../remote-monitor/remote-monitor-bar'
import { birdText as t } from './design'

const requested = ['hostname', 'cpu', 'memory', 'disks', 'uptime']
const percentLabel = value => Number.isFinite(value) ? Math.round(value) + '%' : '—'

function Meter ({ value, label }) {
  const usable = Number.isFinite(value)
  return (
    <div
      className='bird-meter' role={usable ? 'meter' : undefined} aria-label={label}
      aria-valuemin={usable ? 0 : undefined} aria-valuemax={usable ? 100 : undefined}
      aria-valuenow={usable ? Math.min(100, Math.max(0, value)) : undefined}
    >
      {usable && <span style={{ width: Math.min(100, Math.max(0, value)) + '%' }} />}
    </div>
  )
}

function Metric ({ icon, label, value, detail }) {
  return (
    <section className='bird-metric'>
      <h3>{icon}{label}<span>{percentLabel(value)}</span></h3>
      <Meter value={value} label={label} />
      {detail && <p>{detail}</p>}
    </section>
  )
}

export default auto(function BirdMonitor ({ store, width, onClose }) {
  const [mode, setMode] = useState('monitor')
  const tab = store.tabs.find(tab => tab.id === store.activeTabId)
  const ssh = !!tab?.host && (!tab.type || tab.type === 'ssh')
  const connected = ssh && tab.status === statusMap.success
  const { snapshot } = useMonitorDetails(tab?.id || '', requested,
    connected && tab.disableRemoteMonitoring !== true && tab.enableSsh !== false)
  const read = key => groupOf(snapshot, key).data
  const memory = read('memory')
  const sys = read('sysinfo')
  const uptime = read('uptime')
  const disks = sortDisks(read('disks'))
  const caption = ssh
    ? (connected ? t('已连接', 'Connected') : t('未连接', 'Disconnected'))
    : t('暂无 SSH 会话', 'No SSH session')

  return (
    <aside className='bird-monitor' style={{ width }} aria-label={t('服务器监控', 'Server monitor')}>
      <div className='bird-monitor-tabs' role='group' aria-label={t('监控视图', 'Monitor view')}>
        <button type='button' aria-pressed={mode === 'monitor'} onClick={() => setMode('monitor')}>{t('服务器监控', 'Server monitor')}</button>
        <button type='button' aria-pressed={mode === 'info'} onClick={() => setMode('info')}>{t('会话信息', 'Session info')}</button>
        {onClose && (
          <button
            type='button' className='bird-monitor-close'
            aria-label={t('关闭监控', 'Close monitor')} title={t('关闭监控', 'Close monitor')}
            onClick={onClose}
          >
            <CloseOutlined />
          </button>
        )}
      </div>
      <div className='bird-monitor-content'>
        <div className='bird-monitor-identity'>
          <strong>{ssh ? (tab.title || tab.host) : 'SSH'}</strong>
          <span className={connected ? 'connected' : ''}>{caption}</span>
          {ssh && <small>{store.config.hideIP ? 'SSH' : tab.host + ' (SSH)'}</small>}
          {uptime && <small>{t('运行', 'Up')} {compactDuration(uptime.seconds)}</small>}
        </div>
        {mode === 'info'
          ? (
            <dl className='bird-session-info'>
              <dt>{t('主机', 'Host')}</dt><dd>{store.config.hideIP ? '—' : (tab?.host || '—')}</dd>
              <dt>{t('端口', 'Port')}</dt><dd>{ssh ? (tab.port || 22) : '—'}</dd>
              <dt>{t('用户', 'User')}</dt><dd>{tab?.username || '—'}</dd>
              <dt>{t('系统', 'System')}</dt><dd>{sys?.os || sys?.kernel || '—'}</dd>
            </dl>
            )
          : (
            <>
              <Metric icon={<DashboardOutlined />} label='CPU' value={read('cpu')} detail={sys?.arch} />
              <Metric
                icon={<DatabaseOutlined />} label={t('内存', 'Memory')} value={memory?.percent}
                detail={memory ? formatBytes(memory.usedBytes) + ' / ' + formatBytes(memory.totalBytes) : undefined}
              />
              <section className='bird-metric'>
                <h3><HddOutlined />{t('磁盘', 'Disks')}</h3>
                {disks.length
                  ? disks.map(disk => (
                    <div className='bird-disk' key={disk.mount}>
                      <div><strong title={disk.mount}>{disk.mount}</strong><span>{percentLabel(disk.percent)} ({formatBytes(disk.usedBytes)} / {formatBytes(disk.totalBytes)})</span></div>
                      <Meter value={disk.percent} label={disk.mount} />
                    </div>
                  ))
                  : <p>—</p>}
              </section>
            </>
            )}
      </div>
    </aside>
  )
})
