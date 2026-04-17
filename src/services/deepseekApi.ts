import axios, { AxiosError } from 'axios';
import type {
  DeepSeekRequest,
  DeepSeekResponse,
  DeepSeekError,
  AITask,
  TaskSplitResult,
  DeepSeekConfig
} from '../types/deepseek';

// 从环境变量获取配置
const getConfig = (): DeepSeekConfig => ({
  apiKey: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
  apiUrl: import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com',
  model: import.meta.env.VITE_DEEPSEEK_MODEL || 'deepseek-chat',
  temperature: parseFloat(import.meta.env.VITE_DEEPSEEK_TEMPERATURE || '0.7'),
  maxTokens: parseInt(import.meta.env.VITE_DEEPSEEK_MAX_TOKENS || '1000', 10)
});

// 创建API客户端
const createApiClient = () => {
  const config = getConfig();

  if (!config.apiKey) {
    console.warn('DeepSeek API key is not configured. Please set VITE_DEEPSEEK_API_KEY in your .env file.');
  }

  return axios.create({
    baseURL: config.apiUrl,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
      'Accept': 'application/json'
    },
    timeout: 30000, // 30秒超时
  });
};

// 构建任务拆解的prompt
const buildTaskSplitPrompt = (taskDescription: string): string => {
  return `你是一个专业的任务规划助手。请将用户的任务描述拆解为具体的、可执行的子任务。

任务描述：${taskDescription}

请按照以下要求拆解任务：
1. 拆解为3-5个具体的、可执行的子任务
2. 按逻辑顺序或时间顺序排列
3. 每个子任务描述清晰明确，使用动作性语言
4. 考虑任务的依赖关系和优先级

请以JSON数组格式返回，每个元素是一个对象，包含以下字段：
- "text": 子任务描述（字符串，必需）
- "priority": 优先级（数字，1-5，1为最高，可选）
- "estimatedTime": 预计耗时（字符串，如"30分钟"、"2小时"，可选）
- "category": 任务类别（字符串，如"研究"、"编码"、"设计"，可选）

示例格式：
[
  {"text": "研究相关技术文档", "priority": 1, "estimatedTime": "2小时", "category": "研究"},
  {"text": "设计系统架构图", "priority": 2, "estimatedTime": "1小时", "category": "设计"}
]

请直接返回JSON数组，不要包含其他解释性文字。`;
};

// 解析AI响应，提取JSON数组
const parseAIResponse = (responseContent: string): AITask[] => {
  try {
    // 尝试直接解析整个响应
    const tasks = JSON.parse(responseContent);
    if (Array.isArray(tasks)) {
      return tasks.map((task: any) => ({
        text: task.text || String(task),
        priority: typeof task.priority === 'number' ? task.priority : undefined,
        estimatedTime: task.estimatedTime || undefined,
        category: task.category || undefined
      }));
    }
  } catch (error) {
    // 如果直接解析失败，尝试提取JSON部分
    const jsonMatch = responseContent.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        const tasks = JSON.parse(jsonMatch[0]);
        if (Array.isArray(tasks)) {
          return tasks.map((task: any) => ({
            text: task.text || String(task),
            priority: typeof task.priority === 'number' ? task.priority : undefined,
            estimatedTime: task.estimatedTime || undefined,
            category: task.category || undefined
          }));
        }
      } catch (innerError) {
        console.warn('Failed to extract JSON from response:', innerError);
      }
    }

    // 如果还是失败，将整个响应作为单个任务
    console.warn('AI response is not valid JSON, using raw content as single task');
    return [{ text: responseContent.trim() }];
  }

  // 默认返回空数组
  return [];
};

// 主要的任务拆解函数
export const splitTaskWithAI = async (taskDescription: string): Promise<TaskSplitResult> => {
  const config = getConfig();

  // 检查API密钥
  if (!config.apiKey) {
    return {
      tasks: [],
      rawResponse: '',
      success: false,
      error: 'DeepSeek API key is not configured. Please set VITE_DEEPSEEK_API_KEY in your .env file.'
    };
  }

  // 检查任务描述是否有效
  if (!taskDescription || taskDescription.trim().length < 3) {
    return {
      tasks: [],
      rawResponse: '',
      success: false,
      error: '任务描述太短，请输入更详细的任务描述。'
    };
  }

  try {
    const client = createApiClient();
    const prompt = buildTaskSplitPrompt(taskDescription.trim());

    const requestData: DeepSeekRequest = {
      model: config.model,
      messages: [
        {
          role: 'system',
          content: '你是一个专业的任务规划助手，擅长将复杂任务拆解为可执行的子任务。请以JSON数组格式回复。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      stream: false
    };

    const response = await client.post<DeepSeekResponse>('/chat/completions', requestData);

    if (response.data.choices && response.data.choices.length > 0) {
      const aiResponse = response.data.choices[0].message.content;
      const tasks = parseAIResponse(aiResponse);

      return {
        tasks,
        rawResponse: aiResponse,
        success: true
      };
    } else {
      return {
        tasks: [],
        rawResponse: '',
        success: false,
        error: 'AI响应格式不正确'
      };
    }
  } catch (error) {
    console.error('DeepSeek API调用失败:', error);

    let errorMessage = '任务拆解失败，请稍后重试。';

    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<DeepSeekError>;
      if (axiosError.response) {
        // API返回错误
        errorMessage = `API错误: ${axiosError.response.data?.error?.message || axiosError.message}`;
      } else if (axiosError.request) {
        // 请求发送但无响应
        errorMessage = '网络错误，请检查网络连接。';
      } else {
        // 请求配置错误
        errorMessage = `请求配置错误: ${axiosError.message}`;
      }
    } else if (error instanceof Error) {
      errorMessage = `错误: ${error.message}`;
    }

    return {
      tasks: [],
      rawResponse: '',
      success: false,
      error: errorMessage
    };
  }
};

// 批量任务拆解（可选功能）
export const splitMultipleTasksWithAI = async (
  taskDescriptions: string[]
): Promise<Array<TaskSplitResult>> => {
  const results: Array<TaskSplitResult> = [];

  for (const description of taskDescriptions) {
    const result = await splitTaskWithAI(description);
    results.push(result);

    // 避免速率限制，添加延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
};

// 验证API连接
export const testApiConnection = async (): Promise<boolean> => {
  const config = getConfig();

  if (!config.apiKey) {
    return false;
  }

  try {
    const client = createApiClient();
    const requestData: DeepSeekRequest = {
      model: config.model,
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 10
    };

    await client.post('/chat/completions', requestData);
    return true;
  } catch (error) {
    console.warn('API连接测试失败:', error);
    return false;
  }
};