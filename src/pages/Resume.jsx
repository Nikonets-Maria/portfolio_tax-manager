// src/pages/Resume.jsx
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

function Resume() {
  const { currentUser, userProfile, updateProfile } = useAppContext();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    summary: userProfile?.bio || '',
    experience: userProfile?.experience || [],
    education: userProfile?.education || [],
    certifications: userProfile?.certifications?.join(', ') || '',
    languages: userProfile?.languages?.join(', ') || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await updateProfile(currentUser.$id, {
        bio: formData.summary,
        experience: formData.experience,
        education: formData.education,
        certifications: formData.certifications.split(',').map(c => c.trim()).filter(c => c),
        languages: formData.languages.split(',').map(l => l.trim()).filter(l => l),
      });
      setIsEditing(false);
      alert('Резюме обновлено!');
    } catch (error) {
      alert('Ошибка при обновлении резюме');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (!currentUser) return null;

  return (
    <div className="resume-page">
      <div className="flex justify-between items-center mb-4">
        <h2>Мое резюме</h2>
        <button
          className="btn btn-secondary"
          onClick={() => setIsEditing(!isEditing)}
          disabled={loading}
        >
          {isEditing ? 'Отменить' : 'Редактировать'}
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="card">
          <h3>Редактировать резюме</h3>
          
          <div className="form-group">
            <label className="form-label">Краткое описание</label>
            <textarea
              name="summary"
              className="form-textarea"
              value={formData.summary}
              onChange={handleChange}
              rows="4"
              placeholder="Опишите ваш опыт и специализацию..."
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Сертификаты (через запятую)</label>
            <input
              type="text"
              name="certifications"
              className="form-input"
              value={formData.certifications}
              onChange={handleChange}
              placeholder="AWS Certified, React Developer Certificate..."
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Языки (через запятую)</label>
            <input
              type="text"
              name="languages"
              className="form-input"
              value={formData.languages}
              onChange={handleChange}
              placeholder="Русский (родной), Английский (B2)..."
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Сохранение...' : 'Сохранить резюме'}
          </button>
        </form>
      ) : (
        <div className="card">
          <div className="resume-header mb-4">
            <h1>{userProfile?.name || currentUser.name}</h1>
            <p className="text-muted">{currentUser.email}</p>
            {userProfile?.bio && (
              <div className="mt-3">
                <h3>О себе</h3>
                <p>{userProfile.bio}</p>
              </div>
            )}
          </div>

          {userProfile?.skills && userProfile.skills.length > 0 && (
            <div className="mb-4">
              <h3>Навыки</h3>
              <div className="flex flex-wrap gap-2">
                {userProfile.skills.map((skill, index) => (
                  <span key={index} className="badge">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {userProfile?.certifications && userProfile.certifications.length > 0 && (
            <div className="mb-4">
              <h3>Сертификаты</h3>
              <ul>
                {userProfile.certifications.map((cert, index) => (
                  <li key={index}>{cert}</li>
                ))}
              </ul>
            </div>
          )}

          {userProfile?.languages && userProfile.languages.length > 0 && (
            <div className="mb-4">
              <h3>Языки</h3>
              <ul>
                {userProfile.languages.map((lang, index) => (
                  <li key={index}>{lang}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="text-muted mt-4">
            <small>Обновлено: {new Date().toLocaleDateString()}</small>
          </div>
        </div>
      )}

      <div className="card mt-4">
        <h3>Экспорт резюме</h3>
        <p>Скоро будет доступен экспорт резюме в PDF и других форматах</p>
        <div className="flex gap-3 mt-3">
          <button className="btn btn-outline" disabled>
            📄 PDF (скоро)
          </button>
          <button className="btn btn-outline" disabled>
            📝 DOCX (скоро)
          </button>
        </div>
      </div>
    </div>
  );
}

export default Resume;