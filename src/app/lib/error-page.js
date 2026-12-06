// Function to generate the error HTML string
function generateErrorHtml (port) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>birdShell connection error</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 40px;
          line-height: 1.6;
          background: #fff;
          color: #333;
        }
        h1 {
          color: #d32f2f;
        }
        .section {
          margin-bottom: 20px;
        }
        ul {
          margin: 10px 0;
          padding-left: 20px;
        }
        .chinese {
          font-family: 'Noto Sans SC', sans-serif;
        }
      </style>
    </head>
    <body>
      <div class="section">
        <h1>birdShell could not reach its local service</h1>
        <p>Unable to connect to http://127.0.0.1:${port}. This is often caused by proxy software, VPNs, or security tools intercepting localhost (127.0.0.1) traffic.</p>
        <p><strong>Suggested fixes:</strong></p>
        <ul>
          <li>Check proxy software (such as Proxifier) and exclude localhost (127.0.0.1) or birdShell from proxying.</li>
          <li>Check VPN or network tools that may redirect localhost traffic.</li>
          <li>Check firewall or antivirus rules that may block local ports.</li>
        </ul>
        <p>Restart birdShell after making changes. If the problem persists, report it at <a href="https://github.com/bird88Code/birdShell/issues">github.com/bird88Code/birdShell/issues</a>.</p>
      </div>

      <div class="section chinese">
        <h1>birdShell 无法连接本地服务</h1>
        <p>无法连接 http://127.0.0.1:${port}。这通常是因为代理软件、VPN 或安全工具拦截了本地（127.0.0.1）流量。</p>
        <p><strong>建议排查：</strong></p>
        <ul>
          <li>检查代理软件（如 Proxifier），将本地连接（127.0.0.1）或 birdShell 排除在代理之外。</li>
          <li>确认 VPN 或其他网络工具没有重定向本地流量。</li>
          <li>检查防火墙和杀毒软件是否拦截了本地端口。</li>
        </ul>
        <p>修改后请重启 birdShell。如果问题仍然存在，请到 <a href="https://github.com/bird88Code/birdShell/issues">github.com/bird88Code/birdShell/issues</a> 反馈。</p>
      </div>
    </body>
    </html>
  `
}

module.exports = generateErrorHtml
