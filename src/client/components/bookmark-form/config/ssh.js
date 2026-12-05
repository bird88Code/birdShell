// SSH config using common fields
import { formItemLayout } from '../../../common/form-layout.js'
import { connectionMap, authTypeMap, defaultEnvLang } from '../../../common/constants.js'
import defaultSetting from '../../../common/default-setting.js'
import { createBaseInitValues, getTerminalDefaults, getSshDefaults, getTerminalBackgroundDefaults, getAuthTypeDefault } from '../common/init-values.js'
import { sshConnectFields, sshAdvancedFields, quickCommandsTab, triggersTab, watchersTab, sshTunnelTab, connectionHoppingTab } from './common-fields.js'
import { birdText } from '../../bird-shell/design.js'

const sshConfig = {
  key: connectionMap.ssh,
  type: connectionMap.ssh,
  initValues: (props) => {
    const { store } = props
    return createBaseInitValues(props, connectionMap.ssh, {
      port: 22,
      authType: authTypeMap.password,
      id: '',
      envLang: defaultEnvLang,
      enableSftp: true,
      sshTunnels: [],
      connectionHoppings: [],
      watchers: [],
      useSshAgent: true,
      sshAgent: '',
      agentForward: false,
      kex: [],
      hmac: [],
      serverHostKey: [],
      cipher: [],
      compress: [],
      ...getTerminalDefaults(store),
      ...getSshDefaults(),
      ...getTerminalBackgroundDefaults(defaultSetting),
      ...getAuthTypeDefault(props)
    })
  },
  layout: formItemLayout,
  tabs: () => [
    {
      key: 'connect',
      label: birdText('基础', 'Basic'),
      fields: sshConnectFields
    },
    {
      key: 'settings',
      label: birdText('高级', 'Advanced'),
      fields: sshAdvancedFields
    },
    quickCommandsTab(),
    triggersTab(),
    watchersTab(),
    sshTunnelTab(),
    connectionHoppingTab()
  ]
}
export default sshConfig
