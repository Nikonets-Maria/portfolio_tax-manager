// src/pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import '../assets/styles/Home.css';

const Home = () => {
  const { currentUser, userProfile, projects, tasks } = useAppContext();

  // Статистика для отображения
  const stats = {
    projectsCount: projects?.length || 0,
    tasksCount: tasks?.length || 0,
    completedTasks: tasks?.filter(t => t.status === 'done')?.length || 0,
    inProgressTasks: tasks?.filter(t => t.status === 'in_progress')?.length || 0,
    todoTasks: tasks?.filter(t => t.status === 'todo')?.length || 0
  };

  // Прогресс выполнения задач
  const completionRate = stats.tasksCount > 0 
    ? Math.round((stats.completedTasks / stats.tasksCount) * 100) 
    : 0;

  // Последние 3 задачи
  const recentTasks = tasks?.slice(0, 3) || [];

  // Приветствие в зависимости от времени суток
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Доброе утро';
    if (hour < 18) return 'Добрый день';
    return 'Добрый вечер';
  };

  return (
    <div className="home-page">
      {/* Приветственный блок */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1 className="welcome-title">
            {getGreeting()}, <span className="user-name">{userProfile?.name || currentUser?.name}!</span>
          </h1>
          <p className="welcome-subtitle">
            Ваш персональный портфолио и менеджер задач
          </p>
        </div>
        <div className="welcome-decoration">
          <Icon name="cactus" size={48} />
          <Icon name="coffee" size={48} />
          <Icon name="stationery" size={48} />
        </div>
      </div>

      {/* Статистика в карточках */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <Icon name="projects" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.projectsCount}</span>
            <span className="stat-label">Проектов</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <Icon name="tasks" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.tasksCount}</span>
            <span className="stat-label">Всего задач</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <Icon name="success" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.completedTasks}</span>
            <span className="stat-label">Выполнено</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon">
            <Icon name="progress" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.inProgressTasks}</span>
            <span className="stat-label">В работе</span>
          </div>
        </div>
      </div>

      {/* Прогресс-бар выполнения */}
      {stats.tasksCount > 0 && (
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-title">
              <Icon name="target" size={20} style={{ marginRight: '8px' }} />
              Общий прогресс
            </span>
            <span className="progress-percentage">{completionRate}%</span>
          </div>
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Быстрые действия */}
      <div className="quick-actions-grid">
        <Link to="/projects" className="action-card">
          <div className="action-icon">
            <Icon name="projects" size={28} />
          </div>
          <div className="action-content">
            <h3>Проекты</h3>
            <p>Управляйте своими IT-проектами</p>
            <span className="action-count">{stats.projectsCount}</span>
          </div>
          <div className="action-arrow">→</div>
        </Link>

        <Link to="/tasks" className="action-card">
          <div className="action-icon">
            <Icon name="tasks" size={28} />
          </div>
          <div className="action-content">
            <h3>Задачи</h3>
            <p>Планируйте и выполняйте задачи</p>
            <div className="task-stats">
              <span className="task-stat">
                <span className="stat-dot todo"></span>
                {stats.todoTasks}
              </span>
              <span className="task-stat">
                <span className="stat-dot in-progress"></span>
                {stats.inProgressTasks}
              </span>
              <span className="task-stat">
                <span className="stat-dot done"></span>
                {stats.completedTasks}
              </span>
            </div>
          </div>
          <div className="action-arrow">→</div>
        </Link>

        <Link to="/resume" className="action-card">
          <div className="action-icon">
            <Icon name="resume" size={28} />
          </div>
          <div className="action-content">
            <h3>Резюме</h3>
            <p>Создайте профессиональное резюме</p>
          </div>
          <div className="action-arrow">→</div>
        </Link>

        <Link to="/calendar" className="action-card">
          <div className="action-icon">
            <Icon name="calendar" size={28} />
          </div>
          <div className="action-content">
            <h3>Календарь</h3>
            <p>Отслеживайте дедлайны</p>
          </div>
          <div className="action-arrow">→</div>
        </Link>
      </div>

      {/* Последние задачи */}
      {recentTasks.length > 0 && (
        <div className="recent-tasks-section">
          <h3 className="section-title">
            <Icon name="clock" size={24} style={{ marginRight: '8px' }} />
            Последние задачи
          </h3>
          <div className="recent-tasks-list">
            {recentTasks.map(task => {
              const project = projects?.find(p => p.$id === task.projectId);
              
              return (
                <Link to="/tasks" key={task.$id} className="recent-task-item">
                  <div className="task-info">
                    <span className="task-title">{task.title}</span>
                    {project && (
                      <span className="task-project">{project.title}</span>
                    )}
                  </div>
                  <div className="task-meta">
                    <span className={`task-status status-${task.status}`}>
                      {task.status === 'todo' ? 'К выполнению' : 
                       task.status === 'in_progress' ? 'В работе' : 'Выполнено'}
                    </span>
                    {task.dueDate && (
                      <span className="task-date">
                        <Icon name="calendar" size={14} style={{ marginRight: '4px' }} />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Быстрый старт для новых пользователей */}
      {stats.projectsCount === 0 && stats.tasksCount === 0 && (
        <div className="quick-start-section">
          <h3 className="section-title">
            <Icon name="rocket" size={24} style={{ marginRight: '8px' }} />
            Быстрый старт
          </h3>
          <div className="quick-start-steps">
            <div className="step">
              <div className="step-number">
                <Icon name="project" size={24} />
              </div>
              <div className="step-content">
                <h4>Создайте первый проект</h4>
                <p>Добавьте ваш IT-проект в портфолио</p>
                <Link to="/projects" className="step-link">Создать проект →</Link>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">
                <Icon name="profile" size={24} />
              </div>
              <div className="step-content">
                <h4>Заполните профиль</h4>
                <p>Расскажите о себе и своих навыках</p>
                <Link to="/profile" className="step-link">Перейти в профиль →</Link>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">
                <Icon name="tasks" size={24} />
              </div>
              <div className="step-content">
                <h4>Создайте первую задачу</h4>
                <p>Начните планировать свою работу</p>
                <Link to="/tasks" className="step-link">Создать задачу →</Link>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">
                <Icon name="resume" size={24} />
              </div>
              <div className="step-content">
                <h4>Настройте резюме</h4>
                <p>Подготовьтесь к поиску работы</p>
                <Link to="/resume" className="step-link">Настроить резюме →</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Информация об обновлении */}
      <div className="update-info">
        <Icon name="clock" size={16} style={{ marginRight: '8px' }} />
        <span className="update-label">Последнее обновление:</span>
        <span className="update-date">{new Date().toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}</span>
      </div>
    </div>
  );
};

export default Home;