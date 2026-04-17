# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

一个手绘风格的待办事项应用，具备AI任务拆解能力，使用React 19、TypeScript和Vite构建。该应用集成了DeepSeek AI API，能够自动将复杂的任务描述拆解为可执行的子任务。

## 开发命令

- `npm run dev` - 启动开发服务器 (Vite)
- `npm run build` - 构建生产包 (`tsc -b && vite build`)
- `npm run lint` - 在所有文件上运行ESLint
- `npm run preview` - 预览生产构建
- `tsc --noEmit` - 运行TypeScript类型检查（无构建）

## 架构

### AI集成模式

AI任务拆解功能遵循分层架构：

1. **UI组件** (`src/components/AITaskSplitter.tsx`) - 触发AI拆解的用户界面
2. **自定义Hook** (`src/hooks/useDeepSeek.ts`) - 管理AI状态、缓存和错误处理的React钩子
3. **API服务** (`src/services/deepseekApi.ts`) - 基于Axios的DeepSeek API通信服务
4. **类型定义** (`src/types/deepseek.ts`) - API合约的TypeScript接口

### 关键集成点

- **环境变量**：AI功能需要在`.env.local`中设置`VITE_DEEPSEEK_API_KEY`
- **缓存**：任务描述在本地缓存1小时(TTL)以减少API调用
- **错误处理**：网络问题、API错误和无效响应的全面错误处理
- **提示工程**：`deepseekApi.ts`中的自定义提示引导AI返回结构化的JSON数组

### 状态管理

- 本地组件状态用于UI交互
- LocalStorage用于持久化待办事项和笔记
- React钩子用于管理AI处理状态（加载中、错误、结果）

## 配置

### AI API设置

1. 复制`.env.example`到`.env.local`
2. 从 https://platform.deepseek.com/api_keys 获取API密钥
3. 在`.env.local`中设置`VITE_DEEPSEEK_API_KEY`
4. 可选：配置模型、温度和令牌限制

### 环境变量

- `VITE_DEEPSEEK_API_KEY` - AI功能必需
- `VITE_DEEPSEEK_API_URL` - 默认：https://api.deepseek.com
- `VITE_DEEPSEEK_MODEL` - 默认：deepseek-chat
- `VITE_DEEPSEEK_TEMPERATURE` - 默认：0.7
- `VITE_DEEPSEEK_MAX_TOKENS` - 默认：1000

## 快捷键和用户体验

- **Enter** - 添加任务
- **Ctrl+Enter** - 触发AI任务拆解
- **双击任务文本** - 进入编辑模式
- **Esc** - 取消编辑
- **开发服务器端口** - 默认 http://localhost:5173，可通过环境变量 `VITE_PORT` 配置

## 开发说明

### AI响应解析

`deepseekApi.ts`中的`parseAIResponse`函数处理多种响应格式：
1. 直接解析JSON数组
2. 从markdown/代码块中提取JSON
3. 回退到将原始文本作为单个任务

### 组件集成

`AITaskSplitter`组件通过props与主`App`组件集成：
- 接收当前输入值
- 通过`onTasksGenerated`回调生成的子任务
- 基于输入验证的禁用状态

### 测试注意事项

- AI功能需要有效的API密钥进行端到端测试
- 为单元/集成测试模拟API响应
- 测试错误场景：网络故障、无效密钥、速率限制

## 文件结构

```
src/
├── components/           # React组件
│   └── AITaskSplitter.tsx  # AI任务拆解UI
├── hooks/               # 自定义React钩子
│   └── useDeepSeek.ts   # AI状态和缓存管理
├── services/            # API和服务层
│   └── deepseekApi.ts   # DeepSeek API集成
├── types/               # TypeScript定义
│   └── deepseek.ts      # AI相关接口
├── App.tsx              # 主应用组件
├── App.css              # 手绘风格CSS
└── main.tsx             # 应用入口点
```

## 常见开发任务

处理AI功能时：
1. 始终检查`.env.local`中的API密钥配置
2. 通过暂时禁用网络或使用无效密钥测试错误处理
3. 监控浏览器控制台中的API请求/响应详情
4. 更新`buildTaskSplitPrompt`中的提示工程以适应不同的任务类型

修改样式时：
- 应用使用手绘美学风格的自定义CSS
- 配色方案围绕`#20B2AA`（浅海绿色）展开
- `App.css`中包含移动设备优化的响应式设计

## 重要依赖

- `axios` - API调用的HTTP客户端
- `react-hot-toast` - 用户反馈的通知系统
- 用于类型安全的TypeScript严格配置
