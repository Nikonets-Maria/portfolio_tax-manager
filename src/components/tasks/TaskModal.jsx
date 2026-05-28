// src/components/tasks/TaskModal.jsx
import React, { useState, useEffect } from 'react';
import '../../assets/styles/TaskModal.css';

const TaskModal = ({ isOpen, onClose, onSave, projects = [], initialData = null }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    priority: 'medium',
    status: 'todo',
    dueDate: '',
    tags: [],
    attachments: []
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  // Заполнение формы при редактировании
  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        projectId: initialData.projectId || '',
        priority: initialData.priority || 'medium',
        status: initialData.status || 'todo',
        dueDate: initialData.dueDate ? new Date(initialData.dueDate).toISOString().split('T')[0] : '',
        tags: initialData.tags || [],
        attachments: initialData.attachments || []
      });
    } else {
      // Сброс формы для новой задачи
      setFormData({
        title: '',
        description: '',
        projectId: '',
        priority: 'medium',
        status: 'todo',
        dueDate: '',
        tags: [],
        attachments: []
      });
    }
    setErrors({});
    setTouched({});
  }, [initialData, isOpen]);

  // Валидация полей
  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        if (!value || !value.trim()) return 'Название задачи обязательно';
        if (value.length > 150) return 'Максимум 150 символов';
        return '';
      
      case 'dueDate':
        if (!value) return 'Укажите срок выполнения';
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate < today) return 'Дата не может быть в прошлом';
        return '';
      
      case 'projectId':
        // projectId больше не обязателен, но если выбран, должен быть валидным
        if (value && !projects.find(p => p.$id === value)) {
          return 'Выберите существующий проект';
        }
        return '';
      
      default:
        return '';
    }
  };

  // Валидация всей формы
  const validateForm = () => {
    const newErrors = {
      title: validateField('title', formData.title),
      dueDate: validateField('dueDate', formData.dueDate),
      projectId: validateField('projectId', formData.projectId)
    };
    
    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  // Обработчик изменения поля с валидацией
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Валидируем поле
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Обработчик потери фокуса
  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  // Обработчик отправки формы
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Помечаем все поля как "тронутые" для показа ошибок
    setTouched({
      title: true,
      dueDate: true,
      projectId: true
    });
    
    if (validateForm()) {
      // Отправляем данные, заменяя пустой projectId на null
      onSave({
        ...formData,
        projectId: formData.projectId || null,
        id: initialData?.id || Date.now().toString(),
        createdAt: initialData?.createdAt || new Date().toISOString()
      });
      onClose();
    }
  };

  // Обработчик добавления тега
  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!formData.tags.includes(tagInput.trim())) {
        setFormData({
          ...formData,
          tags: [...formData.tags, tagInput.trim()]
        });
      }
      setTagInput('');
    }
  };

  // Обработчик удаления тега
  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  // Обработчик загрузки файлов
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter(file => {
      const isValid = file.size <= 5 * 1024 * 1024; // 5MB
      const isAllowedType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
      return isValid && isAllowedType;
    });

    const newAttachments = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    }));

    setFormData({
      ...formData,
      attachments: [...formData.attachments, ...newAttachments]
    });
  };

  // Обработчик drag & drop
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFiles = files.filter(file => {
      const isValid = file.size <= 5 * 1024 * 1024;
      const isAllowedType = ['image/jpeg', 'image/png', 'application/pdf'].includes(file.type);
      return isValid && isAllowedType;
    });

    const newAttachments = validFiles.map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    }));

    setFormData({
      ...formData,
      attachments: [...formData.attachments, ...newAttachments]
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemoveAttachment = (attachmentId) => {
    setFormData({
      ...formData,
      attachments: formData.attachments.filter(a => a.id !== attachmentId)
    });
  };

  if (!isOpen) return null;

  // Форматирование размера файла
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // Проверка, можно ли отправить форму
  const isFormValid = () => {
    return formData.title.trim() && formData.dueDate;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content task-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialData ? 'Редактировать задачу' : 'Создание новой задачи'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          {/* Название задачи - обязательно */}
          <div className="form-group">
            <label className="form-label">
              Название задачи <span className="required">*</span>
            </label>
            <input
              type="text"
              name="title"
              className={`form-input ${touched.title && errors.title ? 'error' : ''}`}
              value={formData.title}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Введите название задачи (макс. 150 символов)..."
              maxLength="150"
            />
            <div className="input-footer">
              <span className="char-count">{formData.title.length}/150</span>
              {touched.title && errors.title && 
                <span className="error-message">{errors.title}</span>
              }
            </div>
          </div>

          {/* Две колонки: Проект и Приоритет */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Проект
                <span className="optional-hint"> (необязательно)</span>
              </label>
              <select
                name="projectId"
                className={`form-select ${touched.projectId && errors.projectId ? 'error' : ''}`}
                value={formData.projectId}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                <option value="">Без проекта</option>
                {projects.map(project => (
                  <option key={project.$id} value={project.$id}>
                    {project.title}
                  </option>
                ))}
              </select>
              {touched.projectId && errors.projectId && 
                <span className="error-message">{errors.projectId}</span>
              }
            </div>

            <div className="form-group">
              <label className="form-label">Приоритет</label>
              <div className="priority-selector">
                <label className={`priority-option ${formData.priority === 'low' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="priority"
                    value="low"
                    checked={formData.priority === 'low'}
                    onChange={handleChange}
                  />
                  <span className="priority-dot low"></span>
                  <span>Низкий</span>
                </label>
                <label className={`priority-option ${formData.priority === 'medium' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="priority"
                    value="medium"
                    checked={formData.priority === 'medium'}
                    onChange={handleChange}
                  />
                  <span className="priority-dot medium"></span>
                  <span>Средний</span>
                </label>
                <label className={`priority-option ${formData.priority === 'high' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="priority"
                    value="high"
                    checked={formData.priority === 'high'}
                    onChange={handleChange}
                  />
                  <span className="priority-dot high"></span>
                  <span>Высокий</span>
                </label>
              </div>
            </div>
          </div>

          {/* Вторая строка: Срок и Статус */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Срок выполнения <span className="required">*</span>
              </label>
              <input
                type="date"
                name="dueDate"
                className={`form-input ${touched.dueDate && errors.dueDate ? 'error' : ''}`}
                value={formData.dueDate}
                onChange={handleChange}
                onBlur={handleBlur}
                min={new Date().toISOString().split('T')[0]}
              />
              {touched.dueDate && errors.dueDate && 
                <span className="error-message">{errors.dueDate}</span>
              }
            </div>

            <div className="form-group">
              <label className="form-label">Статус</label>
              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="todo">К выполнению</option>
                <option value="in_progress">В работе</option>
                <option value="done">Выполнено</option>
              </select>
            </div>
          </div>

          {/* Описание */}
          <div className="form-group">
            <label className="form-label">Описание</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
              placeholder="Введите описание задачи..."
              rows="4"
            />
          </div>

          {/* Метки/теги */}
          <div className="form-group">
            <label className="form-label">Метки (теги)</label>
            <div className="tags-input-container">
              <input
                type="text"
                className="form-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Введите тег и нажмите Enter"
              />
              <div className="tags-list">
                {formData.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)}>×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Загрузка файлов */}
          <div className="form-group">
            <label className="form-label">Прикрепить файлы</label>
            <div
              className={`file-upload-area ${isDragging ? 'dragging' : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                multiple
                onChange={handleFileUpload}
                accept=".jpg,.jpeg,.png,.pdf"
                style={{ display: 'none' }}
              />
              <div className="upload-content">
                <span className="upload-icon">📎</span>
                <p>Перетащите файлы сюда или нажмите для выбора</p>
                <small>Поддерживаемые форматы: JPG, PNG, PDF (макс. 5МБ)</small>
              </div>
            </div>

            {/* Список прикрепленных файлов */}
            {formData.attachments.length > 0 && (
              <div className="attachments-list">
                {formData.attachments.map(file => (
                  <div key={file.id} className="attachment-item">
                    <span className="file-icon">
                      {file.type.includes('image') ? '🖼️' : '📄'}
                    </span>
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">{formatFileSize(file.size)}</span>
                    <button
                      type="button"
                      className="remove-file"
                      onClick={() => handleRemoveAttachment(file.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Напоминания */}
          <div className="form-group">
            <label className="form-label">Напоминания</label>
            <div className="reminders">
              <label className="checkbox-label">
                <input type="checkbox" /> Напомнить за 1 час до срока
              </label>
              <label className="checkbox-label">
                <input type="checkbox" /> Напомнить за 1 день до срока
              </label>
              <label className="checkbox-label">
                <input type="checkbox" /> Ежедневное напоминание
              </label>
            </div>
          </div>

          {/* Кнопки действий */}
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Отмена
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={!isFormValid()}
            >
              {initialData ? 'Сохранить изменения' : 'Создать задачу'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;