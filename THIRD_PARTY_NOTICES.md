# Third-Party Notices

本项目采用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) 授权，**仅适用于本项目原创代码**。

`npm ci` 安装的依赖各自保留其原始许可，不受本协议影响，也不得剥除其版权与许可声明。生产构建 `dist/` 中打包了下列运行时依赖：

| 包        | 许可 | 版权                                    |
| --------- | ---- | --------------------------------------- |
| react     | MIT  | (c) Meta Platforms, Inc. and affiliates |
| react-dom | MIT  | (c) Meta Platforms, Inc. and affiliates |
| zustand   | MIT  | (c) 2019 Paul Henschel                  |

完整许可文本见各包安装目录下的 `LICENSE`（`node_modules/<包名>/LICENSE`）。开发依赖（Vite、Vitest、ESLint、Prettier、TypeScript 等）不进入生产构建，同样按各自条款使用。

MITNC-1.0 的排除条款不延伸至上述第三方依赖；再分发 `dist/` 时请一并保留本文件。
