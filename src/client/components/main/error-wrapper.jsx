import React from 'react'
import { FrownOutlined, ReloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'
import {
  logoPath1,
  packInfo,
  isMac,
  isWin
} from '../../common/constants'
import Link from '../common/external-link'

const e = window.translate
const os = isMac ? 'mac' : isWin ? 'windows' : 'linux'

export default class ErrorBoundary extends React.PureComponent {
  constructor (props) {
    super(props)
    this.state = {
      hasError: false,
      error: {}
    }
  }

  componentDidCatch (error) {
    console.error(error)
    this.setState({
      hasError: true,
      error
    })
  }

  handleReload = () => {
    window.location.reload()
  }

  renderTroubleShoot = () => (
    <div className='pd1y wordbreak'>
      <h2>{e('troubleShoot')}</h2>
      <p>birdShell Version: {packInfo.version}, OS: {os}</p>
      {this.renderContacts()}
    </div>
  )

  renderContacts () {
    const {
      bugs: {
        url: bugReportLink
      }
    } = packInfo
    return (
      <div className='pd1b'>
        <Link to={bugReportLink}>{e('bugReport')}</Link>
      </div>
    )
  }

  render () {
    if (this.state.hasError) {
      const { stack, message } = this.state.error
      return (
        <div className='pd3 error-wrapper'>
          <div className='pd2y'>
            <img src={logoPath1} className='iblock mwm-100' width={100} />
          </div>
          <h1>
            <FrownOutlined className='mg1r iblock' />
            <span className='iblock mg1r'>{e('error')}</span>
            <Button
              onClick={this.handleReload}
              icon={<ReloadOutlined />}
            >
              {e('reload')}
            </Button>
          </h1>
          <div className='pd1y'>{message}</div>
          <div className='pd1y'>{stack}</div>
          {
            this.renderTroubleShoot()
          }
        </div>
      )
    }
    return this.props.children
  }
}
