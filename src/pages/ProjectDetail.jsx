// src/pages/ProjectDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { projectService, taskService, commentService } from '../services/appwriteService';
import Icon from '../components/ui/Icon';
import IconText from '../components/ui/IconText';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ProjectDetail = () => {
  const { id } = useParams();
  const { currentUser, projects } = useAppContext();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Состояния для модальных окон
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false);
  
  // Состояния форм
  const [editData, setEditData] = useState({ 
    title: '', 
    description: '', 
    progress: 0 
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: ''
  });
  const [newComment, setNewComment] = useState({
    text: '',
    rating: 5
  });
  
  const [formErrors, setFormErrors] = useState({});

  // Загрузка данных проекта
  useEffect(() => {
    const loadProjectData = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        
        // Загружаем проект
        const projectData = await projectService.getProject(id);
        setProject(projectData);
        setEditData({
          title: projectData.title || '',
          description: projectData.description || '',
          progress: projectData.progress || 0
        });

        // Загружаем задачи проекта
        const tasksData = await taskService.getProjectTasks(id);
        setTasks(tasksData || []);

        // Загружаем комментарии
        const commentsData = await commentService.getProjectComments(id);
        setComments(commentsData || []);
        
      } catch (err) {
        console.error('Error loading project:', err);
        setError('Не удалось загрузить проект');
      } finally {
        setLoading(false);
      }
    };

    loadProjectData();
  }, [id]);

  // Проверка прав
  if (!currentUser) {
    navigate('/login');
    return null;
  }

  if (loading) {
    return (
      <div className="project-detail-loading">
        <LoadingSpinner size="large" text="Загрузка проекта..." />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="project-detail-error">
        <Icon name="error" size={48} />
        <h2>Проект не найден</h2>
        <p>{error || 'Проект с таким ID не существует'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/projects')}>
          <Icon name="projects" size={16} />
          Вернуться к проектам
        </button>
      </div>
    );
  }

  const isOwner = project.userId === currentUser.$id;

  // Валидация форм
  const validateEditForm = () => {
    const errors = {};
    if (!editData.title.trim()) errors.title = 'Название обязательно';
    if (editData.progress < 0 || editData.progress > 100) errors.progress = 'Прогресс должен быть от 0 до 100';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateTaskForm = () => {
    const errors = {};
    if (!newTask.title.trim()) errors.title = 'Название задачи обязательно';
    if (!newTask.dueDate) errors.dueDate = 'Укажите срок выполнения';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateCommentForm = () => {
    const errors = {};
    if (!newComment.text.trim()) errors.text = 'Комментарий не может быть пустым';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Обработчики действий
  const handleSaveEdit = async () => {
    if (!validateEditForm()) return;
    
    try {
      await projectService.updateProject(project.$id, editData);
      setProject({ ...project, ...editData });
      setIsEditModalOpen(false);
      setError('');
    } catch (err) {
      setError('Ошибка при обновлении проекта');
    }
  };

  const handleAddTask = async () => {
    if (!validateTaskForm()) return;
    
    try {
      const taskData = {
        userId: currentUser.$id,
        projectId: project.$id,
        title: newTask.title,
        description: newTask.description || '',
        priority: newTask.priority,
        dueDate: newTask.dueDate,
        status: 'todo'
      };
      
      const createdTask = await taskService.createTask(taskData);
      setTasks([...tasks, createdTask]);
      setNewTask({ title: '', description: '', priority: 'medium', dueDate: '' });
      setIsAddTaskModalOpen(false);
    } catch (err) {
      setError('Ошибка при создании задачи');
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, newStatus);
      setTasks(tasks.map(task => 
        task.$id === taskId ? { ...task, status: newStatus } : task
      ));
    } catch (err) {
      setError('Ошибка при обновлении статуса');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту задачу?')) return;
    
    try {
      await taskService.deleteTask(taskId);
      setTasks(tasks.filter(task => task.$id !== taskId));
    } catch (err) {
      setError('Ошибка при удалении задачи');
    }
  };

  const handleAddComment = async () => {
    if (!validateCommentForm()) return;
    
    try {
      const comment = await commentService.addComment(project.$id, {
        userId: currentUser.$id,
        text: newComment.text,
        rating: newComment.rating
      });
      setComments([...comments, comment]);
      setNewComment({ text: '', rating: 5 });
      setIsAddCommentModalOpen(false);
    } catch (err) {
      setError('Ошибка при добавлении комментария');
    }
  };

  // Компонент прогресс-бара
  const ProgressBar = ({ progress }) => {
    const getColor = () => {
      if (progress >= 75) return 'var(--color-success)';
      if (progress >= 50) return 'var(--priority-medium)';
      if (progress >= 25) return 'var(--color-warning)';
      return 'var(--priority-high)';
    };

    return (
      <div className="progress-container">
        <div className="progress-header">
          <span className="progress-label">Прогресс</span>
          <span className="progress-value">{progress}%</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ 
              width: `${progress}%`,
              backgroundColor: getColor()
            }}
          />
        </div>
      </div>
    );
  };

  // Компонент модального окна
  const Modal = ({ isOpen, onClose, title, children, onSave, saveText = 'Сохранить' }) => {
    if (!isOpen) return null;
    
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>{title}</h3>
            <button className="modal-close" onClick={onClose}>
              <Icon name="close" size={20} />
            </button>
          </div>
          
          <div className="modal-body">
            {children}
          </div>
          
          {Object.keys(formErrors).length > 0 && (
            <div className="modal-errors">
              {Object.values(formErrors).map((err, idx) => (
                <div key={idx} className="error-item">
                  <Icon name="error" size={12} />
                  <span>{err}</span>
                </div>
              ))}
            </div>
          )}
          
          <div className="modal-footer">
            <button className="btn btn-outline" onClick={onClose}>
              Отмена
            </button>
            <button className="btn btn-primary" onClick={onSave}>
              {saveText}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="project-detail">
      {/* Шапка */}
      <div className="detail-header">
        <button className="back-button" onClick={() => navigate('/projects')}>
          <Icon name="arrow-left" size={20} />
          <span>К проектам</span>
        </button>
        
        {isOwner && (
          <button className="btn btn-outline" onClick={() => setIsEditModalOpen(true)}>
            <Icon name="edit" size={16} />
            Редактировать
          </button>
        )}
      </div>

      {/* Информация о проекте */}
      <div className="project-info">
        <div className="info-header">
          <h1>{project.title}</h1>
          <span className={`project-status status-${project.status || 'planned'}`}>
            {project.status === 'completed' ? 'Завершен' : 
             project.status === 'in-progress' ? 'В разработке' : 'Запланирован'}
          </span>
        </div>
        
        <p className="project-description">{project.description}</p>
        
        {project.technologies?.length > 0 && (
          <div className="project-technologies">
            {project.technologies.map((tech, idx) => (
              <span key={idx} className="tech-badge">{tech}</span>
            ))}
          </div>
        )}
        
        <ProgressBar progress={project.progress || 0} />
      </div>

      {/* Задачи */}
      <div className="tasks-section">
        <div className="section-header">
          <h2>
            <Icon name="tasks" size={24} />
            Задачи проекта
          </h2>
          <button className="btn btn-primary" onClick={() => setIsAddTaskModalOpen(true)}>
            <Icon name="add" size={16} />
            Добавить задачу
          </button>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <Icon name="tasks" size={48} />
            <p>В этом проекте пока нет задач</p>
          </div>
        ) : (
          <div className="tasks-grid">
            {['todo', 'in_progress', 'done'].map(status => {
              const statusTasks = tasks.filter(t => t.status === status);
              if (statusTasks.length === 0) return null;
              
              return (
                <div key={status} className="task-column">
                  <h3 className={`column-title status-${status}`}>
                    {status === 'todo' && '📋 К выполнению'}
                    {status === 'in_progress' && '🔄 В работе'}
                    {status === 'done' && '✅ Выполнено'}
                    <span className="task-count">{statusTasks.length}</span>
                  </h3>
                  
                  {statusTasks.map(task => (
                    <div key={task.$id} className={`task-card priority-${task.priority}`}>
                      <div className="task-header">
                        <h4>{task.title}</h4>
                        <span className={`priority-badge priority-${task.priority}`}>
                          {task.priority === 'high' ? 'Высокий' : 
                           task.priority === 'medium' ? 'Средний' : 'Низкий'}
                        </span>
                      </div>
                      
                      {task.description && (
                        <p className="task-description">{task.description}</p>
                      )}
                      
                      <div className="task-meta">
                        {task.dueDate && (
                          <span className="task-due-date">
                            <Icon name="calendar" size={12} />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      
                      <div className="task-actions">
                        {status !== 'done' && (
                          <button 
                            className="btn btn-small btn-outline"
                            onClick={() => handleUpdateTaskStatus(
                              task.$id, 
                              status === 'todo' ? 'in_progress' : 'done'
                            )}
                          >
                            {status === 'todo' ? 'Начать' : 'Завершить'}
                          </button>
                        )}
                        {isOwner && (
                          <button 
                            className="btn btn-small btn-danger"
                            onClick={() => handleDeleteTask(task.$id)}
                          >
                            <Icon name="delete" size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Комментарии */}
      <div className="comments-section">
        <div className="section-header">
          <h2>
            <Icon name="dialog" size={24} />
            Комментарии
          </h2>
          <button className="btn btn-outline" onClick={() => setIsAddCommentModalOpen(true)}>
            <Icon name="add" size={16} />
            Добавить комментарий
          </button>
        </div>

        {comments.length === 0 ? (
          <div className="empty-state">
            <Icon name="dialog" size={48} />
            <p>Комментариев пока нет</p>
          </div>
        ) : (
          <div className="comments-list">
            {comments.map((comment, idx) => (
              <div key={idx} className="comment-card">
                <div className="comment-header">
                  <span className="comment-author">
                    {comment.userId === currentUser.$id ? 'Вы' : 'Пользователь'}
                  </span>
                  <span className="comment-date">
                    {new Date(comment.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </div>
                <p className="comment-text">{comment.text}</p>
                <div className="comment-rating">
                  {'★'.repeat(comment.rating || 5)}
                  {'☆'.repeat(5 - (comment.rating || 5))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Модальные окна */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Редактировать проект"
        onSave={handleSaveEdit}
        saveText="Сохранить"
      >
        <div className="form-group">
          <label className="form-label">Название проекта</label>
          <input
            type="text"
            className={`form-input ${formErrors.title ? 'error' : ''}`}
            value={editData.title}
            onChange={(e) => setEditData({...editData, title: e.target.value})}
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Описание</label>
          <textarea
            className="form-textarea"
            value={editData.description}
            onChange={(e) => setEditData({...editData, description: e.target.value})}
            rows="4"
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Прогресс (%)</label>
          <input
            type="number"
            min="0"
            max="100"
            className={`form-input ${formErrors.progress ? 'error' : ''}`}
            value={editData.progress}
            onChange={(e) => setEditData({...editData, progress: Number(e.target.value)})}
          />
        </div>
      </Modal>

      <Modal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        title="Добавить задачу"
        onSave={handleAddTask}
        saveText="Создать"
      >
        <div className="form-group">
          <label className="form-label">Название задачи *</label>
          <input
            type="text"
            className={`form-input ${formErrors.title ? 'error' : ''}`}
            value={newTask.title}
            onChange={(e) => setNewTask({...newTask, title: e.target.value})}
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Описание</label>
          <textarea
            className="form-textarea"
            value={newTask.description}
            onChange={(e) => setNewTask({...newTask, description: e.target.value})}
            rows="3"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Приоритет</label>
            <select
              className="form-select"
              value={newTask.priority}
              onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
            >
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
            </select>
          </div>
          
          <div className="form-group">
            <label className="form-label">Срок *</label>
            <input
              type="date"
              className={`form-input ${formErrors.dueDate ? 'error' : ''}`}
              value={newTask.dueDate}
              onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isAddCommentModalOpen}
        onClose={() => setIsAddCommentModalOpen(false)}
        title="Добавить комментарий"
        onSave={handleAddComment}
        saveText="Опубликовать"
      >
        <div className="form-group">
          <label className="form-label">Комментарий *</label>
          <textarea
            className={`form-textarea ${formErrors.text ? 'error' : ''}`}
            value={newComment.text}
            onChange={(e) => setNewComment({...newComment, text: e.target.value})}
            rows="4"
            placeholder="Ваш комментарий..."
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Рейтинг</label>
          <div className="rating-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`star ${star <= newComment.rating ? 'active' : ''}`}
                onClick={() => setNewComment({...newComment, rating: star})}
              >
                ★
              </span>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ProjectDetail;