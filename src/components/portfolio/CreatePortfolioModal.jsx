// src/components/portfolio/CreatePortfolioModal.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import '../../assets/styles/CreatePortfolioModal.css';

const CreatePortfolioModal = ({ isOpen, onClose, onCreatePortfolio }) => {
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    bio: '',
    skills: '',
    github: '',
    linkedin: '',
    telegram: '',
    phone: '',
    location: '',
    website: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Преобразуем навыки в массив
      const skillsArray = formData.skills
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => skill);

      await onCreatePortfolio({
        ...formData,
        skills: skillsArray
      });
      
      setSuccess(true);
      
      // Закрываем модалку после успешного создания
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setCurrentStep(1);
        setFormData({
          name: '',
          title: '',
          bio: '',
          skills: '',
          github: '',
          linkedin: '',
          telegram: '',
          phone: '',
          location: '',
          website: ''
        });
      }, 1500);
      
    } catch (err) {
      setError(err.message || 'Ошибка при создании портфолио');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = (e) => {
    e.preventDefault();
    if (currentStep === 1 && !formData.name) {
      setError('Имя обязательно для заполнения');
      return;
    }
    setError('');
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = (e) => {
    e.preventDefault();
    setError('');
    setCurrentStep(prev => prev - 1);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content create-portfolio-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <Icon name="portfolio" size={24} />
            Создать публичное портфолио
          </h2>
          <button className="modal-close" onClick={onClose} disabled={loading}>
            <Icon name="close" size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Индикатор шагов */}
          <div className="steps-indicator">
            <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
              <span className="step-number">1</span>
              <span className="step-label">Основное</span>
            </div>
            <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
              <span className="step-number">2</span>
              <span className="step-label">О себе</span>
            </div>
            <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
              <span className="step-number">3</span>
              <span className="step-label">Контакты</span>
            </div>
          </div>

          {/* Сообщение об успехе */}
          {success && (
            <div className="alert alert-success">
              <Icon name="success" size={16} />
              <span>Портфолио успешно создано!</span>
            </div>
          )}

          {/* Сообщение об ошибке */}
          {error && (
            <div className="alert alert-error">
              <Icon name="error" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Шаг 1: Основная информация */}
            {currentStep === 1 && (
              <div className="step-content">
                <div className="form-group">
                  <label className="form-label">
                    Имя <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="form-input"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder="Как вас зовут?"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Должность</label>
                  <input
                    type="text"
                    name="title"
                    className="form-input"
                    value={formData.title}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Например: Frontend Developer"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Локация</label>
                  <input
                    type="text"
                    name="location"
                    className="form-input"
                    value={formData.location}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="Город, страна"
                  />
                </div>
              </div>
            )}

            {/* Шаг 2: О себе и навыки */}
            {currentStep === 2 && (
              <div className="step-content">
                <div className="form-group">
                  <label className="form-label">О себе</label>
                  <textarea
                    name="bio"
                    className="form-textarea"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="5"
                    disabled={loading}
                    placeholder="Расскажите о своем опыте, навыках и интересах..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Навыки (через запятую)</label>
                  <input
                    type="text"
                    name="skills"
                    className="form-input"
                    value={formData.skills}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="React, JavaScript, Node.js, Python"
                  />
                  <small className="form-hint">
                    Например: React, TypeScript, Node.js, MongoDB
                  </small>
                </div>
              </div>
            )}

            {/* Шаг 3: Контакты */}
            {currentStep === 3 && (
              <div className="step-content">
                <div className="form-group">
                  <label className="form-label">
                    <Icon name="github" size={14} />
                    GitHub
                  </label>
                  <input
                    type="url"
                    name="github"
                    className="form-input"
                    value={formData.github}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="https://github.com/username"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icon name="team" size={14} />
                    LinkedIn
                  </label>
                  <input
                    type="url"
                    name="linkedin"
                    className="form-input"
                    value={formData.linkedin}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icon name="dialog" size={14} />
                    Telegram
                  </label>
                  <input
                    type="text"
                    name="telegram"
                    className="form-input"
                    value={formData.telegram}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="@username"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icon name="support" size={14} />
                    Телефон
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="+7 (999) 123-45-67"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icon name="globe" size={14} />
                    Сайт
                  </label>
                  <input
                    type="url"
                    name="website"
                    className="form-input"
                    value={formData.website}
                    onChange={handleChange}
                    disabled={loading}
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            )}

            {/* Кнопки навигации */}
            <div className="modal-actions">
              {currentStep > 1 && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={prevStep}
                  disabled={loading}
                >
                  <Icon name="arrow-left" size={16} />
                  Назад
                </button>
              )}
              
              {currentStep < 3 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={nextStep}
                  disabled={loading}
                >
                  Далее
                  <Icon name="arrow-right" size={16} />
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loader-small"></span>
                      Создание...
                    </>
                  ) : (
                    <>
                      <Icon name="save" size={16} />
                      Создать портфолио
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreatePortfolioModal;