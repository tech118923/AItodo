import { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import './App.css';
import AITaskSplitter from './components/AITaskSplitter';
import type { AITask } from './types/deepseek';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
}

type FilterType = 'all' | 'pending' | 'completed';

function App() {
  // State
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('notebookTodos');
    return saved ? JSON.parse(saved) : [];
  });
  const [currentFilter, setCurrentFilter] = useState<FilterType>('all');
  const [taskInput, setTaskInput] = useState('');
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('notebookNotes') || '';
  });

  const taskInputRef = useRef<HTMLInputElement>(null);

  // Stats
  const total = todos.length;
  const completed = todos.filter(t => t.completed).length;
  const pending = total - completed;

  // Filtered todos
  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'pending') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  // Save todos to localStorage
  useEffect(() => {
    localStorage.setItem('notebookTodos', JSON.stringify(todos));
  }, [todos]);

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('notebookNotes', notes);
  }, [notes]);

  // Add new todo
  const addTodo = () => {
    const text = taskInput.trim();
    if (!text) return;

    const newTodo: Todo = {
      id: Date.now(),
      text,
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTodos(prev => [newTodo, ...prev]);
    setTaskInput('');
    taskInputRef.current?.focus();

    // 显示成功通知
    toast.success('任务添加成功!');
  };

  // 处理AI生成的任务
  const handleAITasksGenerated = (tasks: AITask[]) => {
    if (!tasks.length) return;

    const newTodos: Todo[] = tasks.map((task, index) => ({
      id: Date.now() + index, // 确保ID唯一
      text: task.text,
      completed: false,
      createdAt: new Date().toISOString()
    }));

    setTodos(prev => [...newTodos, ...prev]);

    // 显示成功通知
    toast.success(`成功添加 ${tasks.length} 个AI生成的任务!`);

    // 清空输入框
    setTaskInput('');
  };

  // Delete todo
  const deleteTodo = (id: number) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // Toggle todo completion
  const toggleTodo = (id: number) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  // Edit todo text
  const editTodo = (id: number, newText: string) => {
    const trimmed = newText.trim();
    if (!trimmed) return;

    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, text: trimmed } : todo
    ));
  };

  // Handle Enter key in input
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTodo();
    }
  };

  // Handle notes save feedback
  const [notesSaved, setNotesSaved] = useState(false);
  const saveNotes = () => {
    // Already saved via useEffect, just show feedback
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 1000);
  };

  return (
    <div className="container">
      {/* 通知容器 */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#20B2AA',
            color: '#fff',
            fontFamily: "'Comic Neue', cursive",
            borderRadius: '15px',
            border: '2px solid #AFEEEE'
          },
          success: {
            iconTheme: {
              primary: '#fff',
              secondary: '#20B2AA',
            },
          },
          error: {
            style: {
              background: '#ff9a9a',
              border: '2px solid #ff7a7a',
            },
          },
        }}
      />

      <header className="header">
        <div className="tape"></div>
        <h1><i className="fas fa-book-open"></i> 待办事项计划本</h1>
        <p className="subtitle">你的个人任务管理器</p>
      </header>

      <main className="main-content">
        <div className="notebook-page">
          <div className="page-border">
            <div className="page-content">
              {/* Add Todo Section */}
              <section className="add-todo">
                <div className="section-title">
                  <i className="fas fa-plus-circle"></i> 添加新任务
                </div>
                <div className="input-group">
                  <input
                    type="text"
                    ref={taskInputRef}
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="在这里写下你的任务... ✏️"
                    autoComplete="off"
                  />
                  <button className="btn-add" onClick={addTodo}>
                    <i className="fas fa-check"></i> 添加
                  </button>
                </div>
                <div className="hint">
                  <i className="fas fa-lightbulb"></i> 按Enter键添加，或点击添加按钮。
                </div>

                {/* AI任务拆解器 */}
                <AITaskSplitter
                  currentInput={taskInput}
                  onTasksGenerated={handleAITasksGenerated}
                  disabled={!taskInput.trim() || taskInput.trim().length < 3}
                />
              </section>

              {/* Filters and Stats */}
              <section className="todo-filters">
                <div className="filter-buttons">
                  <button
                    className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setCurrentFilter('all')}
                  >
                    全部任务
                  </button>
                  <button
                    className={`filter-btn ${currentFilter === 'pending' ? 'active' : ''}`}
                    onClick={() => setCurrentFilter('pending')}
                  >
                    待办中
                  </button>
                  <button
                    className={`filter-btn ${currentFilter === 'completed' ? 'active' : ''}`}
                    onClick={() => setCurrentFilter('completed')}
                  >
                    已完成
                  </button>
                </div>
                <div className="stats">
                  <span className="stat">
                    <i className="fas fa-tasks"></i> 总计: <span id="totalCount">{total}</span>
                  </span>
                  <span className="stat">
                    <i className="fas fa-clock"></i> 待办: <span id="pendingCount">{pending}</span>
                  </span>
                  <span className="stat">
                    <i className="fas fa-check-circle"></i> 已完成: <span id="completedCount">{completed}</span>
                  </span>
                </div>
              </section>

              {/* Todo List */}
              <section className="todo-list-section">
                <div className="section-title">
                  <i className="fas fa-list-check"></i> 我的任务
                </div>
                <div className="todo-list">
                  {filteredTodos.length === 0 ? (
                    <div className="empty-state">
                      <img
                        src="https://cdn-icons-png.flaticon.com/512/3208/3208720.png"
                        alt="No tasks"
                        className="empty-illustration"
                      />
                      <p className="empty-text">
                        {currentFilter === 'pending' ? '没有待办任务。干得漂亮！ 🎉' :
                         currentFilter === 'completed' ? '还没有完成的任务。继续加油！ 💪' :
                         '还没有任务。在上面添加你的第一个任务吧！ 📝'}
                      </p>
                    </div>
                  ) : (
                    filteredTodos.map(todo => (
                      <TodoItem
                        key={todo.id}
                        todo={todo}
                        onToggle={toggleTodo}
                        onDelete={deleteTodo}
                        onEdit={editTodo}
                      />
                    ))
                  )}
                </div>
              </section>

              {/* Notes Section */}
              <section className="notes">
                <div className="section-title">
                  <i className="fas fa-sticky-note"></i> 快速笔记
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="在这里写下任何额外的笔记或想法... 🗒️"
                />
                <button className="btn-save" onClick={saveNotes}>
                  <i className="fas fa-save"></i> {notesSaved ? '已保存!' : '保存笔记'}
                </button>
              </section>
            </div>
          </div>
        </div>

      </main>

      <footer className="footer">
        <p>用心制作 <i className="fas fa-heart"></i> • 手绘风格</p>
        <p className="tip"><i className="fas fa-lightbulb"></i> 提示：点击任务标记为完成，再次点击取消。</p>
      </footer>
    </div>
  );
}

// TodoItem Component
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, text: string) => void;
}

function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef<HTMLInputElement>(null);

  const handleEditStart = () => {
    setIsEditing(true);
    setEditText(todo.text);
    setTimeout(() => editInputRef.current?.focus(), 0);
  };

  const handleEditSave = () => {
    if (editText.trim() && editText.trim() !== todo.text) {
      onEdit(todo.id, editText);
    }
    setIsEditing(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleEditSave();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditText(todo.text);
    }
  };

  const handleBlur = () => {
    handleEditSave();
  };

  return (
    <div className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <div className="todo-checkbox" onClick={() => onToggle(todo.id)}>
        <i className="fas fa-check"></i>
      </div>
      <div className="todo-text" onDoubleClick={handleEditStart}>
        {isEditing ? (
          <input
            type="text"
            ref={editInputRef}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyPress={handleKeyPress}
            onBlur={handleBlur}
            className="edit-input"
            style={{
              width: '100%',
              padding: '8px',
              border: '2px solid #20B2AA',
              borderRadius: '8px',
              fontFamily: 'inherit',
              fontSize: '1rem'
            }}
          />
        ) : (
          todo.text
        )}
      </div>
      <div className="todo-actions">
        <button className="btn-action btn-edit" onClick={handleEditStart}>
          <i className="fas fa-pencil-alt"></i>
        </button>
        <button className="btn-action btn-delete" onClick={() => onDelete(todo.id)}>
          <i className="fas fa-trash"></i>
        </button>
      </div>
    </div>
  );
}

export default App;
