/**
 * Terms of use confirmation for AI configuration.
 * Define window.et.AITermOfUse to require confirmation.
 * Confirmation is saved to localStorage, so it is only asked once.
 */

import Modal from '../components/common/modal'
import { aiTermOfUseConfirmedLsKey } from './constants'
import * as ls from './safe-local-storage'

const e = window.translate

const termOfUseTypes = {
  ai: {
    etKey: 'AITermOfUse',
    lsKey: aiTermOfUseConfirmedLsKey
  }
}

function pendingTermOfUse (type) {
  const { etKey, lsKey } = termOfUseTypes[type]
  const content = window.et?.[etKey]
  const text = typeof content === 'string' ? content.trim() : ''
  return text && ls.getItem(lsKey) !== 'yes' ? text : ''
}

/**
 * Run `onConfirmed` after the term of use of `type` is confirmed.
 * When no term is defined, or it was confirmed before, `onConfirmed`
 * runs synchronously; otherwise a confirmation modal is shown and
 * `onConfirmed` only runs when the user confirms it.
 */
export function requireTermOfUse (type, onConfirmed) {
  const { lsKey } = termOfUseTypes[type]
  const text = pendingTermOfUse(type)
  if (!text) {
    return onConfirmed()
  }
  Modal.confirm({
    title: 'Terms of use',
    width: 600,
    maskClosable: false,
    content: (
      <div
        style={{
          maxHeight: '50vh',
          overflow: 'auto',
          whiteSpace: 'pre-wrap'
        }}
      >
        {text}
      </div>
    ),
    okText: e('haveRead'),
    cancelText: e('cancel'),
    onOk: () => {
      ls.setItem(lsKey, 'yes')
      onConfirmed()
    }
  })
}
