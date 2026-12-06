import {
  logoPath2,
  logoPath3,
  packInfo
} from '../../common/constants'
import { Tag } from 'antd'
import './logo.styl'

export default function LogoElem () {
  return (
    <h1 className='logo-elem mg3y font50'>
      <span className='iblock pd3 morph-shape mg1l mg1r'>
        <img src={logoPath2} className='iblock mwm-100 mg1l mg1r logo-img' style={{ filter: 'brightness(0) invert(1)' }} />
      </span>
      <img src={logoPath3} className='hide logo-img' />
      <Tag color='#08c' variant='solid'>{packInfo.version}</Tag>
    </h1>
  )
}
