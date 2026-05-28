// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import '../assets/styles//Profile.css';

const Profile = () => {
  const { currentUser, userProfile, updateProfile } = useAppContext();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    github: '',
    linkedin: '',
    telegram: '',
    phone: '',
    skills: '',
    location: '',
    website: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(null);

  // Обновляем форму при изменении userProfile
  useEffect(() => {
    if (userProfile) {
      setFormData({
        name: userProfile.name || currentUser?.name || '',
        bio: userProfile.bio || '',
        github: userProfile.github || '',
        linkedin: userProfile.linkedin || '',
        telegram: userProfile.telegram || '',
        phone: userProfile.phone || '',
        skills: userProfile.skills?.join(', ') || '',
        location: userProfile.location || '',
        website: userProfile.website || ''
      });
    }
  }, [userProfile, currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!formData.name.trim()) {
      setError('Имя обязательно для заполнения');
      setLoading(false);
      return;
    }

    try {
      // Подготавливаем данные для отправки
      const updatedData = {
        name: formData.name.trim(),
        bio: formData.bio.trim() || '',
        github: formData.github.trim() || '',
        linkedin: formData.linkedin.trim() || '',
        telegram: formData.telegram.trim() || '',
        phone: formData.phone.trim() || '',
        location: formData.location.trim() || '',
        website: formData.website.trim() || '',
        skills: formData.skills
          .split(',')
          .map(skill => skill.trim())
          .filter(skill => skill.length > 0)
      };

      // Если есть preview аватара, добавляем его
      if (avatarPreview) {
        updatedData.avatar = avatarPreview;
      }

      await updateProfile(currentUser.$id, updatedData);
      
      setSuccess('Профиль успешно обновлен');
      setIsEditing(false);
      setAvatarPreview(null);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Ошибка при обновлении профиля: ' + (err.message || 'Неизвестная ошибка'));
      console.error('Profile update error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Проверяем размер файла (макс 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Файл слишком большой. Максимальный размер 5MB');
        return;
      }
      
      // Проверяем тип файла
      if (!file.type.startsWith('image/')) {
        setError('Пожалуйста, выберите изображение');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.onerror = () => {
        setError('Ошибка при загрузке файла');
      };
      reader.readAsDataURL(file);
    }
  };

  const getInitials = () => {
    const name = userProfile?.name || currentUser?.name || 'User';
    return name.charAt(0).toUpperCase();
  };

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

  if (!currentUser) {
    return (
      <div className="profile-page">
        <LoadingSpinner text="Загрузка профиля..." />
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Шапка профиля */}
      <div className="profile-header">
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar" className="avatar-image" />
            ) : userProfile?.avatar ? (
              <img src={userProfile.avatar} alt="Avatar" className="avatar-image" />
            ) : (
              <div className="avatar-placeholder">
                {getInitials()}
              </div>
            )}
          </div>
          {isEditing && (
            <div className="avatar-upload">
              <label htmlFor="avatar-upload" className="btn btn-outline btn-small">
                <Icon name="upload" size={14} />
                Загрузить фото
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleAvatarChange}
                style={{ display: 'none' }}
              />
            </div>
          )}
        </div>
        
        <div className="profile-title">
          <h1>{userProfile?.name || currentUser.name}</h1>
          <p className="profile-email">{currentUser.email}</p>
          {userProfile?.location && (
            <p className="profile-location">
              <Icon name="target" size={14} />
              {userProfile.location}
            </p>
          )}
        </div>

        <button
          className={`btn ${isEditing ? 'btn-outline' : 'btn-primary'} profile-edit-btn`}
          onClick={() => {
            setIsEditing(!isEditing);
            setError('');
            setSuccess('');
            setAvatarPreview(null);
          }}
          disabled={loading}
        >
          <Icon name={isEditing ? 'close' : 'edit'} size={16} />
          {isEditing ? 'Отменить' : 'Редактировать профиль'}
        </button>
      </div>

      {/* Уведомления */}
      {error && (
        <div className="alert alert-error">
          <Icon name="error" size={18} />
          <span>{error}</span>
          <button className="dismiss-btn" onClick={() => setError('')}>×</button>
        </div>
      )}
      
      {success && (
        <div className="alert alert-success">
          <Icon name="success" size={18} />
          <span>{success}</span>
          <button className="dismiss-btn" onClick={() => setSuccess('')}>×</button>
        </div>
      )}

      <div className="profile-content">
        {isEditing ? (
          /* Режим редактирования */
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-section">
              <h3 className="section-title">
                <Icon name="profile" size={20} />
                Основная информация
              </h3>
              
              <div className="form-grid">
                <div className="form-group full-width">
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
                    placeholder="Введите ваше имя"
                  />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">О себе</label>
                  <textarea
                    name="bio"
                    className="form-textarea"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="4"
                    disabled={loading}
                    placeholder="Расскажите о себе, вашем опыте и интересах..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <Icon name="target" size={14} />
                    Локация
                  </label>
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
            </div>

            <div className="form-section">
              <h3 className="section-title">
                <Icon name="team" size={20} />
                Социальные сети
              </h3>
              
              <div className="form-grid">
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
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">
                <Icon name="target" size={20} />
                Навыки
              </h3>
              
              <div className="form-group">
                <label className="form-label">Навыки (через запятую)</label>
                <input
                  type="text"
                  name="skills"
                  className="form-input"
                  value={formData.skills}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="React, JavaScript, TypeScript, CSS"
                />
                <small className="form-hint">
                  Введите навыки через запятую. Например: React, Node.js, Python
                </small>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loader-small"></span>
                    Сохранение...
                  </>
                ) : (
                  <>
                    <Icon name="save" size={16} />
                    Сохранить изменения
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Режим просмотра */
          <div className="profile-view">
            {/* Основная информация */}
            {(userProfile?.bio || userProfile?.location || userProfile?.website) && (
              <div className="info-card">
                <h3 className="card-title">
                  <Icon name="profile" size={20} />
                  Основная информация
                </h3>
                
                {userProfile?.bio && (
                  <p className="profile-bio">{userProfile.bio}</p>
                )}

                {(userProfile?.location || userProfile?.website) && (
                  <div className="info-grid">
                    {userProfile.location && (
                      <div className="info-item">
                        <Icon name="target" size={16} />
                        <span>{userProfile.location}</span>
                      </div>
                    )}
                    {userProfile.website && (
                      <div className="info-item">
                        <Icon name="globe" size={16} />
                        <a 
                          href={userProfile.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {userProfile.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Навыки */}
            {userProfile?.skills && userProfile.skills.length > 0 && (
              <div className="info-card">
                <h3 className="card-title">
                  <Icon name="target" size={20} />
                  Навыки
                </h3>
                <div className="skills-list">
                  {userProfile.skills.map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Контакты */}
            {(userProfile?.github || userProfile?.linkedin || userProfile?.telegram || userProfile?.phone) && (
              <div className="info-card">
                <h3 className="card-title">
                  <Icon name="team" size={20} />
                  Контакты
                </h3>
                <div className="contacts-list">
                  {userProfile.github && (
                    <a 
                      href={userProfile.github} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="contact-item"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icon name="github" size={18} />
                      <span>GitHub</span>
                      <span className="contact-value">
                        {userProfile.github.replace('https://github.com/', '')}
                      </span>
                    </a>
                  )}
                  
                  {userProfile.linkedin && (
                    <a 
                      href={userProfile.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="contact-item"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icon name="team" size={18} />
                      <span>LinkedIn</span>
                      <span className="contact-value">
                        {userProfile.linkedin.split('/').pop() || 'Профиль'}
                      </span>
                    </a>
                  )}
                  
                  {userProfile.telegram && (
                    <a 
                      href={`https://t.me/${userProfile.telegram.replace('@', '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="contact-item"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icon name="dialog" size={18} />
                      <span>Telegram</span>
                      <span className="contact-value">{userProfile.telegram}</span>
                    </a>
                  )}
                  
                  {userProfile.phone && (
                    <a 
                      href={`tel:${userProfile.phone.replace(/[^0-9+]/g, '')}`} 
                      className="contact-item"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Icon name="support" size={18} />
                      <span>Телефон</span>
                      <span className="contact-value">{userProfile.phone}</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Информация о пользователе */}
            <div className="info-card user-meta">
              <div className="meta-item">
                <Icon name="calendar" size={16} />
                <span>Аккаунт создан: {formatDate(currentUser.$createdAt)}</span>
              </div>
              {currentUser.emailVerification && (
                <div className="meta-item">
                  <Icon name="success" size={16} />
                  <span>Email подтвержден</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;