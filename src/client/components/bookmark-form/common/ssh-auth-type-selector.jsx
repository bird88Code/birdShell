import { Radio, Form } from 'antd'
import { authTypeMap } from '../../../common/constants'
import { formItemLayout } from '../../../common/form-layout.js'
import { birdText } from '../../bird-shell/design'

const authTypes = Object.keys(authTypeMap).map(k => {
  return k
})
const RadioButton = Radio.Button
const RadioGroup = Radio.Group
const e = window.translate
const FormItem = Form.Item

export function authLabel (type) {
  if (type === 'privateKey') return e(type) + '/' + e('certificate')
  return e(type)
}

export default function SshAuthTypeSelector ({ handleChangeAuthType, filterAuthType = a => a, value, ...props }) {
  const authTypesFiltered = authTypes.filter(filterAuthType)
  return (
    <FormItem
      {...formItemLayout}
      className='bookmark-auth-type'
      label={birdText('登录方式', 'Method')}
      name='authType'
    >
      <RadioGroup
        size='small'
        onChange={handleChangeAuthType}
        buttonStyle='solid'
      >
        {
          authTypesFiltered.map(t => {
            return (
              <RadioButton value={t} key={t}>
                {authLabel(t)}
              </RadioButton>
            )
          })
        }
      </RadioGroup>
    </FormItem>
  )
}
