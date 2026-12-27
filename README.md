# mdweave

在浏览器里查看、编辑、重排 Markdown 的扩展（Chromium 系，Manifest V3）。

基于 [simov/markdown-viewer](https://github.com/simov/markdown-viewer) 5.3（MIT，© Simeon Velichkov）修改，是独立项目，与原作者无关。

## 在原版基础上增加的功能

- **章节编辑**：点目录里的 ✏️ 打开编辑浮窗，带 Markdown 工具栏，实时预览
- **目录拖拽**：拖动调整章节顺序和层级，可撤销 / 重做
- **保存**：写回原文件，或“另存为”下载
- **分页符**：在标题前插入，只影响显示和打印，不写入 Markdown
- **目录宽度**可拖动调整；打印时自动隐藏目录和按钮

## 安装

1. 打开 `brave://extensions`（或 `chrome://extensions`），启用开发者模式
2. “加载已解压的扩展程序”，选择本目录
3. 在扩展详情里允许访问文件网址

“保存”按钮需要浏览器支持 File System Access API。Brave 默认关闭，可在
`brave://flags/#file-system-access-api` 启用；未启用时只显示“另存为”。

## 许可

本项目为 MIT，见 [LICENSE](LICENSE)。`vendor/`、`themes/` 等第三方内容遵循各自的许可，
清单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)，全文见
[THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt)。
