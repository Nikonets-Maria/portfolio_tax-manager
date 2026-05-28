// src/pages/Dashboard.jsx
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import '../assets/styles//Dashboard.css';

const Dashboard = () => {
  const { currentUser, userProfile, projects, tasks, loading } = useAppContext();

  // Мемоизированная статистика для избежания лишних вычислений
  const stats = useMemo(() => {
    const tasksArray = tasks || [];
    const projectsArray = projects || [];
    
    return {
      totalProjects: projectsArray.length,
      totalTasks: tasksArray.length,
      completedTasks: tasksArray.filter(t => t.status === 'done').length,
      inProgressTasks: tasksArray.filter(t => t.status === 'in_progress').length,
      todoTasks: tasksArray.filter(t => t.status === 'todo').length,
      highPriorityTasks: tasksArray.filter(t => t.priority === 'high').length,
      mediumPriorityTasks: tasksArray.filter(t => t.priority === 'medium').length,
      lowPriorityTasks: tasksArray.filter(t => t.priority === 'low').length,
      
      // Процент выполнения
      completionRate: tasksArray.length > 0 
        ? Math.round((tasksArray.filter(t => t.status === 'done').length / tasksArray.length) * 100)
        : 0
    };
  }, [tasks, projects]);

  // Группировка задач по проектам для графика
  const tasksByProject = useMemo(() => {
    const projectMap = new Map();
    
    tasks?.forEach(task => {
      const projectId = task.projectId || 'no-project';
      const count = projectMap.get(projectId) || { total: 0, done: 0 };
      count.total += 1;
      if (task.status === 'done') count.done += 1;
      projectMap.set(projectId, count);
    });
    
    return Array.from(projectMap.entries()).map(([projectId, counts]) => ({
      projectId,
      projectName: projectId === 'no-project' 
        ? 'Без проекта' 
        : projects?.find(p => p.$id === projectId)?.title || 'Неизвестный проект',
      total: counts.total,
      done: counts.done,
      percentage: Math.round((counts.done / counts.total) * 100) || 0
    })).sort((a, b) => b.percentage - a.percentage);
  }, [tasks, projects]);

  // Последние 5 задач
  const recentTasks = useMemo(() => {
    return tasks
      ?.filter(t => t.status !== 'done')
      ?.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      ?.slice(0, 5) || [];
  }, [tasks]);

  // Активные проекты с прогрессом
  const activeProjects = useMemo(() => {
    return projects
      ?.filter(p => p.status !== 'completed')
      ?.sort((a, b) => (b.progress || 0) - (a.progress || 0))
      ?.slice(0, 5) || [];
  }, [projects]);

  // Получение цвета для приоритета
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--priority-high)';
      case 'medium': return 'var(--priority-medium)';
      case 'low': return 'var(--priority-low)';
      default: return 'var(--status-todo)';
    }
  };

  // Получение иконки для статуса
  const getStatusIcon = (status) => {
    switch (status) {
      case 'todo': return 'clock';
      case 'in_progress': return 'progress';
      case 'done': return 'success';
      default: return 'tasks';
    }
  };

  // Форматирование даты
  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <LoadingSpinner size="large" text="Загрузка данных..." />
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Приветственный блок */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            <Icon name="user" size={32} />
            Добро пожаловать, <span className="user-name">{userProfile?.name || currentUser?.name}!</span>
          </h1>
          <p className="dashboard-subtitle">
            <Icon name="clock" size={16} />
            Вот что происходит с вашими проектами сегодня
          </p>
        </div>
        <div className="header-actions">
          <Link to="/tasks" className="action-button primary">
            <Icon name="add" size={18} />
            Новая задача
          </Link>
          <Link to="/projects" className="action-button secondary">
            <Icon name="folder" size={18} />
            Новый проект
          </Link>
        </div>
      </div>

      {/* Ключевые показатели */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon projects">
            <Icon name="projects" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalProjects}</span>
            <span className="stat-label">Всего проектов</span>
          </div>
          <div className="stat-trend">
            <Icon name="growth" size={12} />
            <span>{stats.totalProjects > 0 ? Math.round((stats.totalProjects / 10) * 100) : 0}%</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon tasks">
            <Icon name="tasks" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalTasks}</span>
            <span className="stat-label">Всего задач</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <Icon name="success" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.completedTasks}</span>
            <span className="stat-label">Выполнено</span>
          </div>
          <div className="stat-progress">
            <div className="progress-ring">
              <svg viewBox="0 0 36 36" className="progress-circle">
                <path
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--color-parchment-dark)"
                  strokeWidth="3"
                />
                <path
                  d="M18 2.0845
                    a 15.9155 15.9155 0 0 1 0 31.831
                    a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="var(--color-green-medium)"
                  strokeWidth="3"
                  strokeDasharray={`${stats.completionRate}, 100`}
                  className="progress-circle-fill"
                />
              </svg>
              <span className="progress-text">{stats.completionRate}%</span>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon priority">
            <Icon name="target" size={32} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.highPriorityTasks}</span>
            <span className="stat-label">Высокий приоритет</span>
          </div>
        </div>
      </div>

      {/* Диаграмма распределения задач */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">
            <Icon name="pieChart" size={24} />
            Распределение задач по статусам
          </h3>
          <div className="distribution-chart">
            {stats.totalTasks > 0 ? (
              <>
                <div className="chart-bars">
                  <div className="chart-bar-item">
                    <span className="bar-label">
                      <Icon name="clock" size={14} />
                      К выполнению
                    </span>
                    <div className="bar-container">
                      <div 
                        className="bar-fill todo"
                        style={{ width: `${(stats.todoTasks / stats.totalTasks) * 100}%` }}
                      >
                        <span className="bar-value">{stats.todoTasks}</span>
                      </div>
                    </div>
                  </div>
                  <div className="chart-bar-item">
                    <span className="bar-label">
                      <Icon name="progress" size={14} />
                      В работе
                    </span>
                    <div className="bar-container">
                      <div 
                        className="bar-fill progress"
                        style={{ width: `${(stats.inProgressTasks / stats.totalTasks) * 100}%` }}
                      >
                        <span className="bar-value">{stats.inProgressTasks}</span>
                      </div>
                    </div>
                  </div>
                  <div className="chart-bar-item">
                    <span className="bar-label">
                      <Icon name="success" size={14} />
                      Выполнено
                    </span>
                    <div className="bar-container">
                      <div 
                        className="bar-fill done"
                        style={{ width: `${(stats.completedTasks / stats.totalTasks) * 100}%` }}
                      >
                        <span className="bar-value">{stats.completedTasks}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="chart-legend">
                  <div className="legend-item">
                    <span className="legend-color todo"></span>
                    <Icon name="clock" size={12} />
                    <span>К выполнению</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color progress"></span>
                    <Icon name="progress" size={12} />
                    <span>В работе</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color done"></span>
                    <Icon name="success" size={12} />
                    <span>Выполнено</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="no-data">
                <Icon name="analysis" size={48} />
                <p>Нет данных для отображения</p>
              </div>
            )}
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">
            <Icon name="analysis" size={24} />
            Приоритеты задач
          </h3>
          <div className="priority-chart">
            {stats.totalTasks > 0 ? (
              <>
                <div className="pie-chart">
                  <svg viewBox="0 0 100 100" className="pie-svg">
                    {/* Низкий приоритет */}
                    {stats.lowPriorityTasks > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="var(--priority-low)"
                        strokeWidth="20"
                        strokeDasharray={`${(stats.lowPriorityTasks / stats.totalTasks) * 251.2} 251.2`}
                        strokeDashoffset="0"
                        transform="rotate(-90 50 50)"
                        className="pie-segment"
                      />
                    )}
                    {/* Средний приоритет */}
                    {stats.mediumPriorityTasks > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="var(--priority-medium)"
                        strokeWidth="20"
                        strokeDasharray={`${(stats.mediumPriorityTasks / stats.totalTasks) * 251.2} 251.2`}
                        strokeDashoffset={-((stats.lowPriorityTasks / stats.totalTasks) * 251.2)}
                        transform="rotate(-90 50 50)"
                        className="pie-segment"
                      />
                    )}
                    {/* Высокий приоритет */}
                    {stats.highPriorityTasks > 0 && (
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        stroke="var(--priority-high)"
                        strokeWidth="20"
                        strokeDasharray={`${(stats.highPriorityTasks / stats.totalTasks) * 251.2} 251.2`}
                        strokeDashoffset={-(((stats.lowPriorityTasks + stats.mediumPriorityTasks) / stats.totalTasks) * 251.2)}
                        transform="rotate(-90 50 50)"
                        className="pie-segment"
                      />
                    )}
                  </svg>
                </div>
                <div className="priority-legend">
                  <div className="legend-item">
                    <span className="legend-color low"></span>
                    <Icon name="low" size={12} />
                    <span>Низкий ({stats.lowPriorityTasks})</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color medium"></span>
                    <Icon name="medium" size={12} />
                    <span>Средний ({stats.mediumPriorityTasks})</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-color high"></span>
                    <Icon name="high" size={12} />
                    <span>Высокий ({stats.highPriorityTasks})</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="no-data">
                <Icon name="analysis" size={48} />
                <p>Нет данных для отображения</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Задачи по проектам */}
      {tasksByProject.length > 0 && (
        <div className="card">
          <h3 className="card-title">
            <Icon name="diagram" size={24} />
            Прогресс по проектам
          </h3>
          <div className="projects-progress">
            {tasksByProject.map(item => (
              <div key={item.projectId} className="project-progress-item">
                <div className="project-info">
                  <span className="project-name">
                    <Icon name="folder" size={16} />
                    {item.projectName}
                  </span>
                  <span className="project-stats">
                    <Icon name="tasks" size={12} />
                    {item.done}/{item.total} задач
                  </span>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill"
                    style={{ width: `${item.percentage}%` }}
                  >
                    <span className="progress-percentage">
                      <Icon name="target" size={12} />
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Две колонки: ближайшие задачи и активные проекты */}
      <div className="grid-2">
        {/* Ближайшие задачи */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Icon name="clock" size={24} />
              Ближайшие задачи
            </h3>
            <Link to="/tasks" className="card-link">
              Все задачи
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          {recentTasks.length > 0 ? (
            <div className="tasks-list">
              {recentTasks.map(task => {
                const project = projects?.find(p => p.$id === task.projectId);
                const priorityColor = getPriorityColor(task.priority);
                
                return (
                  <Link to="/tasks" key={task.$id} className="task-item">
                    <div className="task-status-icon">
                      <Icon name={getStatusIcon(task.status)} size={20} />
                    </div>
                    <div className="task-details">
                      <span className="task-title">{task.title}</span>
                      {project && (
                        <span className="task-project">
                          <Icon name="folder" size={12} />
                          {project.title}
                        </span>
                      )}
                    </div>
                    <div className="task-meta">
                      <span className="task-priority" style={{ color: priorityColor }}>
                        <Icon name={task.priority} size={14} />
                        {task.priority === 'high' ? 'Высокий' : 
                         task.priority === 'medium' ? 'Средний' : 'Низкий'}
                      </span>
                      {task.dueDate && (
                        <span className="task-due-date">
                          <Icon name="calendar" size={14} />
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="no-data">
              <Icon name="tasks" size={48} />
              <p>Нет предстоящих задач</p>
            </div>
          )}
        </div>

        {/* Активные проекты */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Icon name="projects" size={24} />
              Активные проекты
            </h3>
            <Link to="/projects" className="card-link">
              Все проекты
              <Icon name="arrow" size={16} />
            </Link>
          </div>
          {activeProjects.length > 0 ? (
            <div className="projects-list">
              {activeProjects.map(project => (
                <Link to={`/project/${project.$id}`} key={project.$id} className="project-item">
                  <div className="project-header">
                    <span className="project-title">
                      <Icon name="folder" size={16} />
                      {project.title}
                    </span>
                    <span className="project-status" data-status={project.status}>
                      <Icon name={getStatusIcon(project.status)} size={12} />
                      {project.status === 'in-progress' ? 'В разработке' : 
                       project.status === 'planned' ? 'Запланирован' : 'Завершен'}
                    </span>
                  </div>
                  <div className="project-progress">
                    <div className="progress-bar-container">
                      <div 
                        className="progress-bar-fill"
                        style={{ width: `${project.progress || 0}%` }}
                      />
                    </div>
                    <span className="progress-value">
                      <Icon name="target" size={12} />
                      {project.progress || 0}%
                    </span>
                  </div>
                  <div className="project-meta">
                    <span className="project-tasks">
                      <Icon name="tasks" size={12} />
                      Задач: {tasks?.filter(t => t.projectId === project.$id).length || 0}
                    </span>
                    <span className="project-date">
                      <Icon name="calendar" size={12} />
                      {formatDate(project.$createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="no-data">
              <Icon name="projects" size={48} />
              <p>Нет активных проектов</p>
            </div>
          )}
        </div>
      </div>

      {/* Информация о времени */}
      <div className="time-info">
        <Icon name="clock" size={16} />
        <span className="time-label">Последнее обновление:</span>
        <span className="time-value">
          {new Date().toLocaleString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
      </div>
    </div>
  );
};

export default Dashboard;