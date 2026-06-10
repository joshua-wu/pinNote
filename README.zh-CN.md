<p align="center">
  <img src="assets/icon.png" width="128" height="128" alt="pinNote 图标">
</p>

<h1 align="center">pinNote</h1>

<p align="center">
  一款极简的 macOS 常驻置顶便签应用，支持类 Typora 的 Markdown 实时预览。<br>
  基于 <b>Tauri v2</b> + <b>React</b> + <b>CodeMirror 6</b> 构建。
</p>

<p align="center">
  <a href="https://github.com/joshua-wu/pinNote/releases/latest">下载 DMG</a>
</p>

<p align="center">
  <img src="assets/screenshot.png" width="480" alt="pinNote 截图">
</p>

## 功能特性

- **类 Typora 实时预览** — Markdown 随键入实时渲染，仅光标所在元素显示原始语法，其余内容即时呈现。
- **窗口置顶** — 一键将便签固定在所有窗口之上。
- **Emacs 快捷键** — 完整的 Emacs 移动与编辑快捷键（Ctrl+N/P/F/B/A/E/K/U）。
- **代码块** — 围栏代码块带背景高亮显示。
- **LaTeX 数学公式** — 行内 `$...$` 和块级 `$$...$$`，通过 KaTeX 渲染。
- **大纲面板** — Cmd+Shift+O 按标题快速导航。
- **搜索与替换** — Cmd+F / Cmd+Shift+F，支持大小写敏感和正则模式。
- **崩溃恢复** — 三层 WAL 机制：自动保存、内容日志、窗口状态持久化。
- **透明窗口** — 通过菜单调整透明度（60%–100%）。
- **原生 macOS 菜单** — 完整的文件/编辑/格式/视图菜单及键盘快捷键。

## 键盘快捷键

| 快捷键 | 功能 |
|--------|------|
| Cmd+N | 新建文件 |
| Cmd+O | 打开文件 |
| Cmd+S | 保存 |
| Cmd+Shift+S | 另存为 |
| Cmd+F | 查找 |
| Cmd+Shift+F | 查找与替换 |
| Cmd+Shift+O | 切换大纲面板 |
| Cmd+Shift+T | 切换窗口置顶 |
| Cmd+Shift+D | 切换主题 |
| Cmd+Shift+W | 字数统计 |
| Ctrl+N/P/F/B | Emacs: 下/上/右/左 |
| Ctrl+A/E | Emacs: 行首/行尾 |
| Ctrl+K | Emacs: 删除到行尾 |
| Ctrl+U | 删除到行首 |
| Ctrl+V | Emacs: 向下翻页 |

## 技术栈

- **前端：** React 18、TypeScript、CodeMirror 6、Zustand、KaTeX
- **后端：** Tauri v2 (Rust)、tauri-plugin-dialog、tauri-plugin-global-shortcut
- **构建：** Vite、Vitest（103 个测试用例）

## 开发

```bash
# 安装依赖
npm install

# 开发模式运行
npm run tauri dev

# 运行测试
npm test

# 生产构建
npm run tauri build
```

### 环境要求

- Node.js 18+
- Rust 工具链（rustup）
- macOS 12+（Apple Silicon 或 Intel）

## 构建 DMG

```bash
npm run tauri build
# 输出: src-tauri/target/release/bundle/dmg/pinNote_0.1.0_aarch64.dmg
```

## 许可证

MIT
