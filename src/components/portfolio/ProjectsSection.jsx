// src/components/portfolio/ProjectsSection.jsx
import React from 'react';
import ProjectCard from './ProjectCard';
import '../../assets/styles/ProjectsSection.css';

const ProjectsSection = ({ projects }) => {
  return (
    <section className="projects-section">
      <h2 className="section-title">Проекты</h2>
      
      {!projects || projects.length === 0 ? (
        <p className="empty-message">Пока нет проектов</p>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
};

export default ProjectsSection;