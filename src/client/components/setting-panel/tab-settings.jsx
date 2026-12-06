import { auto } from 'manate/react'
import SettingsPage from './settings-page'
import SettingAI from './setting-ai'
import SettingCol from './col'
import LocalBackup from './local-backup'
import Shortcuts from '../shortcuts/shortcuts'
import SettingPasswords from './setting-passwords'
import {
  CodeOutlined, ControlOutlined, KeyOutlined, RobotOutlined,
  SaveOutlined, ThunderboltOutlined
} from '@ant-design/icons'
import {
  settingMap,
  settingCommonId,
  settingBackupId,
  settingTerminalId,
  settingAIId,
  settingShortcutsId,
  settingPasswordsId
} from '../../common/constants'
import { isAIDisabled } from '../../common/ai-feature'

const icons = {
  [settingCommonId]: ControlOutlined,
  [settingTerminalId]: CodeOutlined,
  [settingAIId]: RobotOutlined,
  [settingShortcutsId]: ThunderboltOutlined,
  [settingBackupId]: SaveOutlined,
  [settingPasswordsId]: KeyOutlined
}

export default auto(function TabSettings (props) {
  const {
    settingTab
  } = props
  if (settingTab !== settingMap.setting) {
    return null
  }
  const {
    settingItem,
    listProps,
    store
  } = props
  let elem = null

  const sid = settingItem.id
  if (sid === settingBackupId) {
    elem = <LocalBackup />
  } else if (sid === settingAIId && !isAIDisabled()) {
    elem = <SettingAI autoCompress={store.aiAutoCompress} />
  } else if (sid === settingShortcutsId) {
    elem = <Shortcuts shortcuts={store.config.shortcuts} />
  } else if (sid === settingPasswordsId) {
    elem = <SettingPasswords bookmarks={store.bookmarks} editItem={store.editItem} />
  } else {
    elem = (
      <SettingsPage key={sid} terminal={sid === settingTerminalId} config={store.config} store={store} />
    )
  }

  return (
    <div
      className='setting-tabs-setting'
    >
      <SettingCol>
        <nav className='item-type-setting preferences-nav' aria-label={window.translate('settings')}>
          {listProps.list.map(item => {
            const Icon = icons[item.id]
            return (
              <button
                key={item.id} type='button' className='item-list-unit'
                aria-current={sid === item.id ? 'page' : undefined}
                onClick={() => listProps.onClickItem(item, settingMap.setting)}
              >
                {Icon && <Icon />}
                <span className='list-item-title'>{item.title}</span>
              </button>
            )
          })}
        </nav>
        {elem}
      </SettingCol>
    </div>
  )
})
