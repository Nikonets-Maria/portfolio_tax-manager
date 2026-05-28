// src/pages/Projects.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import IconText from '../components/ui/IconText';
import '../assets/styles/Projects.css';

function Projects() {
  const { currentUser, projects, createProject, loading } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    technologies: '',
    status: 'in-progress',
    github: '',
    link: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const technologiesArray = formData.technologies
        .split(',')
        .map(tech => tech.trim())
        .filter(tech => tech);

      await createProject({
        userId: currentUser.$id,
        title: formData.title,
        description: formData.description,
        technologies: technologiesArray,
        status: formData.status,
        github: formData.github,
        link: formData.link,
        startDate: new Date().toISOString().split('T')[0],
        progress: 0
      });

      setFormData({
        title: '',
        description: '',
        technologies: '',
        status: 'in-progress',
        github: '',
        link: '',
      });
      setShowForm(false);
    } catch (err) {
      setError('Ошибка при создании проекта: ' + (err.message || 'Неизвестная ошибка'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Фильтрация проектов по поиску
  const filteredProjects = projects?.filter(project => 
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.technologies?.some(tech => tech.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  // Показываем загрузку только если нет данных и не в процессе отправки
  if (!projects && loading) {
    return (
      <div className="projects-page">
        <div className="loading-container">
          <div className="loader"></div>
          <p>Загрузка проектов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="projects-page">
      {/* Заголовок страницы */}
      <div className="page-header">
        <div className="header-content">
          <h1>
            <Icon name="projects" size={32} style={{ marginRight: '12px' }} />
            Мои проекты
          </h1>
          <p className="text-muted">
            Управляйте своими IT-проектами и демонстрируйте их в портфолио
          </p>
        </div>
        <button
          className={`action-button ${showForm ? 'secondary' : 'primary'}`}
          onClick={() => setShowForm(!showForm)}
          disabled={submitting}
        >
          <Icon name={showForm ? 'close' : 'add'} size={18} />
          {showForm ? 'Отмена' : 'Новый проект'}
        </button>
      </div>

      {/* Панель поиска и статистика */}
      <div className="projects-toolbar">
        <div className="search-box">
          <Icon name="search" size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Поиск по названию, описанию или технологиям..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button 
              className="clear-search"
              onClick={() => setSearchTerm('')}
            >
              ×
            </button>
          )}
        </div>
        <div className="stats-badge">
          <Icon name="folder" size={16} />
          <span>Всего: {filteredProjects.length}</span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <Icon name="error" size={18} />
          <span>{error}</span>
          <button className="dismiss-btn" onClick={() => setError('')}>×</button>
        </div>
      )}

      {/* Форма создания нового проекта */}
      {showForm && (
        <div className="form-card">
          <div className="form-header">
            <h3>
              <Icon name="add" size={20} style={{ marginRight: '8px' }} />
              Добавить новый проект
            </h3>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label className="form-label">
                  Название проекта <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                  placeholder="Введите название проекта"
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Описание</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  disabled={submitting}
                  placeholder="Опишите ваш проект..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Технологии</label>
                <input
                  type="text"
                  name="technologies"
                  className="form-input"
                  value={formData.technologies}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB"
                  disabled={submitting}
                />
                <small className="form-hint">Введите через запятую</small>
              </div>

              <div className="form-group">
                <label className="form-label">Статус</label>
                <select
                  name="status"
                  className="form-select"
                  value={formData.status}
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="planned">Запланирован</option>
                  <option value="in-progress">В разработке</option>
                  <option value="completed">Завершен</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Icon name="github" size={16} style={{ marginRight: '6px' }} />
                  GitHub
                </label>
                <input
                  type="url"
                  name="github"
                  className="form-input"
                  value={formData.github}
                  onChange={handleChange}
                  placeholder="https://github.com/username/project"
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Icon name="globe" size={16} style={{ marginRight: '6px' }} />
                  Демо
                </label>
                <input
                  type="url"
                  name="link"
                  className="form-input"
                  value={formData.link}
                  onChange={handleChange}
                  placeholder="https://project-demo.com"
                  disabled={submitting}
                />
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button"
                className="btn btn-outline"
                onClick={() => setShowForm(false)}
                disabled={submitting}
              >
                Отмена
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="loader-small"></span>
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Icon name="save" size={16} style={{ marginRight: '8px' }} />
                    Сохранить проект
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Состояние "нет проектов" */}
      {(!filteredProjects || filteredProjects.length === 0) && !showForm && (
        <div className="empty-state">
          <Icon name="projects" size={64} className="empty-icon" />
          <h3>Пока нет проектов</h3>
          <p>Добавьте ваш первый проект, чтобы начать заполнять портфолио</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
            disabled={submitting}
          >
            <Icon name="add" size={16} style={{ marginRight: '8px' }} />
            Создать первый проект
          </button>
        </div>
      )}

      {/* Сетка проектов */}
      {filteredProjects.length > 0 && (
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <Link 
              to={`/project/${project.$id}`} 
              key={project.$id} 
              className="project-card"
            >
              <div className="project-header">
                <h3 className="project-title">{project.title}</h3>
                <Icon name="folder" size={24} className="project-icon" />
              </div>
              
              <p className="project-description">
                {project.description || 'Нет описания'}
              </p>
              
              {project.technologies && project.technologies.length > 0 && (
                <div className="project-technologies">
                  {project.technologies.map((tech, index) => (
                    <span key={index} className="tech-badge">{tech}</span>
                  ))}
                </div>
              )}
              
              <div className="project-footer">
                <span className={`project-status status-${project.status}`}>
                  {project.status === 'completed' ? 'Завершен' : 
                   project.status === 'in-progress' ? 'В разработке' : 'Запланирован'}
                </span>
                
                <div className="project-meta">
                  {project.github && (
                    <a 
                      href={project.github} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="meta-link"
                    >
                      <Icon name="github" size={16} />
                    </a>
                  )}
                  {project.link && (
                    <a 
                      href={project.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="meta-link"
                    >
                      <Icon name="globe" size={16} />
                    </a>
                  )}
                  <span className="project-date">
                    <Icon name="calendar" size={14} />
                    {new Date(project.$createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Projects;