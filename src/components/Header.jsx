// src/components/Header.jsx
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import '../assets/styles/Header.css';

function Header() {
  const { currentUser, userProfile, logout } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Получаем первую букву имени для аватара
  const getInitial = () => {
    return currentUser?.name?.charAt(0).toUpperCase() || 'U';
  };

  // Определяем, активна ли ссылка
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Скрываем обычный хедер на лендинге (там свой минималистичный стиль)
  const isLanding = location.pathname === '/';

  return (
    <header className={`header ${isLanding && !currentUser ? 'header-landing' : ''}`}>
      <div className="header-container">
        {/* Логотип */}
        <Link to={currentUser ? '/home' : '/'} className="header-logo">
          <span className="logo-text">Portfolio<span className="logo-accent">™</span></span>
        </Link>

        {/* Навигация для неавторизованных */}
        {!currentUser && !isLanding && (
          <nav className="header-nav">
            <Link to="/" className={`nav-item ${isActive('/') ? 'active' : ''}`}>
              Главная
            </Link>
            <Link to="/catalog" className={`nav-item ${isActive('/catalog') ? 'active' : ''}`}>
              Портфолио
            </Link>
          </nav>
        )}

        {/* Основная навигация для авторизованных */}
        {currentUser && (
          <nav className="header-nav">
            <Link
              to="/home"
              className={`nav-item ${isActive('/home') ? 'active' : ''}`}
            >
              Главная
            </Link>
            <Link
              to="/projects"
              className={`nav-item ${isActive('/projects') ? 'active' : ''}`}
            >
              Проекты
            </Link>
            <Link
              to="/tasks"
              className={`nav-item ${isActive('/tasks') ? 'active' : ''}`}
            >
              Задачи
            </Link>
            <Link
              to="/dashboard"
              className={`nav-item ${isActive('/dashboard') ? 'active' : ''}`}
            >
              Дашборд
            </Link>
            <Link
              to="/calendar"
              className={`nav-item ${isActive('/calendar') ? 'active' : ''}`}
            >
              Календарь
            </Link>
            <Link
              to="/resume"
              className={`nav-item ${isActive('/resume') ? 'active' : ''}`}
            >
              Резюме
            </Link>
            <Link
              to={`/portfolio/${currentUser?.name?.toLowerCase().replace(/\s+/g, '') || 'user'}`}
              className={`nav-item ${location.pathname.includes('/portfolio/') ? 'active' : ''}`}
            >
              Публичное портфолио
            </Link>
          </nav>
        )}

        {/* Правая часть с пользователем */}
        <div className="header-user">
          {currentUser ? (
            <>
              {/* Ссылка на профиль */}
              <Link to="/profile" className="user-profile-link">
                <span className="user-name">{userProfile?.name || currentUser.name}</span>
                <div className="user-avatar">
                  {getInitial()}
                </div>
              </Link>

              {/* Кнопка выхода */}
              <button onClick={handleLogout} className="btn-logout" title="Выйти">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17 7L15.59 8.41L18.17 11H8V13H18.17L15.59 15.58L17 17L22 12L17 7ZM4 5H12V3H4C2.9 3 2 3.9 2 5V19C2 20.1 2.9 21 4 21H12V19H4V5Z" fill="currentColor"/>
                </svg>
              </button>
            </>
          ) : (
            <div className="auth-links">
              <Link to="/login" className="btn-login">Войти</Link>
              <Link to="/login" className="btn-register" onClick={() => localStorage.setItem('register', 'true')}>Регистрация</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
