# birdShell

birdShell 是一个 Windows x64 的 SSH/SFTP 桌面客户端。连接列表、终端、远程文件和服务器状态放在同一个窗口里，适合经常同时管理几台机器的人。

![birdShell 主界面](design-demos/birdshell-windows.png)

## 功能

- SSH/SFTP、Telnet、串口、本地终端、RDP、VNC、FTP、Web、Spice 连接。
- 连接分组、搜索、标签页、分屏。
- 终端下方的 SFTP 文件区，可拖动调整高度、最大化和收起。
- 服务器 CPU、内存、磁盘监控。
- 端口转发、跳板机、登录脚本、快速命令、触发器。

## 下载

Windows 便携版发布在 [Releases](https://github.com/bird88Code/birdShell/releases/latest)。下载 `birdShell-<version>-win-x64-portable.zip`，解压后运行 `birdShell.exe`。

GitHub 页面上的 “Source code” 压缩包是源码，不能直接运行。

## 运行

目前提供的是 Windows 便携包，不需要安装。

1. 把 ZIP 完整解压到一个有写权限的目录。
2. 运行 `birdShell.exe`。
3. 点右上角的设置按钮可以打开设置；点“连接”标题栏的 `＋` 新建连接。
4. 填写主机、端口、用户名和认证方式，选择分组，然后保存并连接。

新建连接会进入设置页的“连接”面板，不是弹窗。选中分组后新建，分组会默认带入。

![新建连接页面](design-demos/birdshell-settings-new-connection.png)

## 数据位置

连接、设置、密钥和缓存都保存在 `birdShell.exe` 同级的 `birdShell-data` 目录中。整个目录就是一份完整数据。

- 备份、换机器或重装时，复制整个 `birdShell-data`，不要只复制数据库文件。
- 升级时先退出 birdShell，保留 `birdShell-data`，替换程序文件即可。
- 不要把带有 `birdShell-data` 的目录直接发给别人，里面可能有你的连接信息和凭据。

连接信息默认只保存在本机。只有主动使用同步、远程连接等功能时，相关数据才会通过网络发送。

## 从源码构建

需要 Windows x64、Node.js 24 和 npm。在仓库根目录执行：

```powershell
npm ci --legacy-peer-deps
npm run dist:win
```

构建结果：

```text
dist/birdshell/birdShell-<version>-win-x64-portable.zip
dist/birdshell/win-unpacked/birdShell.exe
```

`dist:win` 会先清理 `work`，重新编译，再打包便携版。构建时会保留 `win-unpacked/birdShell-data`；如果 birdShell 正在运行，构建会中止，避免覆盖正在使用的数据。

## 开发

```powershell
npm run lint
npm run test-unit-ci
```

源码大致分为：

- `src/app`：Electron 主进程、预加载、服务端和本地能力。
- `src/client`：React 界面。
- `src/build`：编译、打包和发布脚本。
- `src/test`：单元、集成和端到端测试。
- `design-demos`：界面截图和设计记录。

## 反馈

有问题或建议请到 [Issues](https://github.com/bird88Code/birdShell/issues) 提。报问题时带上系统版本、birdShell 版本、复现步骤和相关日志，能省很多来回确认。


## 发版

更新 `package.json` 和 `package-lock.json` 的版本，在 `main` 对应提交创建并推送同版本标签，例如 `v6.2.9`。GitHub Actions 会构建 Windows x64 便携包，并把 ZIP 和 `SHA256SUMS.txt` 发布到本仓库的 Releases。Actions 页也可手动运行 **birdShell Windows**，从该次运行的 Artifacts 下载构建结果。

## 使用说明

- SSH 支持密码和密钥验证。密钥可选择本地文件或直接粘贴私钥内容。
- 连接设置里的跳板机、代理和 SSH 隧道可分别配置。工作区会记住选中的会话，方便再次打开。
- 主题支持本地文件导入和编辑。AI 功能由你选择服务商或填写自定义 API 地址。
- 设置同步支持 GitHub Gist、Gitee、WebDAV 和自建服务。选择你信任的服务，并检查同步数据的访问权限。
- 自定义组件支持从本地目录或 Git 仓库导入。
- 在桌面设置中可以把 birdShell 加入 PATH。重新打开终端后运行 `birdshell` 启动。也可以用 `birdshell://user@host:22` 打开 SSH 连接。
