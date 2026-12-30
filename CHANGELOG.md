# Changelog

本项目遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/) 与语义化版本。

## [0.1.0] - 2026-12-30

### Added

- 从单文件 Zalgo 生成器重构为 React 19 + TypeScript + Vite 工程
- 7 个文字特效引擎：Zalgo 叠符、赛博故障、圈字套框、火星文、绝密打码、全角蒸汽、倒带翻转
- 类型化的引擎契约与参数面板（range / switch / select），支持引擎链编排与顺序调整
- 122 个组合符符号池，按视觉位置分组；单符号放大试叠 + 组合进原文的实时预览
- mulberry32 可复现随机种子、选段预览、6 套内置预设
- 复制 / TXT / PNG / 分享链接四种导出，最近 12 条产物本地留存
- ESLint + Prettier + Vitest 单测 + GitHub Actions CI + README / CHANGELOG
- 采用 MIT + NO CLAUDE License (MITNC-1.0) 首发授权，附第三方许可声明
