import { Button } from 'antd'
import SettingCol from './col'
import BookmarkForm from '../bookmark-form'
import TreeList from './bookmark-tree-list'
import { birdText as t } from '../bird-shell/design'
import {
  newBookmarkIdPrefix,
  settingMap
} from '../../common/constants'

export default function TabBookmarks (props) {
  const {
    settingTab
  } = props
  if (settingTab !== settingMap.bookmarks) {
    return null
  }
  const {
    settingItem,
    treeProps,
    formProps
  } = props
  const { bookmarks = [], store } = formProps
  const handleCreate = store.onNewSsh
  const editingNew = settingItem.id?.startsWith(newBookmarkIdPrefix)
  const empty = !store.initLoadingData && !bookmarks.length && !editingNew
  return (
    <div
      className='setting-tabs-bookmarks'
    >
      <SettingCol>
        <div className='model-bookmark-tree-wrap'>
          <TreeList
            {...treeProps}
          />
        </div>
        {empty
          ? (
            <div className='bookmark-manager-empty'>
              <p>{t('还没有连接', 'No connections yet')}</p>
              <Button type='primary' onClick={handleCreate}>
                {t('新建连接', 'New connection')}
              </Button>
            </div>
            )
          : (
            <BookmarkForm
              key={settingItem.id}
              {...formProps}
            />
            )}
      </SettingCol>
    </div>
  )
}
