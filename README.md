# birdShell

birdShell 是一款 Windows SSH 和 SFTP 桌面客户端。连接列表、终端、远程文件和服务器监控集中在一个窗口里，适合日常管理多台服务器。

![birdShell 在 Windows 上的实际界面](design-demos/birdshell-windows.png)

## 主要功能

- 按分组保存主机，按名称、地址或标签搜索连接。
- 用标签页同时打开多个 SSH 会话，也可分屏操作或在会话工具栏打开端口转发。
- 在终端下方浏览远程目录、上传和下载文件，也可单独打开 SFTP 标签页。底部文件区支持拖动调整高度、最大化和收起。
- 在会话旁查看已连接服务器的 CPU、内存和磁盘使用情况。

## 使用 Windows 便携版

将便携 ZIP 完整解压后，运行 `birdShell.exe`。配置和本地应用数据保存在可执行文件旁的 `birdShell-data` 目录中。

## 从源码构建

在 Windows x64 上使用 Node.js 24，在仓库根目录运行以下命令。

```powershell
npm ci --legacy-peer-deps
npm run dist:win
```

构建生成的便携 ZIP 位于 `dist/birdshell/`。

## 许可证与代码来源

birdShell 源码采用 [MIT 许可证](LICENSE)。本项目基于 [electerm v6.2.8](https://github.com/electerm/electerm/tree/v6.2.8) 修改，保留了原作者的版权声明和 MIT 许可全文。第三方依赖适用各自的许可证。
