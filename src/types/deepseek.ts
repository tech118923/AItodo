// DeepSeek API类型定义

// API消息类型
export interface DeepSeekMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// API请求类型
export interface DeepSeekRequest {
  model: string;
  messages: DeepSeekMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

// API响应类型
export interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: DeepSeekMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// AI生成的任务子项
export interface AITask {
  text: string;
  priority?: number;
  estimatedTime?: string;
  category?: string;
}

// API错误响应
export interface DeepSeekError {
  error: {
    message: string;
    type: string;
    param: string | null;
    code: string;
  };
}

// 环境变量类型
export interface DeepSeekConfig {
  apiKey: string;
  apiUrl: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

// 任务拆解结果
export interface TaskSplitResult {
  tasks: AITask[];
  rawResponse: string;
  success: boolean;
  error?: string;
}