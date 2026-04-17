import { useState, useCallback } from 'react';
import { splitTaskWithAI, testApiConnection } from '../services/deepseekApi';
import type { AITask, TaskSplitResult } from '../types/deepseek';

// Hook的返回类型
interface UseDeepSeekReturn {
  // 状态
  isProcessing: boolean;
  error: string | null;
  lastResult: TaskSplitResult | null;
  isApiAvailable: boolean | null;

  // 方法
  splitTask: (taskDescription: string) => Promise<TaskSplitResult>;
  clearError: () => void;
  clearResult: () => void;
  testConnection: () => Promise<boolean>;

  // 工具函数
  getGeneratedTasks: () => AITask[];
  getSuccessRate: () => number;
}

// 缓存接口
interface TaskCache {
  [key: string]: {
    result: TaskSplitResult;
    timestamp: number;
  };
}

// 缓存有效时间（毫秒）- 1小时
const CACHE_TTL = 60 * 60 * 1000;

export const useDeepSeek = (): UseDeepSeekReturn => {
  // 状态
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<TaskSplitResult | null>(null);
  const [isApiAvailable, setIsApiAvailable] = useState<boolean | null>(null);

  // 缓存状态（使用useState保持持久性）
  const [taskCache, setTaskCache] = useState<TaskCache>({});

  // 生成缓存键
  const getCacheKey = (taskDescription: string): string => {
    return taskDescription.trim().toLowerCase();
  };

  // 检查缓存
  const getFromCache = (taskDescription: string): TaskSplitResult | null => {
    const cacheKey = getCacheKey(taskDescription);
    const cached = taskCache[cacheKey];

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log('使用缓存结果');
      return cached.result;
    }

    // 清理过期缓存
    if (cached) {
      setTaskCache(prev => {
        const newCache = { ...prev };
        delete newCache[cacheKey];
        return newCache;
      });
    }

    return null;
  };

  // 保存到缓存
  const saveToCache = (taskDescription: string, result: TaskSplitResult) => {
    const cacheKey = getCacheKey(taskDescription);
    setTaskCache(prev => ({
      ...prev,
      [cacheKey]: {
        result,
        timestamp: Date.now()
      }
    }));
  };

  // 主要的任务拆解函数
  const splitTask = useCallback(async (taskDescription: string): Promise<TaskSplitResult> => {
    // 重置状态
    setError(null);
    setIsProcessing(true);

    try {
      // 检查缓存
      const cachedResult = getFromCache(taskDescription);
      if (cachedResult) {
        setLastResult(cachedResult);
        setIsProcessing(false);
        return cachedResult;
      }

      // 调用API
      const result = await splitTaskWithAI(taskDescription);

      // 更新状态
      setLastResult(result);

      // 如果成功，保存到缓存
      if (result.success && result.tasks.length > 0) {
        saveToCache(taskDescription, result);
      } else if (result.error) {
        setError(result.error);
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误';
      setError(`任务拆解失败: ${errorMessage}`);

      const errorResult: TaskSplitResult = {
        tasks: [],
        rawResponse: '',
        success: false,
        error: errorMessage
      };

      setLastResult(errorResult);
      return errorResult;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // 测试API连接
  const testConnection = useCallback(async (): Promise<boolean> => {
    try {
      const isAvailable = await testApiConnection();
      setIsApiAvailable(isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('API连接测试失败:', error);
      setIsApiAvailable(false);
      return false;
    }
  }, []);

  // 清除错误
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // 清除结果
  const clearResult = useCallback(() => {
    setLastResult(null);
  }, []);

  // 获取生成的任务
  const getGeneratedTasks = useCallback((): AITask[] => {
    return lastResult?.tasks || [];
  }, [lastResult]);

  // 计算成功率
  const getSuccessRate = useCallback((): number => {
    // 这里可以扩展为记录历史成功率
    return lastResult?.success ? 1 : 0;
  }, [lastResult]);

  // 初始化时测试API连接（可选）
  // useEffect(() => {
  //   testConnection();
  // }, [testConnection]);

  return {
    // 状态
    isProcessing,
    error,
    lastResult,
    isApiAvailable,

    // 方法
    splitTask,
    clearError,
    clearResult,
    testConnection,

    // 工具函数
    getGeneratedTasks,
    getSuccessRate
  };
};

// 导出默认Hook
export default useDeepSeek;