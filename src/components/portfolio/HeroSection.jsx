// src/components/portfolio/HeroSection.jsx
import React from 'react';
import Icon from '../ui/Icon';
import '../../assets/styles/HeroSection.css';

const HeroSection = ({ user }) => {
  const handleContactClick = () => {
    // Здесь можно добавить логику для открытия формы связи
    if (user.email) {
      window.location.href = `mailto:${user.email}`;
    }
  };

  const handleDownloadResume = () => {
    // Здесь можно добавить логику для скачивания резюме
    console.log('Download resume');
  };

  return (
    <section className="hero-section">
      <div className="hero-background">
        <div className="hero-background-circle circle-1"></div>
        <div className="hero-background-circle circle-2"></div>
        <div className="hero-background-circle circle-3"></div>
      </div>
      
      <div className="hero-content">
        <div className="hero-avatar-wrapper">
          <div className="hero-avatar">
            {user.avatar ? (
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="avatar-image"
                loading="lazy"
              />
            ) : (
              <div className="avatar-placeholder">
                {user.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>
        </div>
        
        <div className="hero-text">
          <h1 className="hero-name">{user.name || 'Иван Петров'}</h1>
          <h2 className="hero-title">{user.title || 'Frontend Developer'}</h2>
          
          {user.bio && (
            <p className="hero-bio">{user.bio}</p>
          )}
          
          {user.location && (
            <div className="hero-location">
              <Icon name="target" size={16} />
              <span>{user.location}</span>
            </div>
          )}
        </div>
        
        <div className="hero-actions">
          <button 
            className="btn btn-primary hero-btn"
            onClick={handleContactClick}
          >
            <Icon name="send" size={16} />
            <span>Связаться</span>
          </button>
          
          <button 
            className="btn btn-outline hero-btn"
            onClick={handleDownloadResume}
          >
            <Icon name="download" size={16} />
            <span>Скачать резюме</span>
          </button>
        </div>

        <div className="hero-social">
          {user.github && (
            <a 
              href={user.github} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-link"
              title="GitHub"
            >
              <Icon name="github" size={20} />
            </a>
          )}
          
          {user.linkedin && (
            <a 
              href={user.linkedin} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-link"
              title="LinkedIn"
            >
              <Icon name="team" size={20} />
            </a>
          )}
          
          {user.telegram && (
            <a 
              href={`https://t.me/${user.telegram.replace('@', '')}`} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="social-link"
              title="Telegram"
            >
              <Icon name="dialog" size={20} />
            </a>
          )}
          
          {user.email && (
            <a 
              href={`mailto:${user.email}`} 
              className="social-link"
              title="Email"
            >
              <Icon name="send" size={20} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;