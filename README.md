<p align="right">
  <a href="#中文">🇨🇳 中文</a> | <a href="#english">🇬🇧 English</a>
</p>

---

<a id="english"></a>

# Claude Prompt Optimize

A Claude Code CLI plugin that automatically restructures your raw prompts into precise, machine-readable versions — reducing ambiguity and improving AI comprehension.

## Demo

```
 User: /cpo write a React Hook for form validation with TypeScript

  ──────────────────────────────────────────────────
    ✨ Claude Prompt Optimize
    Strategy: Code Optimization
  ──────────────────────────────────────────────────

    Raw prompt:
    write a React Hook for form validation with TypeScript

    Token: 16

    ↓ Optimized

    Task: Create a React Hook for form validation
    Constraints:
    - Use TypeScript
    - Support required field check
    - Support email format validation
    Output: Complete runnable TypeScript code with type definitions

    Token: 58 (+42)

  ──────────────────────────────────────────────────
    Type ✓ to use the optimized version / ✗ to keep original
  ──────────────────────────────────────────────────
```

## Quick Start

### 1. Global Install (recommended)

Run this once to install `/cpo` system-wide:

```bash
node scripts/install.js
```

Restart Claude Code CLI, then `/cpo` works from any directory.

To uninstall later:
```bash
node scripts/uninstall.js
```

### 2. Or use locally

Start Claude Code in the project directory and type:

```
/cpo write a React Hook for form validation with TypeScript
```

The tool automatically calls the LLM to optimize your prompt and outputs a structured version.

### 3. Strategy Selection

```
/cpo --code      <prompt>   (Code optimization, default)
/cpo --doc       <prompt>   (Documentation generation)
/cpo --analysis  <prompt>   (Analysis & design)
/cpo --debug     <prompt>   (Debugging)
```

### 4. Interactive Confirmation

After optimization, type `✓` to use the optimized version, or `✗` to keep the original.

## Strategies

| Strategy | Scenario | Output Structure |
|----------|----------|-----------------|
| Code (`--code`) | Coding, refactoring, debugging | Task + Constraints + Output Format |
| Doc (`--doc`) | README, comments, API docs | Goal + Requirements + Examples |
| Analysis (`--analysis`) | Architecture review, evaluation | Objective + Dimensions + Comparison |
| Debug (`--debug`) | Bug reproduction, troubleshooting | Problem + Expected/Actual + Diagnosis |

## API Configuration

Create `cpo.config.json` in the project root (or edit the example template `cpo.config.example.json`). The local `cpo.config.json` is gitignored so you won't accidentally commit credentials.

### Auto Mode (default)

Reads API credentials from Claude Code's configuration automatically. No manual setup required.

```json
{ "mode": "auto" }
```

Supports:
- **Anthropic** — direct API
- **OpenAI** — auto-detected and switched
- **DeepSeek / other proxies** — auto-adapted (Anthropic-compatible mode)

### Custom Mode

Manually specify API settings:

```json
{
  "mode": "custom",
  "custom": {
    "provider": "deepseek",
    "apiKey": "sk-xxx",
    "baseURL": "https://api.deepseek.com/anthropic",
    "model": "deepseek-v4-flash"
  }
}
```

Supported providers: `anthropic` | `openai` | `deepseek`

## Project Structure

```
├── cpo.config.example.json    # API config template
├── cpo.config.json            # Local config (gitignored, created by user)
├── .claude/
│   ├── commands/cpo.md        # /cpo command registration
│   └── settings.json          # Permission pre-authorization
├── scripts/
│   ├── cpo.js                 # CLI entry + user interaction
│   ├── install.js             # One-time global install
│   ├── uninstall.js           # Remove global install
│   └── optimize.js            # API auto-detection + optimization engine
├── .gitignore
├── package.json
└── README.md
```

## How It Works

```
You type /cpo <raw prompt>
       │
       ▼
  .claude/commands/cpo.md  triggers
  → node scripts/cpo.js <raw prompt>
       │
       ▼
  optimize.js detects API config (auto/custom)
  → calls LLM with strategy-specific system prompt
       │
       ▼
  Returns structured, precise prompt
  → You choose ✓ accept / ✗ reject
```

---

<a id="中文"></a>

# Claude Prompt Optimize

Claude Code CLI 提示词优化工具 — 将原始提示词自动转化为结构化、精准、机器易读的版本，减少歧义，提升 AI 理解效率。

## 演示

```
 用户: /cpo 帮我写一个React Hook来处理表单验证，使用TypeScript

  ──────────────────────────────────────────────────
    ✨ Claude Prompt Optimize
    策略: 代码优化
  ──────────────────────────────────────────────────

    原始提示词:
    帮我写一个React Hook来处理表单验证，使用TypeScript

    Token: 24

    ↓ 优化后

    任务：创建一个 React Hook 用于表单验证
    约束：
    - 使用 TypeScript
    - 支持必填校验
    - 支持邮箱格式校验
    输出：完整的 TypeScript 代码及类型定义

    Token: 58 (+42)

  ──────────────────────────────────────────────────
    输入 ✓ 使用优化版本 / 输入 ✗ 保持原文
  ──────────────────────────────────────────────────
```

## 快速开始

### 1. 全局安装（推荐）

运行一次，`/cpo` 即可在任何目录下使用：

```bash
node scripts/install.js
```

重启 Claude Code CLI 后生效。

如需卸载：
```bash
node scripts/uninstall.js
```

### 2. 或本地使用

在项目目录下启动 Claude Code，输入：

```
/cpo 帮我写一个React Hook来处理表单验证，使用TypeScript
```

工具自动调用模型优化提示词，输出结构化版本。

### 3. 选择优化策略

```
/cpo --code      <提示词>   (代码优化，默认)
/cpo --doc       <提示词>   (文档生成)
/cpo --analysis  <提示词>   (分析设计)
/cpo --debug     <提示词>   (调试排查)
```

### 4. 交互确认

优化完成后，输入 `✓` 使用优化版本，或输入 `✗` 保持原文。

## 策略说明

| 策略 | 适用场景 | 输出结构 |
|------|---------|---------|
| 代码优化 (`--code`) | 写代码、重构、调试 | 任务 + 约束 + 输出格式 |
| 文档生成 (`--doc`) | README/注释/API 文档 | 目标 + 输出要求 + 示例 |
| 分析设计 (`--analysis`) | 架构评审、方案评估 | 目标 + 评估维度 + 量化对比 |
| 调试排查 (`--debug`) | Bug 定位、问题排查 | 问题 + 预期/实际 + 诊断要求 |

## API 配置

在项目根目录创建 `cpo.config.json`（或编辑示例模板 `cpo.config.example.json`）。本地 `cpo.config.json` 已加入 `.gitignore`，避免误提交凭证。

### Auto 模式（默认）

自动读取 Claude Code 的 API 配置，无需任何手动设置：

```json
{ "mode": "auto" }
```

支持自动适配：
- **Anthropic** — 直接使用
- **OpenAI** — 自动识别并切换
- **DeepSeek / 其他代理** — 自动适配（Anthropic 兼容模式）

### Custom 模式

手动指定 API 设置：

```json
{
  "mode": "custom",
  "custom": {
    "provider": "deepseek",
    "apiKey": "sk-xxx",
    "baseURL": "https://api.deepseek.com/anthropic",
    "model": "deepseek-v4-flash"
  }
}
```

支持 provider：`anthropic` | `openai` | `deepseek`

## 项目结构

```
├── cpo.config.example.json    # API 配置模板
├── cpo.config.json            # 本地配置（已 gitignore，用户创建）
├── .claude/
│   ├── commands/cpo.md        # /cpo 命令注册
│   └── settings.json          # 权限预授权
├── scripts/
│   ├── cpo.js                 # 命令入口 + 用户交互
│   ├── install.js             # 一次性全局安装
│   ├── uninstall.js           # 移除全局安装
│   └── optimize.js            # API 自动适配 + 优化引擎
├── .gitignore
├── package.json
└── README.md
```

## 工作原理

```
你输入 /cpo <原始提示词>
       │
       ▼
  .claude/commands/cpo.md 触发
  → node scripts/cpo.js <原始提示词>
       │
       ▼
  optimize.js 检测 API 配置（auto/custom）
  → 调用对应的 LLM，传入策略指令
       │
       ▼
  返回结构化、精准的提示词
  → 你选择 ✓ 使用 / ✗ 跳过
```
