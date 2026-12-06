import { Button } from 'antd'
import { ExportOutlined, ImportOutlined } from '@ant-design/icons'
import Upload from '../common/upload'

const e = window.translate

export default function LocalBackup () {
  const { store } = window
  return (
    <div className='pd2'>
      <Button
        icon={<ExportOutlined />}
        className='mg1r mg1b'
        onClick={store.handleExportAllData}
      >
        {e('export')}
      </Button>
      <Upload beforeUpload={store.importAll} fileList={[]} className='inline'>
        <Button icon={<ImportOutlined />}>{e('importFromFile')}</Button>
      </Upload>
    </div>
  )
}
