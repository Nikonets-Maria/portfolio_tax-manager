// src/pages/PublicPortfolio.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { account, databases, DATABASE_ID, COLLECTIONS } from '../services/appwrite';
import { ID, Query } from 'appwrite';
import { useAppContext } from '../context/AppContext';
import Icon from '../components/ui/Icon';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import CreatePortfolioModal from '../components/portfolio/CreatePortfolioModal';
import HeroSection from '../components/portfolio/HeroSection';
import ProjectsSection from '../components/portfolio/ProjectsSection';
import SkillsSection from '../components/portfolio/SkillsSection';
import '../assets/styles/PublicPortfolio.css';

const PublicPortfolio = () => {
  const { username } = useParams();
  const { currentUser } = useAppContext();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);

  useEffect(() => {
    const loadUserPortfolio = async () => {
      setLoading(true);
      setError(null);
      setSearchAttempted(false);
      
      try {
        let userProfile = null;
        let userId = null;

        // Сначала пробуем найти по email (если username содержит @)
        if (username.includes('@')) {
          const profiles = await databases.listDocuments(
            DATABASE_ID,
            COLLECTIONS.PROFILES,
            [Query.equal('email', username)]
          );
          
          if (profiles.documents.length > 0) {
            userProfile = profiles.documents[0];
            userId = userProfile.userId;
          }
        }

        // Если не нашли по email, ищем по имени
        if (!userProfile) {
          try {
            const profiles = await databases.listDocuments(
              DATABASE_ID,
              COLLECTIONS.PROFILES,
              [Query.search('name', username)]
            );
            
            // Ищем точное совпадение
            const exactMatch = profiles.documents.find(p => 
              p.name.toLowerCase() === username.toLowerCase()
            );
            
            if (exactMatch) {
              userProfile = exactMatch;
              userId = exactMatch.userId;
            } else if (profiles.documents.length > 0) {
              userProfile = profiles.documents[0];
              userId = userProfile.userId;
            }
          } catch (searchError) {
            // Если нет индекса, делаем ручной поиск
            console.warn('Fulltext search failed, using manual search');
            const allProfiles = await databases.listDocuments(
              DATABASE_ID,
              COLLECTIONS.PROFILES
            );
            
            const matchedProfile = allProfiles.documents.find(p => 
              p.name.toLowerCase().includes(username.toLowerCase()) ||
              p.email.toLowerCase().includes(username.toLowerCase())
            );
            
            if (matchedProfile) {
              userProfile = matchedProfile;
              userId = matchedProfile.userId;
            }
          }
        }

        setSearchAttempted(true);

        if (!userProfile) {
          setError('Пользователь не найден');
          setLoading(false);
          return;
        }

        // Загружаем проекты пользователя
        const projectsData = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.PROJECTS,
          [
            Query.equal('userId', userId),
            Query.orderDesc('$createdAt')
          ]
        );

        // Загружаем навыки
        const skillsData = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.SKILLS,
          [
            Query.equal('userId', userId),
            Query.orderAsc('category')
          ]
        );

        // Форматируем навыки
        const formattedSkills = formatSkills(skillsData.documents);
        
        setUserData(userProfile);
        setProjects(projectsData.documents);
        setSkills(formattedSkills);
        
      } catch (err) {
        console.error('Error loading portfolio:', err);
        setError('Ошибка при загрузке портфолио');
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      loadUserPortfolio();
    }
  }, [username]);

  const formatSkills = (skillsDocs) => {
    const skillsByCategory = {};
    
    skillsDocs.forEach(skill => {
      const category = skill.category || 'Другие навыки';
      if (!skillsByCategory[category]) {
        skillsByCategory[category] = [];
      }
      skillsByCategory[category].push({
        name: skill.name,
        level: skill.level || 70
      });
    });

    return Object.keys(skillsByCategory).map(category => ({
      category,
      items: skillsByCategory[category]
    }));
  };

  const handleCreatePortfolio = async (portfolioData) => {
    if (!currentUser) {
      // Если пользователь не авторизован, перенаправляем на регистрацию
      navigate('/login', { state: { from: `/portfolio/${username}`, createPortfolio: true } });
      return;
    }

    try {
      // Проверяем, существует ли уже профиль
      const existingProfile = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROFILES,
        currentUser.$id
      ).catch(() => null);

      if (existingProfile) {
        // Если профиль уже есть, обновляем его
        await databases.updateDocument(
          DATABASE_ID,
          COLLECTIONS.PROFILES,
          currentUser.$id,
          {
            name: portfolioData.name,
            title: portfolioData.title,
            bio: portfolioData.bio,
            skills: portfolioData.skills,
            github: portfolioData.github,
            linkedin: portfolioData.linkedin,
            telegram: portfolioData.telegram,
            phone: portfolioData.phone,
            location: portfolioData.location,
            website: portfolioData.website
          }
        );
      } else {
        // Создаем новый профиль
        await databases.createDocument(
          DATABASE_ID,
          COLLECTIONS.PROFILES,
          currentUser.$id,
          {
            userId: currentUser.$id,
            name: portfolioData.name,
            role: 'user',
            email: currentUser.email,
            title: portfolioData.title,
            bio: portfolioData.bio,
            skills: portfolioData.skills,
            github: portfolioData.github,
            linkedin: portfolioData.linkedin,
            telegram: portfolioData.telegram,
            phone: portfolioData.phone,
            location: portfolioData.location,
            website: portfolioData.website,
            avatar: ''
          }
        );
      }

      // Перезагружаем страницу
      window.location.reload();
    } catch (err) {
      console.error('Error creating portfolio:', err);
      throw new Error('Не удалось создать портфолио');
    }
  };

  if (loading) {
    return (
      <div className="portfolio-loading">
        <LoadingSpinner size="large" text="Загрузка портфолио..." />
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="portfolio-error">
        <Icon name="error" size={64} />
        <h2>Пользователь не найден</h2>
        <p>Портфолио с именем "{username}" не существует</p>
        
        {currentUser ? (
          <>
            <p className="error-hint">
              Хотите создать свое публичное портфолио?
            </p>
            {/* <button 
              className="btn btn-primary"
              onClick={() => setShowCreateModal(true)}
            >
              <Icon name="add" size={18} />
              Создать портфолио
            </button> */}


<button 
  className="btn btn-primary"
  onClick={() => {
    console.log('🔵 Кнопка нажата, showCreateModal было:', showCreateModal);
    setShowCreateModal(true);
    console.log('🔵 showCreateModal стало: true');
  }}
>
  <Icon name="add" size={18} />
  Создать портфолио
</button>

{/* Добавьте отладку перед рендерингом модалки */}
{console.log('🟡 Рендеринг, showCreateModal =', showCreateModal)}
<CreatePortfolioModal
  isOpen={showCreateModal}
  onClose={() => {
    console.log('🔴 Закрытие модалки');
    setShowCreateModal(false);
  }}
  onCreatePortfolio={handleCreatePortfolio}
/>
          </>
        ) : (
          <>
            <p className="error-hint">
              Войдите в систему, чтобы создать свое портфолио
            </p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/login', { state: { from: `/portfolio/${username}` } })}
            >
              <Icon name="login" size={18} />
              Войти
            </button>
          </>
        )}
      </div>
    );
  }

  const stats = {
    projects: projects.length,
    skills: skills.reduce((acc, cat) => acc + cat.items.length, 0),
    experience: 1 // Пока статично
  };

  return (
    <div className="public-portfolio">
      <HeroSection user={{
        name: userData.name,
        title: userData.title || 'Разработчик',
        bio: userData.bio || '',
        avatar: userData.avatar,
        github: userData.github,
        linkedin: userData.linkedin,
        telegram: userData.telegram,
        email: userData.email,
        location: userData.location
      }} />

      <div className="stats-bar">
        <div className="stat-item">
          <Icon name="projects" size={24} />
          <div className="stat-info">
            <span className="stat-value">{stats.projects}</span>
            <span className="stat-label">Проектов</span>
          </div>
        </div>
        <div className="stat-item">
          <Icon name="clock" size={24} />
          <div className="stat-info">
            <span className="stat-value">{stats.experience}</span>
            <span className="stat-label">лет опыта</span>
          </div>
        </div>
        <div className="stat-item">
          <Icon name="target" size={24} />
          <div className="stat-info">
            <span className="stat-value">{stats.skills}</span>
            <span className="stat-label">Навыков</span>
          </div>
        </div>
      </div>

      {projects.length > 0 ? (
        <ProjectsSection projects={projects.map(project => ({
          id: project.$id,
          title: project.title,
          description: project.description,
          technologies: project.technologies || [],
          link: project.link,
          github: project.github,
          image: project.image,
          featured: project.featured,
          status: project.status,
          progress: project.progress
        }))} />
      ) : (
        <div className="empty-section">
          <Icon name="projects" size={48} />
          <h3>Проекты пока не добавлены</h3>
        </div>
      )}

      {skills.length > 0 ? (
        <SkillsSection skills={skills} />
      ) : (
        <div className="empty-section">
          <Icon name="target" size={48} />
          <h3>Навыки пока не добавлены</h3>
        </div>
      )}

      <section className="contact-section">
        <h2 className="section-title">
          <Icon name="dialog" size={28} />
          Контакты
        </h2>
        <div className="contact-grid">
          {userData.email && (
            <a href={`mailto:${userData.email}`} className="contact-item">
              <Icon name="send" size={20} />
              <span>{userData.email}</span>
            </a>
          )}
          {userData.phone && (
            <a href={`tel:${userData.phone}`} className="contact-item">
              <Icon name="support" size={20} />
              <span>{userData.phone}</span>
            </a>
          )}
          {userData.telegram && (
            <a href={`https://t.me/${userData.telegram.replace('@', '')}`} target="_blank" rel="noopener noreferrer" className="contact-item">
              <Icon name="dialog" size={20} />
              <span>{userData.telegram}</span>
            </a>
          )}
          {userData.github && (
            <a href={userData.github} target="_blank" rel="noopener noreferrer" className="contact-item">
              <Icon name="github" size={20} />
              <span>GitHub</span>
            </a>
          )}
          {userData.linkedin && (
            <a href={userData.linkedin} target="_blank" rel="noopener noreferrer" className="contact-item">
              <Icon name="team" size={20} />
              <span>LinkedIn</span>
            </a>
          )}
          {userData.location && (
            <div className="contact-item">
              <Icon name="target" size={20} />
              <span>{userData.location}</span>
            </div>
          )}
        </div>
      </section>

      <CreatePortfolioModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreatePortfolio={handleCreatePortfolio}
      />
    </div>
  );
};

export default PublicPortfolio;