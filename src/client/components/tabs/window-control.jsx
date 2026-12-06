/**
 * btns
 */

import { BorderOutlined, CloseOutlined, CopyOutlined, MinusOutlined } from '@ant-design/icons'
import { auto } from 'manate/react'
import { useEffect } from 'react'
import {
  isMacJs
} from '../../common/constants'

const e = window.translate

export default auto(function WindowControl (props) {
  const {
    isMaximized
  } = props.store
  useEffect(() => {
    const { store } = props
    if (!store.hasBirdWindowControls) return
    const update = (_event, maximized) => { store.isMaximized = maximized }
    window.pre.ipcOnEvent('window-maximized', update)
    return () => window.pre.ipcOffEvent('window-maximized', update)
  }, [props.store])
  if (props.store.isSystemTitleBar || isMacJs) {
    return null
  }
  const minimize = () => {
    window.pre.runGlobalAsync('minimize')
  }
  const toggleMaximize = async () => {
    const maximized = window.pre.runSync('isMaximized')
    await window.pre.runGlobalAsync(maximized ? 'unmaximize' : 'maximize')
    props.store.isMaximized = window.pre.runSync('isMaximized')
  }
  const closeApp = () => {
    window.store.exit()
  }
  return (
    <div className='window-controls'>
      <button type='button' className='window-control-box window-control-minimize' aria-label={e('minimize')} title={e('minimize')} onClick={minimize}>
        <MinusOutlined />
      </button>
      <button
        type='button'
        className='window-control-box window-control-maximize'
        aria-label={e(isMaximized ? 'unmaximize' : 'maximize')}
        title={e(isMaximized ? 'unmaximize' : 'maximize')}
        onClick={toggleMaximize}
      >
        {isMaximized ? <CopyOutlined /> : <BorderOutlined />}
      </button>
      <button type='button' className='window-control-box window-control-close' aria-label={e('close')} title={e('close')} onClick={closeApp}>
        <CloseOutlined />
      </button>
    </div>
  )
})
