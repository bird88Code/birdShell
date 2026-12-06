/**
 * settings page
 */

import { Component } from 'react'
import Drawer from '../common/drawer'
import AppDrag from '../tabs/app-drag'
import { CloseOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import './setting-wrap.styl'

export default class SettingWrap extends Component {
  renderRightClose () {
    const label = window.translate('close')
    return (
      <button
        type='button'
        className='close-setting-wrap close-setting-wrap-icon'
        aria-label={label}
        title={label}
        onClick={this.props.onCancel}
      >
        <CloseOutlined />
      </button>
    )
  }

  renderLeftBack () {
    const label = window.translate('back')
    return (
      <button
        type='button'
        className='close-setting-wrap alt-close-setting-wrap'
        aria-label={label}
        title={label}
        onClick={this.props.onCancel}
      >
        <ArrowLeftOutlined />
      </button>
    )
  }

  render () {
    const pops = {
      open: this.props.visible,
      onClose: this.props.onCancel,
      className: 'setting-wrap',
      size: this.props.innerWidth - window.store.leftSideBarWidth,
      zIndex: 888,
      placement: 'left'
    }
    return (
      <Drawer
        {...pops}
      >
        {this.renderRightClose()}
        {this.renderLeftBack()}
        {/* Windows birdShell keeps its title bar above the drawer; every other
            frameless window still needs a drag strip on the drawer itself. */}
        {!window.store.hasBirdWindowControls && !window.store.isSystemTitleBar && <AppDrag />}
        {this.props.children}
      </Drawer>
    )
  }
}
