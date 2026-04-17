# 手账风格待办事项应用 - 集成AI任务拆解

一个美观的手绘风格待办事项应用，具有AI任务自动拆解功能，使用React + TypeScript + Vite构建。

## 📦 使用说明（Show文件夹）

此文件夹包含完整的应用程序代码，可供其他用户直接使用。按照以下步骤快速开始：

### 1. 安装依赖
```bash
npm install
```

### 2. 配置API密钥（AI功能必需）
1. 从 [DeepSeek平台](https://platform.deepseek.com/api_keys) 获取API密钥
2. 复制 `.env.example` 为 `.env.local`：
   ```bash
   cp .env.example .env.local
   ```
3. 编辑 `.env.local`，填入你的API密钥：
   ```env
   VITE_DEEPSEEK_API_KEY=your_actual_api_key_here
   ```

### 3. 启动开发服务器
```bash
npm run dev
```
应用将在 http://localhost:5173 启动（默认端口）。

### 4. 访问应用
打开浏览器访问控制台显示的URL，通常为 http://localhost:5173

> **注意**：如果没有配置API密钥，AI任务拆解功能将无法使用，但基本的待办事项功能仍可正常使用。

## ✨ 主要功能

- 🎨 手绘风格UI设计，模拟真实手账本
- 📝 基本的待办事项管理（添加、编辑、删除、标记完成）
- 🗒️ 快速笔记区域，自动保存到本地存储
- 🤖 **AI任务拆解**：输入复杂任务，自动拆解为多个子任务
- 🔍 任务筛选（全部、待办、已完成）
- 📊 实时统计显示
- 🔔 美观的通知提示
- ⌨️ 快捷键支持（Enter添加任务，Ctrl+Enter AI拆解）

## 🚀 AI功能

应用集成了DeepSeek AI API，可以将复杂的任务描述自动拆解为多个可执行的子任务：

1. 在任务输入框中输入复杂任务描述（如："开发一个用户登录系统"）
2. 点击"AI拆解"按钮或按Ctrl+Enter
3. AI将任务拆解为3-5个具体子任务（如：["设计登录界面", "实现后端API", "添加表单验证"]）
4. 预览并一键添加所有子任务到待办列表

## ⚙️ 环境配置

### 1. 获取DeepSeek API密钥

1. 访问 [DeepSeek平台](https://platform.deepseek.com/api_keys)
2. 注册/登录账号
3. 创建新的API密钥

### 2. 配置环境变量

复制`.env.example`文件为`.env.local`：

```bash
cp .env.example .env.local
```

编辑`.env.local`文件，填入你的API密钥：

```env
VITE_DEEPSEEK_API_KEY=your_actual_api_key_here
```

其他配置选项（可选）：
- `VITE_DEEPSEEK_MODEL`: AI模型（默认：deepseek-chat）
- `VITE_DEEPSEEK_TEMPERATURE`: 创造力程度（0.0-1.0，默认0.7）
- `VITE_DEEPSEEK_MAX_TOKENS`: 最大响应长度（默认1000）
- `VITE_PORT`: 开发服务器端口（默认：5173）

## 🛠️ 开发

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5173 启动（默认端口，可通过环境变量 `VITE_PORT` 配置）。

要修改端口，在 `.env.local` 中添加：
```env
VITE_PORT=3000  # 或其他端口号
```

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 📁 项目结构

```
src/
├── components/
│   └── AITaskSplitter.tsx    # AI任务拆解组件
├── hooks/
│   └── useDeepSeek.ts        # DeepSeek AI Hook
├── services/
│   └── deepseekApi.ts        # API服务层
├── types/
│   └── deepseek.ts           # TypeScript类型定义
├── App.tsx                   # 主应用组件
├── App.css                   # 样式文件
├── main.tsx                  # 应用入口
└── index.css                 # 全局样式
```

## 🔧 技术栈

- **React 19** - 前端框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Axios** - HTTP客户端
- **React Hot Toast** - 通知系统
- **DeepSeek API** - AI任务拆解

## 🧪 测试AI功能

1. 确保已正确配置API密钥
2. 启动开发服务器
3. 在输入框中输入复杂任务描述（至少3个字符）
4. 点击"AI拆解"按钮或按Ctrl+Enter
5. 查看AI生成的子任务预览
6. 点击"添加全部任务"将子任务添加到待办列表

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT

---

**提示**：首次使用AI功能需要有效的DeepSeek API密钥。如果没有API密钥，AI功能将无法工作，但基本的待办事项功能仍可正常使用。
