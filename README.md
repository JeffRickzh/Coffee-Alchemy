# 咖啡炼金术 (Coffee Alchemy) - 本地运行指南

感谢您下载《咖啡炼金术》。这是一个基于 React 和 ES Modules 构建的现代 Web 应用。

⚠️ **重要提示**：
由于浏览器安全策略（CORS），您**不能**直接双击 `index.html` 打开此应用（即 `file://` 协议）。这会导致黑屏。

您必须使用一个轻量级的“本地服务器”来运行它。

## 方法 1：使用 VS Code Live Server (最推荐)
1. 使用 **Visual Studio Code** 打开此文件夹。
2. 安装扩展插件：**Live Server** (ID: ritwickdey.LiveServer)。
3. 在文件列表中右键点击 `index.html`。
4. 选择 **"Open with Live Server"**。

## 方法 2：使用 Python
如果您电脑上安装了 Python：
1. 在当前文件夹打开命令行 (CMD / PowerShell / Terminal)。
2. 输入命令：
   ```bash
   python -m http.server
   ```
3. 在浏览器访问：`http://localhost:8000`

## 方法 3：使用 Node.js
如果您电脑上安装了 Node.js：
1. 在当前文件夹打开命令行。
2. 输入命令：
   ```bash
   npx serve .
   ```
3. 按照提示访问地址（通常是 `http://localhost:3000`）。

## 关于 PWA (桌面应用)
应用成功运行后，您可以在浏览器（Chrome/Edge）地址栏右侧点击“安装”图标，将其安装为独立的桌面应用，体验更佳。
