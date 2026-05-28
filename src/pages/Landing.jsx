// src/pages/Landing.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { databases, DATABASE_ID, COLLECTIONS, Query } from '../services/appwrite';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import '../assets/styles/Landing.css';

const LANDING_FEATURES = [
  {
    icon: 'portfolio',
    title: 'Портфолио проектов',
    description: 'Создавайте публичное портфолио с завершёнными проектами, описанием и стеком технологий.',
    preview: '📂'
  },
  {
    icon: 'tasks',
    title: 'Таск-менеджер',
    description: 'Управляйте задачами, проектами и целями. Устанавливайте дедлайны и отслеживайте прогресс.',
    preview: '📋'
  },
  {
    icon: 'calendar',
    title: 'Календарь и сроки',
    description: 'Визуальный календарь с задачами и проектами. Перетаскивайте события для изменения дат.',
    preview: '📅'
  },
  {
    icon: 'resume',
    title: 'Резюме и навыки',
    description: 'Создайте профессиональное резюме с опытом, образованием и привязкой к проектам.',
    preview: '📝'
  },
  {
    icon: 'analysis',
    title: 'Статистика и отчёты',
    description: 'Отслеживайте свою продуктивность: прогресс задач, время до дедлайнов, статистику навыков.',
    preview: '📊'
  },
  {
    icon: 'globe',
    title: 'Публичное портфолио',
    description: 'Покажите свои проекты и навыки всему миру через публичную страницу портфолио.',
    preview: '🌐'
  }
];

const Landing = () => {
  const { currentUser } = useAppContext();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [catalogPortfolios, setCatalogPortfolios] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  // Загружаем случайные портфолио для каталога
  useEffect(() => {
    const loadPortfolios = async () => {
      try {
        setCatalogLoading(true);
        const profiles = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.PROFILES
        );
        // Показываем до 6 случайных профилей
        const shuffled = profiles.documents
          .sort(() => 0.5 - Math.random())
          .slice(0, 6);
        setCatalogPortfolios(shuffled);
      } catch {
        // Игнорируем ошибки на лендинге
      } finally {
        setCatalogLoading(false);
      }
    };
    loadPortfolios();
  }, []);

  // Поиск пользователей
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        const profiles = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.PROFILES,
          [Query.search('name', searchQuery)]
        );
        setSearchResults(profiles.documents.slice(0, 5));
        setShowResults(true);
      } catch (err) {
        // Fallback: ручной поиск
        try {
          const allProfiles = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PROFILES
          );
          const filtered = allProfiles.documents.filter(p =>
            p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.email?.toLowerCase().includes(searchQuery.toLowerCase())
          ).slice(0, 5);
          setSearchResults(filtered);
          setShowResults(true);
        } catch {
          setSearchResults([]);
          setShowResults(false);
        }
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleViewPortfolio = (name) => {
    const username = name?.toLowerCase().replace(/\s+/g, '');
    if (username) {
      navigate(`/portfolio/${username}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const username = searchQuery.trim().toLowerCase().replace(/\s+/g, '');
      navigate(`/portfolio/${username}`);
    }
  };

  // Если пользователь авторизован — перенаправляем на дашборд
  if (currentUser) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="landing-page">
      {/* Hero секция */}
      <section className="landing-hero">
        <div className="hero-content">
          <div className="hero-badge">🚀 Дипломный проект</div>
          <h1 className="hero-title">
            Portfolio<span className="hero-accent">Task</span>Manager
          </h1>
          <p className="hero-subtitle">
            Единое пространство для управления проектами, задачами и создания
            профессионального портфолио
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn-hero btn-hero-primary">
              <Icon name="add" size={20} />
              Создать портфолио
            </Link>
            <Link to="/login" className="btn-hero btn-hero-secondary">
              <Icon name="user" size={20} />
              Войти
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card card-1">
            <span>📊</span>
            <span>Статистика</span>
          </div>
          <div className="hero-card card-2">
            <span>📋</span>
            <span>Задачи</span>
          </div>
          <div className="hero-card card-3">
            <span>📅</span>
            <span>Календарь</span>
          </div>
          <div className="hero-card card-4">
            <span>📂</span>
            <span>Портфолио</span>
          </div>
        </div>
      </section>

      {/* Поиск портфолио */}
      <section className="landing-search">
        <h2 className="section-title">
          <Icon name="globe" size={28} />
          Найти портфолио
        </h2>
        <p className="section-subtitle">
          Введите имя пользователя или email, чтобы увидеть публичное портфолио
        </p>

        <form onSubmit={handleSearchSubmit} className="search-form">
          <div className="search-wrapper">
            <Icon name="search" size={20} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Поиск по имени или email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searching && <span className="search-spinner">⏳</span>}
            <button type="submit" className="search-btn">
              <Icon name="arrow-right" size={18} />
              Перейти
            </button>
          </div>

          {/* Результаты поиска */}
          {showResults && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map((profile) => (
                <button
                  key={profile.$id}
                  className="search-result-item"
                  onClick={() => handleViewPortfolio(profile.name)}
                  type="button"
                >
                  <div className="result-avatar">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="" />
                    ) : (
                      <span className="result-initial">
                        {profile.name?.charAt(0).toUpperCase() || '?'}
                      </span>
                    )}
                  </div>
                  <div className="result-info">
                    <span className="result-name">{profile.name}</span>
                    <span className="result-title">
                      {profile.title || 'Разработчик'}
                    </span>
                  </div>
                  <Icon name="arrow-right" size={16} />
                </button>
              ))}
            </div>
          )}

          {showResults && searchResults.length === 0 && searchQuery.length >= 2 && (
            <div className="search-results empty">
              <p>Пользователи не найдены</p>
              <p className="text-muted small">
                Зарегистрируйтесь, чтобы создать своё портфолио
              </p>
            </div>
          )}
        </form>
      </section>

      {/* Функциональные карточки */}
      <section className="landing-features">
        <h2 className="section-title">
          <Icon name="star" size={28} />
          Все возможности
        </h2>
        <p className="section-subtitle">
          Всё, что нужно для управления проектами и создания портфолио
        </p>

        <div className="features-grid">
          {LANDING_FEATURES.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-preview">{feature.preview}</div>
              <div className="feature-content">
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
              <div className="feature-footer">
                <span className="feature-lock">
                  <Icon name="lock" size={14} />
                  После регистрации
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Каталог публичных портфолио */}
      <section className="landing-catalog">
        <div className="catalog-header">
          <h2 className="section-title">
            <Icon name="portfolio" size={28} />
            Публичные портфолио
          </h2>
          <Link to="/catalog" className="catalog-link">
            Смотреть все
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <p className="section-subtitle">
          Примеры портфолио других разработчиков
        </p>

        {catalogLoading ? (
          <div className="catalog-loading">Загрузка портфолио...</div>
        ) : catalogPortfolios.length > 0 ? (
          <div className="catalog-grid">
            {catalogPortfolios.map((profile) => (
              <button
                key={profile.$id}
                className="catalog-card"
                onClick={() => handleViewPortfolio(profile.name)}
                type="button"
              >
                <div className="catalog-card-avatar">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="" />
                  ) : (
                    <span className="avatar-initial">
                      {profile.name?.charAt(0).toUpperCase() || '?'}
                    </span>
                  )}
                </div>
                <div className="catalog-card-body">
                  <h4 className="catalog-card-name">{profile.name}</h4>
                  <p className="catalog-card-title">
                    {profile.title || 'Разработчик'}
                  </p>
                  {profile.skills && profile.skills.length > 0 && (
                    <div className="catalog-card-skills">
                      {profile.skills.slice(0, 3).map((skill, i) => (
                        <span key={i} className="skill-tag">{skill}</span>
                      ))}
                      {profile.skills.length > 3 && (
                        <span className="skill-tag more">
                          +{profile.skills.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="catalog-card-footer">
                  <span className="view-link">
                    Посмотреть
                    <Icon name="arrow-right" size={14} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="catalog-empty">
            <Icon name="portfolio" size={48} />
            <p>Пока нет публичных портфолио</p>
            <p className="text-muted small">
              Станьте первым — зарегистрируйтесь и создайте своё портфолио!
            </p>
          </div>
        )}
      </section>

      {/* CTA секция */}
      <section className="landing-cta">
        <div className="cta-content">
          <h2 className="cta-title">Готовы начать?</h2>
          <p className="cta-text">
            Создайте портфолио, управляйте задачами и покажите свои проекты миру
          </p>
          <div className="cta-actions">
            <Link to="/login" className="btn-hero btn-hero-primary btn-hero-large">
              <Icon name="add" size={22} />
              Зарегистрироваться бесплатно
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
