# DSH Hide Timeline Dock（Timeline 极简与按需隐藏）

为 [DSH]（DeepSeek Harness）的 Timeline 插件提供**按需隐藏的进度横条**与**统一的极简细线视觉风格**。

### 效果预览

**1. 总览卡片**（大百分比移至左上、进行中进度条流光、等高胶囊按钮）

![总览卡片预览](./docs/preview-overview.gif)

**2. 侧边栏任务列表**（彗星尾流旋转圆环、呼吸绿点、已完成静态深绿环）

![侧边栏任务列表预览](./docs/preview-sidebar.gif)

**3. 聊天区输入框上方横条**（4px 细线进度条、按需显示与隐藏）

![聊天区横条预览](./docs/preview-dock.gif)

## 功能

### 1. 输入框横条：按需显示，不再常驻遮挡
- **发送立即执行的新消息**：输入框上方的 Timeline 进度横条立即隐藏，不遮挡对话与输入区。
- **有新 Timeline 活动时自动弹出**：本轮 Agent 新建任务树、切换任务树，或调用 `timeline_tasks` 更新了当前任务树时，横条自动恢复显示。
- **纯文字回复保持隐藏**：本轮没有触碰 Timeline 则一直藏着，下一次发消息时重置判断。
- **排队消息不打扰**：加入队列（queued）或插入当前轮（steering）的消息**不会**隐藏当前进度；只有排队消息真正被消费、开始新一轮执行时才隐藏。
- 状态保存在 `sessionStorage`，刷新页面不丢失。

### 2. 极简细线视觉（输入框横条 + 右侧栏面板）
- **4px 细线进度条**：去边框与悬停黑框，2px 分段间隙；**已完成**为深墨绿 `#0f7a42`（沉稳有分量），**进行中**为更浅更亮的嫩绿 `#4ade80` 并带柔和流光扫过——同色系、一深一浅，明度对比约 3:1。
- **原生 SVG 进度圆环**：任务行右侧隐藏百分比文字，替换为标准正圆 SVG 圆环：
  - 进行中：**彗星尾流渐变旋转动画**（尾端透明渐隐至头部高亮，亮嫩绿）。
  - 已完成：静态深绿满圈；阻塞：琥珀色；暂停：琥珀灰。
- **左侧呼吸绿点**：进行中任务的指示圆点带 1.8s 柔和呼吸与光晕扩散效果。
- **紧凑总览卡片**：隐藏「进度」文字、将大号百分比移到左上角原位；「暂停/继续」按钮与「进行中/已完成」状态胶囊统一为 20px 等高圆角胶囊；完成标签采用低饱和灰绿配色。
- **紧凑任务树**：行高 42px、1px 浅色层级连接线、10px 圆角状态小标签。

> 只改界面样式与横条显隐，不修改、不删除任何 Timeline 任务数据。

## 安装

### 方式一：通过 DSH 插件管理界面（推荐）

1. 下载仓库打包文件或克隆仓库：
   ```bash
   git clone https://github.com/chasezhang1999/dsh-hide-timeline-dock.git
   ```
2. 在 DSH 的 **设置 → 插件 → 添加插件** 中，选择本地目录 `dsh-hide-timeline-dock`（或打包后的 `.tgz`）。
3. 安装后在 **插件** 页面确认 `hide-timeline-dock` 已启用；若界面未立即变化，按 `Cmd/Ctrl + R` 重载界面一次。

### 方式二：命令行安装

```bash
dsh plugin --profile desktop add github:chasezhang1999/dsh-hide-timeline-dock
```

## 卸载与恢复

在 DSH **设置 → 插件** 中找到「Timeline 极简风格与按需隐藏」（包名 `@local/dsh-hide-timeline-dock`），停用或卸载即可完全恢复官方默认外观与横条行为。

## 兼容性

- 已在 DeepSeek Harness 桌面版 `0.4.0-rc.1` 验证（Web 前端同样适用，因为插件作用于 Web Client 模块）。
- 依赖 Timeline 插件（`@deepseek-ai/dsh-timeline`）提供的任务投影与 DOM 类名；若官方后续调整 Timeline DOM 结构，可能需要同步微调 CSS 选择器。

## 开发与预览

本插件零构建步骤，直接修改 `client.js` 即可：

```bash
node --check client.js
# 重新生成 README 中的预览 GIF（需要本机安装 Google Chrome 与 ffmpeg）
node scripts/render-preview.mjs
```

## 许可证

[MIT](./LICENSE)
