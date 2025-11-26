# @jam/cocos-protobuf

[English](#english) | [中文](#中文)

---

<a name="中文"></a>

## 中文文档

> 现代化的 HTML5 游戏引擎 Protobuf 代码生成工具

[![npm version](https://img.shields.io/npm/v/@jam/cocos-protobuf.svg)](https://www.npmjs.com/package/@jam/cocos-protobuf)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

一个完全现代化的 protobuf 代码生成工具，专为 HTML5 游戏引擎打造。完整支持 **proto2** 和 **proto3**，针对 **Cocos Creator**、**Egret**、**PIXI.js**、**Laya** 等引擎进行了特别优化。

> **项目起源**: 本项目基于白鹭引擎（Egret Engine）的 [@egret/protobuf](https://github.com/egret-labs/egret-protobuf) 工具进行完全重写和现代化升级。原项目使用 protobufjs 6.8.4（2018年），本项目升级到 7.5.4（2025年），解决了原项目的所有已知问题，并添加了许多新特性。

### ✨ 特性

#### 🚀 现代化 & 快速
- 基于 **protobufjs 7.5.4**（最新版本）
- 完整的 **TypeScript** 支持，准确的 `.d.ts` 生成
- 现代化的 ES2020+ 代码库
- 性能优化

#### 🎮 游戏引擎就绪
- **Cocos Creator** - 原生支持
- **Egret 引擎** - 完全兼容
- **PIXI.js、Laya、Phaser** - 开箱即用
- **通用模式** - 适用于任何 HTML5 引擎

#### 🔧 开发者友好
- **自动修复缺失的 package 声明** - 无需手动编辑！
- **Proto2 & Proto3 支持** - 自动检测
- 精美的 CLI（带颜色和进度提示）
- Watch 监听模式自动重新生成
- 详细的错误消息

#### 📦 生产就绪
- 生成完整版和压缩版 JavaScript
- 全局模式的正确 TypeScript 定义
- 无 `eval` 或 `new Function` - 兼容微信小游戏
- 全面的错误处理

### 🔄 从 `@egret/protobuf` 迁移

本项目完全现代化了原始的 `@egret/protobuf`（使用 2018 年的 protobufjs 6.8.4）：

✅ **已解决的问题：**
- ✓ Proto 文件不再强制要求 `package` 声明（提供自动修复）
- ✓ `.d.ts` 文件在全局模式下生成正确
- ✓ 所有依赖更新到最新版本
- ✓ 现代化 CLI，更好的用户体验
- ✓ 完整的 proto2/proto3 语法支持

### 📦 安装

#### 全局安装（推荐）

```bash
npm install -g @jam/cocos-protobuf
```

#### 本地安装

```bash
npm install --save-dev @jam/cocos-protobuf
```

### 🚀 快速开始

#### 1. 初始化项目

```bash
cd your-game-project
pb-cocos init
```

这将创建：
- `pbconfig.json` - 配置文件
- `protofile/` - 放置 `.proto` 文件的目录
- `bundles/` - 输出目录

#### 2. 添加 Proto 文件

在 `protofile/` 目录中放置你的 `.proto` 文件：

```protobuf
// protofile/player.proto
syntax = "proto3";

package game;

message Player {
  int32 id = 1;
  string name = 2;
  int32 level = 3;
}
```

#### 3. 生成代码

```bash
pb-cocos generate
```

这将生成：
- `bundles/protobuf-bundles.js` - 完整版 JavaScript
- `bundles/protobuf-bundles.min.js` - 压缩版 JavaScript
- `bundles/protobuf-bundles.d.ts` - TypeScript 类型定义

#### 4. 在游戏中使用

```typescript
// 加载 protobuf 库（启动时加载一次）
// <script src="protobuf-library.js"></script>

// 加载生成的代码
// <script src="bundles/protobuf-bundles.js"></script>

// 使用！
const player = game.Player.create({
  id: 1,
  name: "Alice",
  level: 10
});

// 编码
const buffer = game.Player.encode(player).finish();

// 解码
const decoded = game.Player.decode(buffer);
console.log(decoded.name); // "Alice"
```

### 📖 CLI 命令

#### `pb-cocos init`

在当前目录初始化 protobuf 配置。

```bash
pb-cocos init
pb-cocos init --dir ./my-project
```

#### `pb-cocos generate`

从 proto 文件生成 JavaScript 和 TypeScript。

```bash
pb-cocos generate
pb-cocos generate --dir ./my-project
pb-cocos generate --verbose  # 显示详细日志
```

#### `pb-cocos watch`

监听 proto 文件变化并自动重新生成。

```bash
pb-cocos watch
pb-cocos watch --verbose
```

#### `pb-cocos info`

显示当前配置。

```bash
pb-cocos info
```

### ⚙️ 配置

#### `pbconfig.json`

```json
{
  "options": {
    "noCreate": false,
    "noVerify": false,
    "noConvert": true,
    "noDelimited": false,
    "keepCase": true,
    "forceLong": false,
    "forceMessage": false
  },
  "sourceRoot": "protofile",
  "outputFile": "bundles/protobuf-bundles.js",
  "engine": "generic",
  "autoFixPackage": true,
  "defaultPackage": "game.proto"
}
```

#### 配置选项

| 选项 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `options.keepCase` | boolean | `true` | 保持字段大小写（不转换为驼峰） |
| `options.noConvert` | boolean | `true` | 禁用 `convert()` 方法生成 |
| `sourceRoot` | string | `"protofile"` | 包含 `.proto` 文件的目录 |
| `outputFile` | string | `"bundles/protobuf-bundles.js"` | 输出 JavaScript 文件路径 |
| `engine` | string | `"generic"` | 引擎类型：`cocos`、`egret` 或 `generic` |
| `autoFixPackage` | boolean | `true` | 自动修复没有 package 的 proto 文件 |
| `defaultPackage` | string | `"game.proto"` | 没有 package 时使用的默认包名 |

### 🎯 引擎专用指南

#### Cocos Creator

```bash
pb-cocos init
# 编辑 pbconfig.json: 设置 "engine": "cocos"
pb-cocos generate
```

在游戏中导入：
```typescript
import { game } from './bundles/protobuf-bundles';
```

#### Egret 引擎

```bash
pb-cocos init
# 编辑 pbconfig.json: 设置 "engine": "egret"
pb-cocos generate
```

工具将自动：
- 复制 protobuf 库到 `protobuf/library/`
- 更新 `egretProperties.json`
- 更新 `tsconfig.json`

### 🐛 问题排查

#### Proto 文件没有 `package` 声明

**旧行为（报错）：**
```
错误: proto 文件必须有 package 声明
```

**新行为（自动修复）：**
```
⚠ 自动修复 player.proto: 添加 package 声明
✓ 生成成功完成！
```

禁用自动修复：
```json
{
  "autoFixPackage": false
}
```

### 📚 Proto2 vs Proto3

本工具自动检测并支持两者：

#### Proto2 示例
```protobuf
// 隐式 proto2（无 syntax 声明）
package game;

message Player {
  required int32 id = 1;
  optional string name = 2;
}
```

#### Proto3 示例
```protobuf
syntax = "proto3";

package game;

message Player {
  int32 id = 1;
  string name = 2;
}
```

两者都能无缝工作！

### 🤝 贡献

欢迎贡献！请随时提交 Pull Request。

### 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

### 🙏 致谢

- 基于 [protobufjs](https://github.com/protobufjs/protobuf.js) 构建
- 基于白鹭引擎的 [@egret/protobuf](https://github.com/egret-labs/egret-protobuf) 重写和现代化
- 感谢白鹭引擎团队的原始工作
- 为 2025 及未来现代化

---

<a name="english"></a>

## English Documentation

> Modern protobuf code generator for HTML5 game engines

[![npm version](https://img.shields.io/npm/v/@jam/cocos-protobuf.svg)](https://www.npmjs.com/package/@jam/cocos-protobuf)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A completely modernized protobuf code generator built for HTML5 game engines. Supports **proto2** and **proto3**, with specialized support for **Cocos Creator**, **Egret**, **PIXI.js**, **Laya**, and other engines.

> **Project Origin**: This project is a complete rewrite and modernization of the Egret Engine's [@egret/protobuf](https://github.com/egret-labs/egret-protobuf) tool. The original project used protobufjs 6.8.4 (from 2018), while this project upgrades to 7.5.4 (2025), solving all known issues from the original and adding many new features.

### ✨ Features

#### 🚀 Modern & Fast
- Built with **protobufjs 7.5.4** (latest version)
- Full **TypeScript** support with accurate `.d.ts` generation
- Modern ES2020+ codebase
- Optimized for performance

#### 🎮 Game Engine Ready
- **Cocos Creator** - Native support
- **Egret Engine** - Full compatibility
- **PIXI.js, Laya, Phaser** - Works out of the box
- **Generic mode** - For any HTML5 engine

#### 🔧 Developer Friendly
- **Auto-fix missing package declarations** - No more manual editing!
- **Proto2 & Proto3 support** - Automatically detected
- Beautiful CLI with colors and progress
- Watch mode for auto-regeneration
- Detailed error messages

#### 📦 Production Ready
- Generates both full and minified JavaScript
- Proper TypeScript definitions for global mode
- No `eval` or `new Function` - WeChat mini-game compatible
- Comprehensive error handling

### 🔄 Migration from `@egret/protobuf`

This project completely modernizes the original `@egret/protobuf` (which used protobufjs 6.8.4 from 2018):

✅ **Solved Issues:**
- ✓ Proto files no longer require `package` declarations (auto-fix available)
- ✓ `.d.ts` files now generate correctly for global mode
- ✓ All dependencies updated to latest versions
- ✓ Modern CLI with better UX
- ✓ Full proto2/proto3 syntax support

### 📦 Installation

#### Global Installation (Recommended)

```bash
npm install -g @jam/cocos-protobuf
```

#### Local Installation

```bash
npm install --save-dev @jam/cocos-protobuf
```

### 🚀 Quick Start

#### 1. Initialize Project

```bash
cd your-game-project
pb-cocos init
```

This creates:
- `pbconfig.json` - Configuration file
- `protofile/` - Directory for your `.proto` files
- `bundles/` - Output directory

#### 2. Add Proto Files

Put your `.proto` files in the `protofile/` directory:

```protobuf
// protofile/player.proto
syntax = "proto3";

package game;

message Player {
  int32 id = 1;
  string name = 2;
  int32 level = 3;
}
```

#### 3. Generate Code

```bash
pb-cocos generate
```

This generates:
- `bundles/protobuf-bundles.js` - Full JavaScript
- `bundles/protobuf-bundles.min.js` - Minified JavaScript
- `bundles/protobuf-bundles.d.ts` - TypeScript definitions

#### 4. Use in Your Game

```typescript
// Load the protobuf library (do this once at startup)
// <script src="protobuf-library.js"></script>

// Load your generated code
// <script src="bundles/protobuf-bundles.js"></script>

// Use it!
const player = game.Player.create({
  id: 1,
  name: "Alice",
  level: 10
});

// Encode
const buffer = game.Player.encode(player).finish();

// Decode
const decoded = game.Player.decode(buffer);
console.log(decoded.name); // "Alice"
```

### 📖 CLI Commands

#### `pb-cocos init`

Initialize protobuf configuration in current directory.

```bash
pb-cocos init
pb-cocos init --dir ./my-project
```

#### `pb-cocos generate`

Generate JavaScript and TypeScript from proto files.

```bash
pb-cocos generate
pb-cocos generate --dir ./my-project
pb-cocos generate --verbose  # Show detailed logs
```

#### `pb-cocos watch`

Watch proto files and regenerate on changes.

```bash
pb-cocos watch
pb-cocos watch --verbose
```

#### `pb-cocos info`

Show current configuration.

```bash
pb-cocos info
```

### ⚙️ Configuration

#### `pbconfig.json`

```json
{
  "options": {
    "noCreate": false,
    "noVerify": false,
    "noConvert": true,
    "noDelimited": false,
    "keepCase": true,
    "forceLong": false,
    "forceMessage": false
  },
  "sourceRoot": "protofile",
  "outputFile": "bundles/protobuf-bundles.js",
  "engine": "generic",
  "autoFixPackage": true,
  "defaultPackage": "game.proto"
}
```

#### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `options.keepCase` | boolean | `true` | Keep field casing (don't convert to camelCase) |
| `options.noConvert` | boolean | `true` | Disable `convert()` method generation |
| `sourceRoot` | string | `"protofile"` | Directory containing `.proto` files |
| `outputFile` | string | `"bundles/protobuf-bundles.js"` | Output JavaScript file path |
| `engine` | string | `"generic"` | Engine type: `cocos`, `egret`, or `generic` |
| `autoFixPackage` | boolean | `true` | Auto-fix proto files without package |
| `defaultPackage` | string | `"game.proto"` | Default package for files without one |

### 🎯 Engine-Specific Guides

#### Cocos Creator

```bash
pb-cocos init
# Edit pbconfig.json: set "engine": "cocos"
pb-cocos generate
```

Import in your game:
```typescript
import { game } from './bundles/protobuf-bundles';
```

#### Egret Engine

```bash
pb-cocos init
# Edit pbconfig.json: set "engine": "egret"
pb-cocos generate
```

The tool will automatically:
- Copy protobuf library to `protobuf/library/`
- Update `egretProperties.json`
- Update `tsconfig.json`

### 🐛 Troubleshooting

#### Proto files without `package` declaration

**Old behavior (error):**
```
Error: proto files must have package declarations
```

**New behavior (auto-fix):**
```
⚠ Auto-fixing player.proto: adding package declaration
✓ Generation completed successfully!
```

To disable auto-fix:
```json
{
  "autoFixPackage": false
}
```

### 📚 Proto2 vs Proto3

This tool automatically detects and supports both:

#### Proto2 Example
```protobuf
// Implicit proto2 (no syntax declaration)
package game;

message Player {
  required int32 id = 1;
  optional string name = 2;
}
```

#### Proto3 Example
```protobuf
syntax = "proto3";

package game;

message Player {
  int32 id = 1;
  string name = 2;
}
```

Both work seamlessly!

### 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### 📄 License

MIT License - see [LICENSE](LICENSE) file for details

### 🙏 Credits

- Built on top of [protobufjs](https://github.com/protobufjs/protobuf.js)
- Rewritten and modernized from Egret Engine's [@egret/protobuf](https://github.com/egret-labs/egret-protobuf)
- Thanks to the Egret Engine team for the original work
- Modernized for 2025 and beyond

---

**Made with ❤️ by Jam for game developers**
