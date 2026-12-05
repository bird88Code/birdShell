import React from 'react'
import { Form, Input } from 'antd'
import SwitchLabel from '../../common/switch'
import HelpIcon from '../../common/help-icon'
import { formItemLayout } from '../../../common/form-layout'
import { birdText } from '../../bird-shell/design'

const FormItem = Form.Item
const e = window.translate

export function AgentIdentityField () {
  return (
    <FormItem
      {...formItemLayout}
      name='agentIdentity'
      label={birdText('Agent 公钥 / 指纹', 'Agent key / fingerprint')}
    >
      <Input placeholder={birdText('可选：公钥或 SHA256 指纹', 'Optional: public key or SHA256 fingerprint')} />
    </FormItem>
  )
}

export default function SshAgent ({ useProfile }) {
  return (
    <>
      <FormItem
        {...formItemLayout}
        label={e('useSshAgent')}
        name='useSshAgent'
        valuePropName='checked'
      >
        <SwitchLabel />
      </FormItem>
      <FormItem
        {...formItemLayout}
        label={(
          <span className='form-label-with-help'>
            {birdText('Agent 路径', 'Agent path')}
            <HelpIcon link='https://github.com/electerm/electerm/wiki/ssh-agent' />
          </span>
        )}
        name='sshAgent'
      >
        <Input placeholder={e('SSH Agent Path')} />
      </FormItem>
      {!useProfile && <AgentIdentityField />}
      <FormItem
        {...formItemLayout}
        label={e('agentForward')}
        name='agentForward'
        valuePropName='checked'
      >
        <SwitchLabel />
      </FormItem>
    </>
  )
}
