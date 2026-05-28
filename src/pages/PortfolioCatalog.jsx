// src/pages/PortfolioCatalog.jsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { databases, DATABASE_ID, COLLECTIONS } from '../services/appwrite';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import '../assets/styles/PortfolioCatalog.css';

const PortfolioCatalog = () => {
  const { currentUser } = useAppContext();
  const navigate = useNavigate();
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    const loadProfiles = async () => {
      try {
        setLoading(true);
        const response = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.PROFILES
        );
        setPortfolios(response.documents);
      } catch (err) {
        console.error('Error loading portfolios:', err);
        setError('Не удалось загрузить портфолио');
      } finally {
        setLoading(false);
      }
    };
    loadProfiles();
  }, []);

  // Собираем все уникальные навыки для фильтра
  const allSkills = useMemo(() => {
    const skillsSet = new Set();
    portfolios.forEach(p => {
      if (p.skills && Array.isArray(p.skills)) {
        p.skills.forEach(s => skillsSet.add(s));
      }
    });
    return Array.from(skillsSet).sort();
  }, [portfolios]);

  // Фильтрация и сортировка
  const filteredPortfolios = useMemo(() => {
    let result = [...portfolios];

    // Поиск по имени/email
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(term) ||
        p.email?.toLowerCase().includes(term) ||
        p.title?.toLowerCase().includes(term) ||
        (p.skills && p.skills.some(s => s.toLowerCase().includes(term)))
      );
    }

    // Фильтр по навыку
    if (selectedSkill) {
      result = result.filter(p =>
        p.skills && p.skills.includes(selectedSkill)
      );
    }

    // Сортировка
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'skills':
          return ((b.skills && b.skills.length) || 0) - ((a.skills && a.skills.length) || 0);
        case 'newest':
          return new Date(b.$createdAt || 0) - new Date(a.$createdAt || 0);
        default:
          return 0;
      }
    });

    return result;
  }, [portfolios, searchTerm, selectedSkill, sortBy]);

  const handleViewPortfolio = (name) => {
    const username = name?.toLowerCase().replace(/\s+/g, '');
    if (username) {
      navigate(`/portfolio/${username}`);
    }
  };

  if (loading) {
    return (
      <div className="catalog-page">
        <LoadingSpinner size="large" text="Загрузка портфолио..." />
      </div>
    );
  }

  return (
    <div className="catalog-page">
      {/* Заголовок */}
      <div className="catalog-header-section">
        <h1 className="catalog-title">
          <Icon name="globe" size={32} />
          Публичные портфолио
        </h1>
        <p className="catalog-subtitle">
          Изучите работы других разработчиков, найдите вдохновение и создайте своё портфолио
        </p>
      </div>

      {/* Панель поиска и фильтров */}
      <div className="catalog-toolbar">
        <div className="catalog-search">
          <Icon name="search" size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Поиск по имени, email, должности или навыкам..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button className="clear-btn" onClick={() => setSearchTerm('')}>
              ×
            </button>
          )}
        </div>

        <div className="catalog-filters">
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="filter-select"
          >
            <option value="">Все навыки</option>
            {allSkills.map(skill => (
              <option key={skill} value={skill}>{skill}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name">По имени</option>
            <option value="skills">По навыкам</option>
            <option value="newest">Новые</option>
          </select>
        </div>
      </div>

      {/* Статистика */}
      <div className="catalog-stats">
        <span className="stat-badge">
          <Icon name="user" size={16} />
          {filteredPortfolios.length} портфолио
          {searchTerm && ` (найдено)`}
        </span>
      </div>

      {/* Ошибка */}
      {error && (
        <div className="alert alert-error">
          <Icon name="error" size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Сетка портфолио */}
      {filteredPortfolios.length === 0 ? (
        <div className="catalog-empty">
          <Icon name="portfolio" size={64} />
          <h3>Ничего не найдено</h3>
          {searchTerm ? (
            <p>Попробуйте изменить поисковый запрос</p>
          ) : (
            <>
              <p>Пока нет публичных портфолио</p>
              {!currentUser && (
                <p className="text-muted small">
                  Зарегистрируйтесь, чтобы создать своё портфолио
                </p>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="catalog-grid">
          {filteredPortfolios.map(profile => (
            <button
              key={profile.$id}
              className="catalog-card"
              onClick={() => handleViewPortfolio(profile.name)}
              type="button"
            >
              {/* Аватар */}
              <div className="catalog-card-avatar">
                {profile.avatar ? (
                  <img src={profile.avatar} alt="" />
                ) : (
                  <span className="avatar-initial">
                    {profile.name?.charAt(0).toUpperCase() || '?'}
                  </span>
                )}
              </div>

              {/* Информация */}
              <div className="catalog-card-body">
                <h3 className="catalog-card-name">{profile.name}</h3>
                <p className="catalog-card-title">
                  {profile.title || 'Разработчик'}
                </p>
                {profile.location && (
                  <p className="catalog-card-location">
                    <Icon name="target" size={12} />
                    {profile.location}
                  </p>
                )}
              </div>

              {/* Навыки */}
              {profile.skills && profile.skills.length > 0 && (
                <div className="catalog-card-skills">
                  {profile.skills.slice(0, 4).map((skill, i) => (
                    <span key={i} className="skill-tag">{skill}</span>
                  ))}
                  {profile.skills.length > 4 && (
                    <span className="skill-tag more">
                      +{profile.skills.length - 4}
                    </span>
                  )}
                </div>
              )}

              {/* Краткое описание */}
              {profile.bio && (
                <p className="catalog-card-bio">
                  {profile.bio.length > 100
                    ? profile.bio.slice(0, 100) + '...'
                    : profile.bio}
                </p>
              )}

              {/* Футер */}
              <div className="catalog-card-footer">
                <span className="view-link">
                  Посмотреть портфолио
                  <Icon name="arrow-right" size={14} />
                </span>
                {profile.email && (
                  <span className="catalog-card-email">{profile.email}</span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Призыв к действию для неавторизованных */}
      {!currentUser && (
        <div className="catalog-cta">
          <p>Хотите создать своё портфолио?</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/login')}
          >
            <Icon name="add" size={18} />
            Зарегистрироваться
          </button>
        </div>
      )}
    </div>
  );
};

export default PortfolioCatalog;
