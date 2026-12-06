/**
 * Config-driven bookmark form (drop-in replacement)
 */
import { PureComponent } from 'react'
import { Radio, Button } from 'antd'
import {
  settingMap,
  connectionMap,
  terminalSerialType,
  terminalWebType,
  terminalRdpType,
  terminalVncType,
  terminalLocalType,
  terminalTelnetType,
  terminalFtpType,
  newBookmarkIdPrefix,
  terminalSpiceType
} from '../../common/constants'
import { createTitleWithTag } from '../../common/create-title'
import { LoadingOutlined, LinkOutlined, RobotOutlined } from '@ant-design/icons'
import sessionConfig from './config/session-config'
import renderForm from './render-form'
import AIBookmarkForm from './ai-bookmark-form'
import CopyBookmark from './copy-bookmark'
import { sshFormValues } from '../../common/ssh-auth-fields.js'
import { isAIDisabled } from '../../common/ai-feature'
import { birdText } from '../bird-shell/design'
import './bookmark-form.styl'

const e = window.translate

export default class BookmarkIndex2 extends PureComponent {
  constructor (props) {
    super(props)
    let initType = props.formData.type
    if (![
      terminalTelnetType,
      terminalWebType,
      terminalLocalType,
      terminalSerialType,
      terminalRdpType,
      terminalVncType,
      terminalFtpType,
      terminalSpiceType
    ].includes(initType)) {
      initType = connectionMap.ssh
    }
    const v = this.getInitAiModeState()
    this.state = {
      ready: v,
      bookmarkType: initType,
      aiMode: v
    }
  }

  componentDidMount () {
    this.timer = setTimeout(() => {
      this.setState({ ready: true })
    }, 75)
  }

  componentWillUnmount () {
    clearTimeout(this.timer)
    clearTimeout(this.timer1)
  }

  getInitAiModeState () {
    if (isAIDisabled()) {
      return false
    }
    const v = window.et.openBookmarkWithAIMode
    if (v !== true) {
      return false
    }
    this.timer1 = setTimeout(() => {
      delete window.et.openBookmarkWithAIMode
    }, 1000)

    return true
  }

  handleChange = (e) => {
    this.setState({ bookmarkType: e.target.value })
  }

  // the form instance lives in FormRenderer, the copy menu lives in the header
  handleFormReady = (form) => {
    this.form = form
  }

  // same shape the form submits: saved bookmark + what is currently typed
  getFormValues = () => {
    const { formData } = this.props
    if (!this.form) return { ...formData }
    const values = this.form.getFieldsValue()
    return this.state.bookmarkType === connectionMap.ssh
      ? sshFormValues(this.form, values, formData)
      : { ...formData, ...values }
  }

  handleCancelAiMode = () => {
    this.setState({ aiMode: false })
  }

  handleToggleAIMode = () => {
    if (window.store.aiConfigMissing()) {
      window.store.toggleAIConfig()
      return
    }
    this.setState(prev => ({ aiMode: !prev.aiMode }))
  }

  renderTypes (bookmarkType, isNew, keys) {
    if (!isNew || this.state.aiMode) return null
    const filtered = window.et && Array.isArray(window.et.supportSessionTypes)
      ? keys.filter(k => window.et.supportSessionTypes.includes(k))
      : keys
    return (
      <Radio.Group
        buttonStyle='solid'
        className='bookmark-form-type-group'
        value={bookmarkType}
        disabled={!isNew}
        onChange={this.handleChange}
      >
        {filtered.map(v => {
          const txt = v === 'ssh' ? 'SSH / SFTP' : e(v)
          return (<Radio.Button key={v} value={v}>{txt}</Radio.Button>)
        })}
      </Radio.Group>
    )
  }

  renderAIButton (isNew) {
    if (!isNew || this.state.aiMode || isAIDisabled()) {
      return null
    }
    return (
      <Button
        className='bookmark-form-ai-btn'
        icon={<RobotOutlined />}
        onClick={this.handleToggleAIMode}
      >
        {birdText('AI 帮我填', 'Fill with AI')}
      </Button>
    )
  }

  renderAiForm () {
    return (
      <AIBookmarkForm
        onCancel={this.handleCancelAiMode}
        defaultCategory={this.props.currentBookmarkGroupId}
      />
    )
  }

  renderCopy () {
    return <CopyBookmark getValues={this.getFormValues} className='pointer bookmark-form-copy' />
  }

  renderForm () {
    const { bookmarkType, aiMode } = this.state
    if (aiMode) {
      return this.renderAiForm()
    }
    return renderForm(bookmarkType, this.props, this.handleFormReady)
  }

  renderHead (formData, isNew) {
    if (this.props.inCreateDialog) {
      return (
        <div className='bookmark-form-head-actions'>
          {this.renderAIButton(isNew)}
          {this.renderCopy()}
        </div>
      )
    }
    return (
      <header className='bookmark-form-head'>
        <span className='bookmark-form-badge' aria-hidden='true'>
          <LinkOutlined />
        </span>
        <div className='bookmark-form-head-text'>
          <h2>
            {isNew
              ? birdText('新建连接', 'New connection')
              : (createTitleWithTag(formData) || birdText('编辑连接', 'Edit connection'))}
          </h2>
          <p>
            {isNew
              ? birdText('填好服务器地址和登录方式，就可以连接了', 'Enter the server address and how to sign in')
              : birdText('修改后点击下方「保存」生效', 'Changes take effect after you save')}
          </p>
        </div>
        <div className='bookmark-form-head-actions'>
          {this.renderAIButton(isNew)}
          {this.renderCopy()}
        </div>
      </header>
    )
  }

  render () {
    const { formData } = this.props
    const { id = '' } = formData
    const { type } = this.props
    if (type !== settingMap.bookmarks) return null
    const { ready, bookmarkType } = this.state
    if (!ready) {
      return (
        <div className='pd3 aligncenter'>
          <LoadingOutlined />
        </div>
      )
    }
    const isNew = id.startsWith(newBookmarkIdPrefix)
    const keys = Object.keys(sessionConfig)
    return (
      <div className='form-wrap bookmark-form'>
        {this.renderHead(formData, isNew)}
        {!this.state.aiMode && isNew && (
          <div className='bookmark-form-types'>
            <span className='bookmark-form-types-label'>{birdText('连接类型', 'Type')}</span>
            {this.renderTypes(bookmarkType, isNew, keys)}
          </div>
        )}
        {this.renderForm()}
      </div>
    )
  }
}
