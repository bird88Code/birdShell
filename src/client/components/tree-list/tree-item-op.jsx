import {
  CloseOutlined,
  CopyOutlined,
  EditOutlined,
  FolderAddOutlined,
  FolderOpenOutlined,
  MoreOutlined,
  RightSquareOutlined
} from '@ant-design/icons'
import {
  Popconfirm,
  Tooltip
} from 'antd'
import { useState } from 'react'
import CopyBookmark from '../bookmark-form/copy-bookmark'
import { birdText } from '../bird-shell/design'
import {
  defaultBookmarkGroupId
} from '../../common/constants'

const e = window.translate

export default function TreeItemOp (props) {
  const [pendingDeleteItem, setPendingDeleteItem] = useState(null)
  const {
    item,
    isGroup,
    staticList,
    del,
    openAll,
    openMoveModal,
    editItem,
    addSubCat,
    duplicateItem,
    onRowMenu
  } = props

  if (!item) {
    return null
  }

  const isDefaultGroup = item.id === defaultBookmarkGroupId
  const canShowSharedOps = !staticList && !isDefaultGroup

  const handleDel = (event) => {
    del(pendingDeleteItem || item, event, isGroup)
    setPendingDeleteItem(null)
  }

  const handleDeleteOpenChange = (open) => {
    setPendingDeleteItem(open ? item : null)
  }

  const handleOpenMoveModal = (event) => {
    openMoveModal(event, item, isGroup)
  }

  const handleEditItem = (event) => {
    editItem(event, item, isGroup)
  }

  const handleAddSubCat = (event) => {
    addSubCat(event, item)
  }

  const handleDuplicateItem = (event) => {
    duplicateItem(event, item)
  }

  const handleOpenAll = () => {
    openAll(item)
  }

  const buttons = []

  if (!isGroup && item.id) {
    buttons.push(
      <CopyBookmark key='share-bookmark' getValues={() => item} />
    )
  }

  if (isGroup && !staticList) {
    buttons.push(
      <FolderAddOutlined
        key='new-tree'
        title={`${e('new')} ${e('bookmarkCategory')}`}
        onClick={handleAddSubCat}
      />
    )
  }

  if (isGroup && staticList) {
    buttons.push(
      <Tooltip title={e('openAll')} key='open-all-tooltip'>
        <FolderOpenOutlined
          key='open-all-tree'
          onClick={handleOpenAll}
        />
      </Tooltip>
    )
  }

  if (!isGroup && !staticList && item.id) {
    buttons.push(
      <CopyOutlined
        key='duplicate-tree'
        title={e('duplicate')}
        onClick={handleDuplicateItem}
      />
    )
  }

  if (canShowSharedOps) {
    buttons.push(
      <RightSquareOutlined
        key='move-tree'
        onClick={handleOpenMoveModal}
      />
    )
  }

  if (!isDefaultGroup && !staticList) {
    buttons.push(
      <Popconfirm
        key='delete-tree'
        title={e('del') + '?'}
        onConfirm={handleDel}
        onCancel={() => setPendingDeleteItem(null)}
        onOpenChange={handleDeleteOpenChange}
        okText={e('del')}
        cancelText={e('cancel')}
        placement='top'
      >
        <CloseOutlined title={e('del')} />
      </Popconfirm>
    )
  }

  const shouldShowEdit = !onRowMenu && !((staticList && isGroup) || (!staticList && !isGroup))
  if (shouldShowEdit) {
    buttons.push(
      <EditOutlined
        title={e('edit')}
        key='edit-tree'
        onClick={handleEditItem}
        className='edit-icon'
      />
    )
  }

  if (onRowMenu) {
    const label = birdText('更多操作', 'More actions')
    buttons.push(
      <button
        key='row-menu'
        type='button'
        className='bird-row-menu'
        title={label}
        aria-label={label}
        aria-haspopup='menu'
        onClick={onRowMenu}
      >
        <MoreOutlined />
      </button>
    )
  }

  if (!buttons.length) {
    return null
  }

  return (
    <div
      className={`tree-item-op-wrap${pendingDeleteItem ? ' is-active' : ''}`}
    >
      {buttons}
    </div>
  )
}
