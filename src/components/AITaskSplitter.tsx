import React, { useState, useEffect } from 'react';
import useDeepSeek from '../hooks/useDeepSeek';
import type { AITask } from '../types/deepseek';

interface AITaskSplitterProps {
  // 当前输入框的内容
  currentInput: string;
  // 当AI生成任务时的回调
  onTasksGenerated: (tasks: AITask[]) => void;
  // 是否禁用（当输入为空时）
  disabled?: boolean;
  // 自定义类名
  className?: string;
}

const AITaskSplitter: React.FC<AITaskSplitterProps> = ({
  currentInput,
  onTasksGenerated,
  disabled = false,
  className = ''
}) => {
  // 使用DeepSeek Hook
  const {
    isProcessing,
    error,
    lastResult,
    splitTask,
    clearError,
    clearResult
  } = useDeepSeek();

  // 本地状态
  const [showPreview, setShowPreview] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]); // 存储选中任务的索引

  // 处理AI拆解
  const handleAISplit = async () => {
    if (!currentInput.trim() || disabled) {
      return;
    }

    // 清除之前的错误和结果
    clearError();
    clearResult();
    setSelectedTasks([]); // 清空选中状态

    // 调用AI拆解
    const result = await splitTask(currentInput);

    if (result.success && result.tasks.length > 0) {
      // 显示成功状态
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);

      // 显示预览
      setShowPreview(true);

      // 初始选中所有任务
      const allTaskIndices = result.tasks.map((_, index) => index);
      setSelectedTasks(allTaskIndices);

      // 不再立即通知父组件，等待用户确认
    }
  };

  // 处理快捷键（Ctrl+Enter）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && currentInput.trim() && !disabled) {
        e.preventDefault();
        handleAISplit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentInput, disabled]);

  // 当输入变化时，清除AI相关状态
  useEffect(() => {
    if (currentInput.trim().length === 0) {
      setShowPreview(false);
      clearResult();
      setSelectedTasks([]);
    }
  }, [currentInput]);

  // 关闭预览
  const handleClosePreview = () => {
    setShowPreview(false);
    clearResult();
    setSelectedTasks([]);
  };

  // 添加选中的任务
  const handleAddSelectedTasks = () => {
    if (lastResult?.tasks && selectedTasks.length > 0) {
      // 只添加选中的任务
      const selectedTaskObjects = lastResult.tasks.filter((_, index) =>
        selectedTasks.includes(index)
      );

      if (selectedTaskObjects.length > 0) {
        onTasksGenerated(selectedTaskObjects);
        setShowPreview(false);
        clearResult();
        setSelectedTasks([]);
      }
    }
  };

  // 切换单个任务的选中状态
  const toggleTaskSelection = (index: number) => {
    setSelectedTasks(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  // 切换全选状态
  const toggleSelectAll = () => {
    if (!lastResult?.tasks) return;

    if (selectedTasks.length === lastResult.tasks.length) {
      // 如果已经全选，则取消全选
      setSelectedTasks([]);
    } else {
      // 否则全选
      const allIndices = lastResult.tasks.map((_, index) => index);
      setSelectedTasks(allIndices);
    }
  };

  // 渲染预览面板
  const renderPreview = () => {
    if (!showPreview || !lastResult?.tasks || lastResult.tasks.length === 0) {
      return null;
    }

    const tasks = lastResult.tasks;
    const allSelected = selectedTasks.length === tasks.length && tasks.length > 0;
    const selectedCount = selectedTasks.length;

    return (
      <div className="ai-preview">
        <div className="ai-preview-header">
          <h4><i className="fas fa-robot"></i> AI生成了 {tasks.length} 个子任务</h4>
          <button className="ai-close-btn" onClick={handleClosePreview}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="ai-preview-content">
          {/* 全选控制 */}
          <div className="ai-select-all">
            <label className="ai-checkbox-label">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="ai-checkbox"
              />
              <span className="ai-checkbox-custom"></span>
              全选 ({selectedCount}/{tasks.length} 已选中)
            </label>
          </div>

          <ul className="ai-task-list">
            {tasks.map((task, index) => (
              <li key={index} className="ai-task-item">
                <div className="ai-task-checkbox">
                  <input
                    type="checkbox"
                    checked={selectedTasks.includes(index)}
                    onChange={() => toggleTaskSelection(index)}
                    id={`ai-task-${index}`}
                    className="ai-task-checkbox-input"
                  />
                  <label htmlFor={`ai-task-${index}`} className="ai-task-checkbox-label"></label>
                </div>
                <div className="ai-task-text" onClick={() => toggleTaskSelection(index)}>
                  <span className="ai-task-number">{index + 1}.</span>
                  {task.text}
                  {task.priority && (
                    <span className="ai-task-priority">优先级: {task.priority}</span>
                  )}
                  {task.estimatedTime && (
                    <span className="ai-task-time">预计: {task.estimatedTime}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="ai-preview-actions">
          <button
            className="ai-add-all-btn"
            onClick={handleAddSelectedTasks}
            disabled={selectedCount === 0}
          >
            <i className="fas fa-check-circle"></i> 添加选中任务 ({selectedCount})
          </button>
          <button className="ai-cancel-btn" onClick={handleClosePreview}>
            <i className="fas fa-times"></i> 取消
          </button>
        </div>
      </div>
    );
  };

  // 渲染错误信息
  const renderError = () => {
    if (!error) return null;

    return (
      <div className="ai-error">
        <i className="fas fa-exclamation-triangle"></i>
        <span>{error}</span>
        <button className="ai-error-close" onClick={clearError}>
          <i className="fas fa-times"></i>
        </button>
      </div>
    );
  };

  // 确定按钮状态
  const isInputValid = currentInput.trim().length >= 3;
  const isReallyDisabled = disabled || !isInputValid || isProcessing;

  // 确定按钮文本和图标
  let buttonText = 'AI拆解';
  let buttonIcon = 'fas fa-robot';

  if (isProcessing) {
    buttonText = '拆解中...';
    buttonIcon = 'fas fa-spinner fa-spin';
  } else if (showSuccess) {
    buttonText = '拆解成功!';
    buttonIcon = 'fas fa-check';
  }

  return (
    <div className={`ai-task-splitter ${className}`}>
      <div className="ai-splitter-main">
        <button
          className={`ai-split-btn ${isReallyDisabled ? 'disabled' : ''} ${showSuccess ? 'success' : ''}`}
          onClick={handleAISplit}
          disabled={isReallyDisabled}
          title={!isInputValid ? '请输入至少3个字符的任务描述' : '使用AI拆解任务 (Ctrl+Enter)'}
        >
          <i className={buttonIcon}></i>
          {buttonText}
        </button>

        <div className="ai-hint">
          <i className="fas fa-lightbulb"></i>
          <span>按 Ctrl+Enter 快速拆解</span>
        </div>
      </div>

      {/* 错误显示 */}
      {renderError()}

      {/* 预览面板 */}
      {renderPreview()}

      {/* 安全提示 */}
      <div className="ai-security-note">
        <i className="fas fa-shield-alt"></i>
        <small>任务描述将发送到DeepSeek AI进行处理</small>
      </div>
    </div>
  );
};

export default AITaskSplitter;