// src/components/ui/IconText.jsx
import React from 'react';
import Icon from './Icon';
import '../../assets/styles/IconText.css'; // Простой импорт CSS

const IconText = ({ icon, text, size = 16, iconPosition = 'left', className = '' }) => {
  return (
    <span className={`icon-text ${iconPosition} ${className}`}>
      {iconPosition === 'left' && <Icon name={icon} size={size} />}
      <span className="icon-text-content">{text}</span>
      {iconPosition === 'right' && <Icon name={icon} size={size} />}
    </span>
  );
};

export default IconText;