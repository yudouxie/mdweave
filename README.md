<img src="icons/default/128x128.png" width="64" alt="mdweave icon">

# mdweave

**View, edit and reorganize Markdown files right in your browser.** A Markdown editor extension for Chrome, Brave and other Chromium browsers: edit one section at a time with live preview, and drag headings in the table of contents to reorder whole sections.

**在浏览器里直接查看、编辑、重排 Markdown 文件的扩展**，支持 Chrome、Brave 等 Chromium 系浏览器。[跳到中文说明](#中文说明)

![mdweave: Markdown section editor with table of contents and live preview](docs/screenshot.png)

## Features

- **Section editor**: click ✏️ next to a heading in the table of contents to edit just that section, with a Markdown toolbar and live preview
- **Drag to reorder**: drag headings in the table of contents to move sections or change their heading level, with undo and redo
- **Save**: write back to the original file, or download a copy
- **Page breaks**: insert page breaks before headings when printing or exporting to PDF; they are never written to your Markdown
- **Clean printing**: the table of contents and buttons are hidden automatically
- **From Markdown Viewer**: 30 themes, dark mode, syntax highlighting, Mermaid diagrams, MathJax formulas, auto reload

The interface follows your browser language: Chinese (Simplified or Traditional) in Chinese browsers, English everywhere else.

## Install

mdweave is not in the Chrome Web Store yet, so load it manually:

1. Download this repository (**Code → Download ZIP**) and unzip it, or clone it
2. Open `chrome://extensions` (or `brave://extensions`) and turn on **Developer mode**
3. Click **Load unpacked** and select the folder that contains `manifest.json`
4. Open the extension's details and turn on **Allow access to file URLs**
5. Open any local `.md` file in the browser

Keep the folder in place: the browser loads the extension from it.

### Saving to the original file

The first time you click **Save**, choose the original file and grant write permission. This needs the File System Access API, which Brave turns off by default. Enable it at `brave://flags/#file-system-access-api`, or use **Save as** to download a copy.

## Credits and license

Based on [Markdown Viewer](https://github.com/simov/markdown-viewer) 5.3 by Simeon Velichkov (MIT). mdweave is an independent project and is not affiliated with the original author.

Released under the [MIT License](LICENSE). Third-party components keep their own licenses: see the [notices](THIRD_PARTY_NOTICES.md) and [full license texts](THIRD_PARTY_LICENSES.txt).

---

## 中文说明

### 功能

- **章节编辑**：点目录里标题旁的 ✏️，只编辑这一节，带 Markdown 工具栏和实时预览
- **拖拽重排**：在目录里拖动标题，调整章节顺序或标题层级，可撤销、重做
- **保存**：写回原文件，或另存为下载
- **分页符**：打印或导出 PDF 时在标题前分页，不会写入 Markdown
- **打印干净**：自动隐藏目录和按钮
- **沿用自 Markdown Viewer**：30 个主题、深色模式、代码高亮、Mermaid 图表、MathJax 公式、自动刷新

界面跟随浏览器语言：中文浏览器显示中文（简体或繁体），其他语言显示英文。

### 安装

还没有上架 Chrome 应用商店，需要手动加载：

1. 下载本仓库（**Code → Download ZIP**）并解压，或直接克隆
2. 打开 `chrome://extensions`（或 `brave://extensions`），启用**开发者模式**
3. 点**加载已解压的扩展程序**，选择 `manifest.json` 所在的文件夹
4. 在扩展详情里打开**允许访问文件网址**
5. 用浏览器打开任意本地 `.md` 文件

安装后不要移动或删除这个文件夹，浏览器会一直从这里加载。

### 写回原文件

第一次点“保存”时，需要选择原文件并授权。这依赖 File System Access API，Brave 默认关闭，可在 `brave://flags/#file-system-access-api` 启用；不启用时可以用“另存为”下载。

### 来源与许可

基于 Simeon Velichkov 的 [Markdown Viewer](https://github.com/simov/markdown-viewer) 5.3（MIT）修改，是独立项目，与原作者无关。

本项目采用 [MIT 许可](LICENSE)，第三方内容遵循各自的许可，见[清单](THIRD_PARTY_NOTICES.md)和[许可全文](THIRD_PARTY_LICENSES.txt)。
