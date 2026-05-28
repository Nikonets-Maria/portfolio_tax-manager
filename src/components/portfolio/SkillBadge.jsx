// src/components/portfolio/SkillBadge.jsx
import React from 'react';
import '../../assets/styles/SkillBadge.css';

const SkillBadge = ({ name, level, showLevel = true }) => {
  return (
    <div className="skill-badge">
      <span className="skill-name">{name}</span>
      {showLevel && level && (
        <div className="skill-level">
          <div 
            className="skill-level-fill" 
            style={{ width: `${level}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default SkillBadge;