import {
  settingBackupId,
  settingShortcutsId,
  settingTerminalId,
  settingAIId,
  settingPasswordsId
} from '../common/constants'
import { birdText } from '../components/bird-shell/design'
import { isAIDisabled } from './ai-feature'

const e = window.translate

export default () => {
  return [
    {
      id: settingTerminalId,
      title: e('terminal')
    },
    ...(isAIDisabled() ? [] : [{ id: settingAIId, title: 'AI' }]),
    {
      id: settingShortcutsId,
      title: e('settingShortcuts')
    },
    {
      id: settingBackupId,
      title: birdText('本地备份', 'Local backup')
    },
    {
      id: settingPasswordsId,
      title: e('password')
    }
  ]
}
