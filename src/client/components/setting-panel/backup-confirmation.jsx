import { Modal } from 'antd'
import { useLayoutEffect } from 'react'
import { refsStatic } from '../common/ref'

const e = window.translate
const refKey = 'backupExportConfirmation'

export function confirmBackupExport () {
  return refsStatic.get(refKey)?.({
    className: 'unencrypted-transfer-confirm',
    title: e('export'),
    content: e('exportDataWarn'),
    okText: e('export'),
    cancelText: e('cancel'),
    okButtonProps: { danger: true },
    focusable: { autoFocusButton: 'cancel' }
  })
}

export function BackupConfirmation () {
  const [modal, contextHolder] = Modal.useModal()
  useLayoutEffect(() => {
    const pending = new Set()
    refsStatic.add(refKey, options => new Promise(resolve => {
      function finish (answer) {
        pending.delete(finish)
        resolve(answer)
      }
      pending.add(finish)
      modal.confirm({
        ...options,
        onOk: () => finish(true),
        onCancel: () => finish(false),
        afterClose: () => finish()
      })
    }))
    return () => {
      refsStatic.remove(refKey)
      for (const finish of pending) finish()
    }
  }, [modal])
  return contextHolder
}
