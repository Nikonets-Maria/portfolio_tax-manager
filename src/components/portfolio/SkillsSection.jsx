// src/components/portfolio/SkillsSection.jsx
import React from 'react';
import SkillBadge from './SkillBadge';
import '../../assets/styles/SkillsSection.css';

const SkillsSection = ({ skills }) => {
  if (!skills || skills.length === 0) return null;

  return (
    <section className="skills-section">
      <h2 className="section-title">Навыки</h2>
      
      <div className="skills-container">
        {skills.map((category, index) => (
          <div key={index} className="skill-category">
            <h3 className="category-title">{category.category}</h3>
            <div className="skills-list">
              {category.items.map((skill, skillIndex) => (
                <SkillBadge 
                  key={skillIndex} 
                  name={typeof skill === 'string' ? skill : skill.name}
                  level={typeof skill === 'string' ? 80 : skill.level}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SkillsSection;