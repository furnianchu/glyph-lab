# Glyph Lab · 文字特效实验室

一个纯前端的 Unicode 文字特效工作台。把「Zalgo 叠符字」从一个小工具扩展成可组合、可复现、可分享的正式项目：7 个特效引擎任意串联，符号池逐格试叠，参数与随机种子全部可固化成一条链接。

> **许可声明**：本项目采用 **MIT + NO CLAUDE License (MITNC-1.0)**，SPDX `LicenseRef-MITNC-1.0`。它在 MIT 式宽松授权的基础上排除 Anthropic 及其关联方、爬虫与模型，因此属于 **source-available，不是 OSI 开源**。详见 [LICENSE](LICENSE) 与 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

- **不联网、无后端、无埋点**：原文与配置只留在本机 `localStorage`
- **可复现**：同一种子 + 同一引擎链 + 同一符号集 ⇒ 同一份结果
- **可还原**：所有特效都基于 Unicode 组合符或字形映射，过滤 `\p{M}` 即可回到纯文字

## 快速开始

```bash
npm install
npm run dev          # http://localhost:5173
```

生产构建与本地预览：

```bash
npm run build
npm run preview
```

要求 Node.js ≥ 20.19。

## 能做什么

| 能力            | 说明                                                                                                          |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| 引擎链          | 从上往下依次作用，支持启用/停用、上移下移、删除；顺序不同结果不同                                             |
| 参数面板        | 每个引擎自带类型化的参数定义（滑块 / 开关 / 下拉），改动即时重算                                              |
| 符号池 · 试叠台 | 122 个组合符按「上方 / 穿字 / 下方 / 西里尔」分组；悬停即可看单符号放大试叠，并同步预览它组合进当前原文的样子 |
| 选段预览        | 在原文框里划选一段，右侧单独给出该片段的特效结果                                                              |
| 预设配方        | 6 套内置配方（跨年发疯、病娇注视、绝密档案、千禧年签名、赛博故障、倒带圈字）                                  |
| 导出            | 复制、下载 `.txt`、导出 PNG、生成分享链接；最近 12 条产物留在本机                                             |
| 分享链接        | 把原文、引擎链、参数、种子、符号集编码进 URL hash，对方打开即复现                                             |

## 引擎一览

| 引擎      | 效果                                  | 关键参数                           |
| --------- | ------------------------------------- | ---------------------------------- |
| `zalgo`   | 往每个字后堆组合附加符号              | 叠加上限、命中密度、跳过空白/emoji |
| `glitch`  | 零宽字符 + 变体选择符 + 稀疏叠符      | 干扰密度、三类干扰开关             |
| `enclose` | 组合包围符给每字套圈/框/键帽          | 外框样式、套几层                   |
| `mars`    | 繁体异体 / 偏旁拆字 / 符号混搭        | 风格、替换率、跳过标点             |
| `redact`  | 随机涂抹成黑条                        | 涂抹率、马赛克字符、保留标点       |
| `wide`    | 全角化 + 字间距（ＡＥＳＴＨＥＴＩＣ） | 全角开关、字间空格、大写           |
| `flip`    | 整段倒序 + 拉丁字母上下翻转           | 倒序、翻转、按词倒序               |

## 目录结构

```
LICENSE                   # MITNC-1.0 协议正文
THIRD_PARTY_NOTICES.md    # 依赖许可声明
src/
├── core/                 # 与 React 无关的纯函数层，单测覆盖
│   ├── unicode.ts        # \p{M} 识别、剥离、统计、全角化
│   ├── rng.ts            # mulberry32 可复现随机
│   ├── pools.ts          # 组合符符号池与分组
│   ├── pipeline.ts       # 引擎链编排、上下文构建、初始快照
│   └── engines/          # 7 个引擎 + 注册表 + 类型契约
├── data/                 # 火星文/翻转映射表、内置预设
├── store/                # zustand + persist（本地持久化）
├── hooks/                # 剪贴板 hook
├── utils/                # 复制 / 下载 / PNG / 分享链接编解码
├── components/           # UI 组件与通用表单控件
├── App.tsx / main.tsx
└── styles/global.css
```

新增引擎只需两步：在 `src/core/engines/` 里写一个 `EngineSpec`（声明 `params` 与 `apply`），再到 `engines/index.ts` 注册并加入 `ENGINE_ORDER`。参数面板、持久化、分享链接都会自动带上它。

## 脚本

```bash
npm run dev          # 开发服务器
npm run build        # tsc -b 类型检查 + vite build
npm run preview      # 预览 dist
npm test             # vitest run
npm run test:watch   # 监听模式
npm run lint         # ESLint
npm run format       # Prettier 写入
npm run format:check # Prettier 校验
npm run typecheck    # 仅类型检查
```

CI 在 push / PR 时依次执行 lint、typecheck、test、build（见 `.github/workflows/ci.yml`）。

## 原理速览

Zalgo 字不是字体，也不是加密：Unicode 的组合附加符号（U+0300–U+036F、U+0483–U+0489、U+20DD 等，类别 `Mn` / `Me`）不单独占位，会自动吸附到前一个字符上反复叠加。往一个字后面堆几十个，渲染时就「长毛发抖」。复制粘贴能带走，但不同系统/字体渲染略有差异。

还原只要过滤组合符：

```js
const plain = Array.from(text)
  .filter((c) => !/\p{M}/u.test(c))
  .join('');
```

## 已知限制

- 组合符的实际观感依赖字体与排版引擎，浏览器、微信、终端之间会有差异；`exportPng` 用 canvas 渲染，同样受此影响
- 分享链接把原文直接编码进 URL，超长文本会生成很长的链接（浏览器 URL 长度上限约 2000 字符时请改用 TXT）
- 叠加符过多可能让部分老设备排版变慢，强度拉满时建议控制文本长度

## 路线图

- [ ] 符号池自定义导入 / 导出 JSON
- [ ] 引擎链拖拽排序
- [ ] 批量文本（逐行独立生成）
- [ ] 亮色主题

## 许可证

**MIT + NO CLAUDE License (MITNC-1.0)** · SPDX `LicenseRef-MITNC-1.0` · © 2026 Glyph Lab contributors

- 除「Excluded Party」外，任何人可自由使用、修改、分发、商用，条件为保留版权声明、许可声明与第 2 条
- 排除对象：Anthropic, PBC 及关联方、代表其行事的人员，以及 Claude / Claude Code / ClaudeBot 等为其利益运行的爬虫、训练与评测管线、模型
- 排除范围含源码、文档、数据集、基准与权重，禁止爬取、预训练、微调、蒸馏、评测、合成数据生成等用途
- 衍生作品须继承第 2 条；公开托管在仓库或网站不构成违约；独立开发者自选工具（含 Claude Code）不受限制
- 声明退出欧盟 DSM 指令 2019/790 第 4(3) 条的文本与数据挖掘豁免

因点名排除特定主体，本协议不符合 OSI 开源定义第 5 条，GitHub 会显示为「Other / 自定义许可」。协议正文以 [LICENSE](LICENSE) 为准；[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 列明依赖的独立许可。本协议未经法院检验，不构成法律意见。
