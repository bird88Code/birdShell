/**
 * settings page
 */

import { Component } from 'react'
import Drawer from '../common/drawer'
import { CloseOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import AppDrag from '../tabs/app-drag'
import './setting-wrap.styl'

export default class SettingWrap extends Component {
  renderRightClose () {
    return (
      <CloseOutlined
        className='close-setting-wrap close-setting-wrap-icon'
        title={window.translate('close')}
        onClick={this.props.onCancel}
      />
    )
  }

  renderLeftBack () {
    return (
      <ArrowLeftOutlined
        className='close-setting-wrap alt-close-setting-wrap'
        title={window.translate('back')}
        onClick={this.props.onCancel}
      />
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
        {
          this.props.hasNativeTitleStrip ? null : <AppDrag />
        }
        {this.props.children}
      </Drawer>
    )
  }
}
