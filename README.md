# YYC3-Fitfuel-Prototype — YYC3-Fitfuel-Prototype

![YYC³ Family Banner](public/yyc3-family.png)

> **_YYC³_**（YanYuCloudCube™ · 注册商标）
> _言启象限 | 语枢未来_
> **_Words Initiate Quadrants, Language Serves as Core for Future_**
> _万象归元于云枢 | 深栈智启新纪元_
> **_All things converge in cloud pivot; Deep stacks ignite a new era of intelligence_**

**中文** | [English](#english)

[![CI](https://github.com/YYC-Cube/YYC3-Fitfuel-Prototype/actions/workflows/ci.yml/badge.svg)](https://github.com/YYC-Cube/YYC3-Fitfuel-Prototype/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-green.svg)](package.json)
[![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vitest](https://img.shields.io/badge/tested%20with-Vitest-6e9f18?logo=vitest&logoColor=white)](https://vitest.dev)
[![Contributing](https://img.shields.io/badge/contributions-welcome-orange)](CONTRIBUTING.md)
[![Code of Conduct](https://img.shields.io/badge/code_of_conduct-required-red)](CODE_OF_CONDUCT.md)
[![Security Policy](https://img.shields.io/badge/security-policy-blueviolet)](SECURITY.md)
[![Coverage](https://img.shields.io/badge/coverage-72%25-green)](./vitest.config.ts) <!-- yyc3:coverage-badge -->

Fitfuel 健身训练应用高保真原型：覆盖训练主页、训练预览与动作播放、间歇/休息、进度与计划、个人主页与人工升级等完整用户旅程。Developed by **YYC³ Team** · YYC³ (YanYuCloudCube™).

## Features

- **多场景训练主页**：`home-standard` / `home-gap` / `home-rest` 三种首页状态，适配标准训练、碎片时间与休息日
- **训练执行闭环**：训练预览 → 动作播放（exercise-player）→ 中场确认（mid-session）→ 训练完成（workout-complete）完整流程
- **时间检查与打断处理**：`time-check` 屏支持 short/medium/long 三档时长选择；check-in 记录疼痛、疲劳、时间不足、停止等原因
- **进度与计划**：`progress` / `plan` / `profile` / `notifications` 屏构成个人训练管理面板
- **人工升级（human-escalation）**：当用户状态不佳时提供人工介入路径
- **深色/浅色双主题**：基于 Design Tokens（青色系 `#14C8FF` 等）的 ThemeContext 全局切换

## Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## Architecture

```mermaid
flowchart LR
    A["main.tsx"] --> B["App.tsx<br/>屏幕路由 + ThemeContext"]
    B --> C["设计令牌<br/>DARK / LIGHT TOKENS"]
    B --> D["13 个功能屏<br/>home / workout / progress / plan / profile"]
```

| 模块 | 职责 |
| --- | --- |
| `src/main.tsx` | React 应用入口，挂载至 `#root` |
| `src/App.tsx` | 单文件原型核心：Screen 状态机、ThemeContext、设计令牌 |
| `src/index.css` | Tailwind CSS 4 全局样式 |
| `tests/smoke.test.ts` | 基线冒烟测试：入口挂载点与包名校验 |

## Security / Privacy

- 纯前端静态原型：无后端、无账号体系、无网络上传，所有交互状态仅存在于浏览器内存
- 不采集任何个人数据；训练记录、偏好均保存在本地组件状态中
- 见 [SECURITY.md](SECURITY.md) 了解安全政策

## Documentation

<!-- yyc3:dev-docs -->
> 📘 开发者文档：[目录索引](./docs/yyc3-fitfuel-prototype/README.md) · [架构说明](./docs/yyc3-fitfuel-prototype/yyc3-fitfuel-prototype-架构说明.md) · [快速开始与构建测试](./docs/yyc3-fitfuel-prototype/yyc3-fitfuel-prototype-快速开始-构建测试.md) · [发布运维与 FAQ](./docs/yyc3-fitfuel-prototype/yyc3-fitfuel-prototype-发布运维-FAQ.md) · [文档总索引](./docs/README.md)


| Document | Description |
| --- | --- |
| [English](#english) | English README |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community code of conduct |
| [SECURITY.md](SECURITY.md) | Security policy |

## License

MIT — see [LICENSE](LICENSE).

---

## 中文

# YYC3-Fitfuel-Prototype

Fitfuel 健身训练应用高保真原型（YYC³ Family 成员）：以 React 19 + Vite 8 + Tailwind CSS 4 构建的单页交互原型，完整呈现健身训练 App 的核心用户旅程。

## 🌍 设计语言 · Design Language

**双语全局全维度覆盖 / Bilingual global coverage in all dimensions**

- 当前语种 / Current language：**中文 / Chinese**（默认显示 / default display）
- 副语种 / Secondary language：English
- 可安装 YYC³ 自研语言包 / Installable YYC³ self-developed i18n package：

```bash
npm i @yyc3/i18n-core
```

> @yyc3/i18n-core 是 YYC³（YanYuCloudCube）智能应用链中的国际化基础设施层，为整个生态提供多语言、AI翻译、MCP协议集成能力。它不仅是一个独立的 i18n 框架，更是 YYC³ 生态「五高五标五化五维」核心理念在国际化领域的具体落地。
>
> @yyc3/i18n-core is the i18n infrastructure layer of the YYC³ (YanYuCloudCube) intelligent application chain, providing multilingual support, AI translation and MCP protocol integration. It is not only an independent i18n framework, but also a concrete implementation of the YYC³ "Five-High, Five-Standard, Five-Transformation, Five-Dimension" core philosophy in the internationalization domain.

## 特性

- **多场景训练主页**：标准训练日（home-standard）、碎片时间（home-gap）、休息日（home-rest）三种首页状态
- **训练执行闭环**：训练预览（workout-preview）→ 动作播放（exercise-player）→ 中场确认（mid-session）→ 训练完成（workout-complete）
- **时间检查与签到**：`time-check` 屏支持 short / medium / long 三档训练时长；check-in 支持疼痛、疲劳、时间不足、停止等原因记录，并提供情绪选项（great/good/okay/rough）
- **个人训练管理**：进度（progress）、计划（plan）、个人主页（profile）、通知（notifications）四个面板屏
- **人工升级**：用户状态不佳时进入 `human-escalation` 人工介入屏
- **双主题**：ThemeContext 驱动的深色/浅色切换，全部颜色收敛于 DARK_TOKENS / LIGHT_TOKENS 设计令牌（青色主色）

## 快速开始

```bash
pnpm install        # 安装依赖
pnpm run dev        # 本地开发服务器
pnpm exec tsc --noEmit  # 类型检查
pnpm run test       # Vitest 冒烟测试
pnpm run build      # 生产构建
```

## 架构

| 模块 | 职责 |
| --- | --- |
| `src/main.tsx` | React 应用入口，挂载至 index.html 的 `#root` |
| `src/App.tsx` | 原型核心：Screen 状态机（13 个屏）、ThemeContext、设计令牌 |
| `src/index.css` | Tailwind CSS 4 全局样式 |
| `tests/smoke.test.ts` | 基线冒烟测试 |

## 安全与隐私

- 纯前端静态原型，无后端服务与账号体系
- 所有交互数据仅存在于浏览器内存，不上传、不追踪
- 安全问题请遵循 [SECURITY.md](SECURITY.md) 私下报告，勿公开提 issue

## 许可证

MIT — 详见 [LICENSE](LICENSE)。

---

<a id="english"></a>

## English

# YYC3-Fitfuel-Prototype

Fitfuel high-fidelity fitness-training app prototype (YYC³ Family member): a single-page interactive prototype built with React 19 + Vite 8 + Tailwind CSS 4, covering the full user journey of a workout app.

## Features

- **Multi-scenario home screens**: standard day (home-standard), fragmented time (home-gap), rest day (home-rest)
- **Workout execution loop**: workout-preview → exercise-player → mid-session → workout-complete
- **Time check & check-in**: `time-check` screen with short / medium / long duration options; check-in records pain, tiredness, lack of time, or stop reasons, plus mood options
- **Personal training management**: progress, plan, profile and notifications panels
- **Human escalation**: routes the user to a human-support screen when their state is poor
- **Dual theme**: ThemeContext-driven dark/light switch with all colors centralized in DARK_TOKENS / LIGHT_TOKENS (cyan accent)

## Quick Start

```bash
pnpm install
pnpm run dev
pnpm exec tsc --noEmit
pnpm run test
pnpm run build
```

## Architecture

| Module | Responsibility |
| --- | --- |
| `src/main.tsx` | React entry, mounts to `#root` in index.html |
| `src/App.tsx` | Prototype core: Screen state machine (13 screens), ThemeContext, design tokens |
| `src/index.css` | Tailwind CSS 4 global styles |
| `tests/smoke.test.ts` | Baseline smoke test |

## Security / Privacy

- Static front-end prototype: no backend, no accounts, no network uploads
- All interaction data lives in browser memory only
- Follow [SECURITY.md](SECURITY.md) to report issues privately

## License

MIT — see [LICENSE](LICENSE).

---

<p align="center">
  <b>YYC³</b>（YanYuCloudCube™ · 注册商标）<br>
  言启象限 | 语枢未来<br>
  <i>Words Initiate Quadrants, Language Serves as Core for Future</i><br>
  万象归元于云枢 | 深栈智启新纪元<br>
  <i>All things converge in cloud pivot; Deep stacks ignite a new era of intelligence</i><br>
  <sub>© 2026 YanYuCloudCube™（YYC³）· <a href="mailto:admin@0379.email">admin@0379.email</a></sub>
</p>
