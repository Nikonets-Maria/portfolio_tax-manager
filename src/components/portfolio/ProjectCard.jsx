// src/components/portfolio/ProjectCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import '../../assets/styles/ProjectCard.css';

const ProjectCard = ({ project }) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(`/project/${project.id || project.$id}`);
  };

  const handleLinkClick = (e, url) => {
    e.stopPropagation(); // Останавливаем всплытие, чтобы не сработал handleCardClick
    window.open(url, '_blank', 'noopener noreferrer');
  };

  // Определяем статус проекта для отображения
  const getStatusInfo = () => {
    switch (project.status) {
      case 'completed':
        return { label: 'Завершен', className: 'status-completed' };
      case 'in-progress':
        return { label: 'В разработке', className: 'status-in-progress' };
      default:
        return { label: 'Запланирован', className: 'status-planned' };
    }
  };

  const status = getStatusInfo();

  return (
    <div className="project-card" onClick={handleCardClick}>
      {/* Изображение проекта */}
      <div className="project-image">
        {project.image ? (
          <img src={project.image} alt={project.title} loading="lazy" />
        ) : (
          <div className="project-image-placeholder">
            <Icon name="projects" size={48} />
          </div>
        )}
      </div>
      
      {/* Контент */}
      <div className="project-content">
        <div className="project-header">
          <h3 className="project-title">{project.title}</h3>
          <span className={`project-status-badge ${status.className}`}>
            {status.label}
          </span>
        </div>
        
        <p className="project-description">{project.description}</p>
        
        {/* Технологии */}
        {project.technologies && project.technologies.length > 0 && (
          <div className="project-technologies">
            {project.technologies.map((tech, index) => (
              <span key={index} className="tech-badge">
                {tech}
              </span>
            ))}
          </div>
        )}
        
        {/* Прогресс (если есть) */}
        {project.progress !== undefined && (
          <div className="project-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${project.progress}%` }}
              />
            </div>
            <span className="progress-text">{project.progress}%</span>
          </div>
        )}
        
        {/* Ссылки и дата */}
        <div className="project-footer">
          <div className="project-links">
            {project.github && (
              <button 
                onClick={(e) => handleLinkClick(e, project.github)}
                className="project-link"
                title="GitHub репозиторий"
              >
                <Icon name="github" size={16} />
              </button>
            )}
            {project.link && (
              <button 
                onClick={(e) => handleLinkClick(e, project.link)}
                className="project-link"
                title="Демо проекта"
              >
                <Icon name="globe" size={16} />
              </button>
            )}
          </div>
          
          {project.createdAt && (
            <span className="project-date">
              <Icon name="calendar" size={12} />
              {new Date(project.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;