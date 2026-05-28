// src/pages/Tasks.jsx
import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import TaskModal from '../components/tasks/TaskModal';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { taskService } from '../services/appwriteService';
import '../assets/styles/Tasks.css';

const Tasks = () => {
  const { currentUser, projects } = useAppContext();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');

  // Загрузка задач при монтировании компонента
  useEffect(() => {
    loadTasks();
  }, [currentUser]);

  const loadTasks = async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const userTasks = await taskService.getUserTasks(currentUser.$id);
      setTasks(userTasks);
      setError('');
    } catch (err) {
      console.error('Error loading tasks:', err);
      setError('Ошибка при загрузке задач');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityInfo = (priority) => {
    switch (priority) {
      case 'high':
        return { color: 'var(--priority-high)', label: 'Высокий' };
      case 'medium':
        return { color: 'var(--priority-medium)', label: 'Средний' };
      case 'low':
        return { color: 'var(--priority-low)', label: 'Низкий' };
      default:
        return { color: 'var(--status-todo)', label: 'Не указан' };
    }
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'todo':
        return { className: 'status-todo', label: 'К выполнению', icon: '⭕' };
      case 'in_progress':
        return { className: 'status-in_progress', label: 'В работе', icon: '🔄' };
      case 'done':
        return { className: 'status-done', label: 'Выполнено', icon: '✅' };
      default:
        return { className: '', label: status, icon: '📌' };
    }
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (taskData) => {
    try {
      if (editingTask) {
        // Обновление существующей задачи
        await taskService.updateTask(editingTask.$id, taskData);
        setTasks(prev => prev.map(t => 
          t.$id === editingTask.$id ? { ...t, ...taskData } : t
        ));
      } else {
        // Создание новой задачи
        const newTask = await taskService.createTask({
          ...taskData,
          userId: currentUser.$id
        });
        setTasks(prev => [...prev, newTask]);
      }
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      console.error('Error saving task:', err);
      setError('Ошибка при сохранении задачи');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту задачу?')) return;
    
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(t => t.$id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
      setError('Ошибка при удалении задачи');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateTask(taskId, { status: newStatus });
      setTasks(prev => prev.map(t => 
        t.$id === taskId ? { ...t, status: newStatus } : t
      ));
    } catch (err) {
      console.error('Error updating task status:', err);
      setError('Ошибка при обновлении статуса');
    }
  };

  // Фильтрация и сортировка задач
  const filteredTasks = tasks
    .filter(task => {
      // Фильтр по статусу
      if (filter !== 'all' && task.status !== filter) return false;
      
      // Поиск по названию
      if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return 0;
    });

  // Статистика задач
  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    done: tasks.filter(t => t.status === 'done').length,
    high: tasks.filter(t => t.priority === 'high').length
  };

  if (loading) {
    return (
      <div className="tasks-page">
        <LoadingSpinner size="large" text="Загрузка задач..." />
      </div>
    );
  }

  return (
    <div className="tasks-page">
      {/* Шапка страницы */}
      <div className="page-header">
        <div className="header-title">
          <h1>
            <Icon name="tasks" size={32} />
            Управление задачами
          </h1>
          <p className="text-muted">Всего задач: {stats.total}</p>
        </div>
        
        <button 
          className="btn btn-primary create-button"
          onClick={() => {
            setEditingTask(null);
            setIsModalOpen(true);
          }}
        >
          <Icon name="add" size={18} />
          <span>Новая задача</span>
        </button>
      </div>

      {/* Статистика */}
      <div className="tasks-stats">
        <div className="stat-item">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Всего</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: 'var(--status-todo)' }}>{stats.todo}</span>
          <span className="stat-label">К выполнению</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: 'var(--status-progress)' }}>{stats.inProgress}</span>
          <span className="stat-label">В работе</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: 'var(--status-done)' }}>{stats.done}</span>
          <span className="stat-label">Выполнено</span>
        </div>
        <div className="stat-item">
          <span className="stat-value" style={{ color: 'var(--priority-high)' }}>{stats.high}</span>
          <span className="stat-label">Высокий приоритет</span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <Icon name="error" size={18} />
          <span>{error}</span>
          <button className="dismiss-btn" onClick={() => setError('')}>×</button>
        </div>
      )}

      {/* Панель фильтров */}
      <div className="filters-bar">
        <div className="search-box">
          <Icon name="search" size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Поиск по названию задачи..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              ×
            </button>
          )}
        </div>
        
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">Все статусы</option>
          <option value="todo">К выполнению</option>
          <option value="in_progress">В работе</option>
          <option value="done">Выполнено</option>
        </select>

        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="dueDate">По сроку</option>
          <option value="priority">По приоритету</option>
        </select>
      </div>

      {/* Список задач */}
      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <Icon name="tasks" size={64} className="empty-icon" />
          <h3>Задачи не найдены</h3>
          <p>Создайте новую задачу, чтобы начать работу</p>
          <button 
            className="btn btn-primary"
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }}
          >
            <Icon name="add" size={16} />
            Создать первую задачу
          </button>
        </div>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map(task => {
            const project = projects?.find(p => p.$id === task.projectId);
            const priority = getPriorityInfo(task.priority);
            const status = getStatusInfo(task.status);
            
            return (
              <div 
                key={task.$id} 
                className={`task-card priority-${task.priority}`}
              >
                <div className="task-header">
                  <div className="task-title-section">
                    <h3 onClick={() => handleEditTask(task)}>
                      {task.title}
                    </h3>
                    <span className="task-id">#{task.$id.slice(-4)}</span>
                  </div>
                  <span 
                    className="priority-badge"
                    style={{ backgroundColor: priority.color }}
                  >
                    {priority.label}
                  </span>
                </div>
                
                <p className="task-description" onClick={() => handleEditTask(task)}>
                  {task.description || <span className="no-description">Нет описания</span>}
                </p>
                
                <div className="task-meta">
                  <span className="project-info">
                    <Icon name="folder" size={14} />
                    {project?.title || 'Без проекта'}
                  </span>
                  
                  {task.dueDate && (
                    <span className="due-date">
                      <Icon name="calendar" size={14} />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {task.tags && task.tags.length > 0 && (
                  <div className="task-tags">
                    {task.tags.map(tag => (
                      <span key={tag} className="tag">{tag}</span>
                    ))}
                  </div>
                )}

                <div className="task-footer">
                  <div className="task-status-control">
                    <span className="status-label">Статус:</span>
                    <select 
                      className={`status-select ${status.className}`}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.$id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <option value="todo">К выполнению</option>
                      <option value="in_progress">В работе</option>
                      <option value="done">Выполнено</option>
                    </select>
                  </div>
                  
                  <div className="task-actions">
                    <button 
                      className="btn-icon"
                      onClick={() => handleEditTask(task)}
                      title="Редактировать"
                    >
                      <Icon name="edit" size={16} />
                    </button>
                    <button 
                      className="btn-icon delete"
                      onClick={() => handleDeleteTask(task.$id)}
                      title="Удалить"
                    >
                      <Icon name="delete" size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        projects={projects || []}
        initialData={editingTask ? {
          id: editingTask.$id,
          title: editingTask.title,
          description: editingTask.description,
          projectId: editingTask.projectId,
          priority: editingTask.priority,
          status: editingTask.status,
          dueDate: editingTask.dueDate,
          tags: editingTask.tags || [],
          attachments: editingTask.attachments || []
        } : null}
      />
    </div>
  );
};

export default Tasks;