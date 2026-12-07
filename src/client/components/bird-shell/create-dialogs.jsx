import { lazy, Suspense, useState } from 'react'
import { Form, Input, Modal } from 'antd'
import { auto } from 'manate/react'
import AppearancePicker from '../common/appearance-picker'
import { maxBookmarkGroupTitleLength, modals, newBookmarkIdPrefix, rootBookmarkGroupId, settingMap } from '../../common/constants'
import { getRandomDefaultColor } from '../../common/rand-hex-color'
import uid from '../../common/uid'
import { birdText as t } from './design'

const BookmarkForm = lazy(() => import('../bookmark-form'))

function NewConnectionDialog ({ store, draft }) {
  const groupId = draft.groupId || store.currentBookmarkGroupId || rootBookmarkGroupId
  const close = (openedSession = false) => {
    store.newBookmarkDraft = null
    if (openedSession && store.showModal === modals.setting) store.hideSettingModal()
  }
  const changeItem = item => {
    if (item.id.startsWith(newBookmarkIdPrefix)) {
      store.newBookmarkDraft = { ...draft, item }
    } else {
      close()
    }
  }
  return (
    <Modal
      open centered width={680} footer={null} getContainer={false}
      rootClassName='bird-create-dialog' className='bird-create-connection'
      title={t('新建连接', 'New connection')}
      onCancel={() => close()}
    >
      <Suspense fallback={null}>
        <BookmarkForm
          key={draft.item.id}
          store={store}
          formData={draft.item}
          type={settingMap.bookmarks}
          currentBookmarkGroupId={groupId}
          bookmarkGroups={store.bookmarkGroups}
          bookmarks={store.bookmarks}
          config={store.config}
          widgetInstancesLength={store.widgetInstances.length}
          serials={store.serials}
          loaddingSerials={store.loaddingSerials}
          hide={close}
          onItemChange={changeItem}
          inCreateDialog
        />
      </Suspense>
    </Modal>
  )
}

export function BookmarkGroupDialog ({ store, parentId, group, onClose }) {
  const [form] = Form.useForm()
  const [color, setColor] = useState(() => group ? group.color || '' : getRandomDefaultColor())
  const [icon, setIcon] = useState(group?.icon || '')
  const close = onClose || (() => { store.newBookmarkGroupParent = null })
  const save = ({ title }) => {
    const fields = { title: title.trim(), color, icon }
    if (group) {
      store.editBookmarkGroup(group.id, fields)
    } else {
      store.addBookmarkGroup({
        ...fields,
        id: uid(),
        bookmarkIds: [],
        bookmarkGroupIds: [],
        ...(parentId ? { level: 2 } : {})
      }, parentId)
    }
    close()
  }
  return (
    <Modal
      open centered width={380} getContainer={false}
      rootClassName='bird-create-dialog'
      title={group ? t('编辑分组', 'Edit group') : t('新建分组', 'New group')}
      okText={group ? t('保存', 'Save') : t('创建', 'Create')}
      cancelText={t('取消', 'Cancel')}
      onCancel={close}
      onOk={() => form.submit()}
    >
      <Form form={form} layout='vertical' onFinish={save} initialValues={{ title: group?.title }}>
        <Form.Item
          name='title'
          label={t('分组名称', 'Group name')}
          rules={[{ required: true, whitespace: true, message: t('请输入分组名称', 'Enter a group name') }]}
        >
          <Input autoFocus maxLength={maxBookmarkGroupTitleLength} />
        </Form.Item>
        <Form.Item label={t('外观', 'Appearance')} style={{ marginBottom: 0 }}>
          <AppearancePicker color={color} icon={icon} onColorChange={setColor} onIconChange={setIcon} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default auto(function BirdCreateDialogs ({ store }) {
  const { newBookmarkDraft, newBookmarkGroupParent } = store
  return (
    <>
      {newBookmarkDraft && <NewConnectionDialog store={store} draft={newBookmarkDraft} />}
      {newBookmarkGroupParent !== null && (
        <BookmarkGroupDialog key={newBookmarkGroupParent} store={store} parentId={newBookmarkGroupParent} />
      )}
    </>
  )
})
