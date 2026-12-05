/**
 * file/folder icon by ext or name
 */

import { FileOutlined, FolderFilled, FolderOutlined } from '@ant-design/icons'
import { getIconForFile, getIconForFolder } from 'electerm-icons'
// import Icon from '@ant-design/icons'

export default function FileIcon ({ file, ...extra }) {
  if (file.birdIcon) {
    const Icon = file.isParent ? FolderOutlined : (file.isDirectory ? FolderFilled : FileOutlined)
    const className = file.isDirectory && !file.isParent ? 'bird-file-folder' : 'bird-file-generic'
    return <Icon className={className} />
  }
  const { extIconPath } = window.pre
  const name = file.isDirectory
    ? getIconForFolder(file.name)
    : getIconForFile(file.name)
  // const svg = <img src={iconPath + name} alt='' />
  return (
    <img
      src={extIconPath + name}
      height={16}
      alt=''
      {...extra}
    />
  )
}
