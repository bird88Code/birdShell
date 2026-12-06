/**
 * Common submit buttons component for bookmark forms
 * Provides save, connect, and test functionality
 */
import React from 'react'
import { Button, Form } from 'antd'
import { LinkOutlined, SaveOutlined, ExperimentOutlined } from '@ant-design/icons'

const e = window.translate

export default function SubmitButtons ({
  onSave,
  onSaveAndCreateNew,
  onConnect,
  onTestConnection,
  testing
}) {
  return (
    <Form.Item className='bookmark-form-actions'>
      <div className='bookmark-form-actions-inner'>
        <div className='bookmark-form-actions-main'>
          <Button type='primary' htmlType='submit' icon={<LinkOutlined />} className='bookmark-form-connect'>
            {e('saveAndConnect')}
          </Button>
          <Button onClick={onSave} icon={<SaveOutlined />}>
            {e('save')}
          </Button>
          <Button type='text' onClick={onTestConnection} loading={testing} icon={<ExperimentOutlined />} className='bookmark-form-test'>
            {e('testConnection')}
          </Button>
        </div>
        <div className='bookmark-form-actions-extra'>
          <Button type='text' onClick={onSaveAndCreateNew}>
            {e('saveAndCreateNew')}
          </Button>
          <Button type='text' onClick={onConnect}>
            {e('connect')}
          </Button>
        </div>
      </div>
    </Form.Item>
  )
}
