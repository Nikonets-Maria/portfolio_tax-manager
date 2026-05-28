// src/services/appwriteService.js
import { account, databases, ID, Query, DATABASE_ID, COLLECTIONS } from './appwrite';

// ========== АУТЕНТИФИКАЦИЯ ==========

// Вспомогательные функции
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePassword = (password) => {
  return password.length >= 6;
};

const sanitizeName = (name) => {
  return name.trim().replace(/\s+/g, ' ');
};

// Вспомогательная функция для создания профиля пользователя
async function createUserProfile(userId, userData) {
  // Создаем базовый профиль без необязательных URL-полей
  const profileData = {
    userId: userId,
    name: userData.name || 'Пользователь',
    role: 'user',
    email: userData.email || '',
    bio: '',
    skills: [],
    github: '',
    linkedin: '',
    telegram: '',
    phone: '',
    location: '',
    avatar: '',
    title: userData.title || 'Разработчик'
  };
  
  // Добавляем website только если он не пустой
  if (userData.website && userData.website.trim() !== '') {
    profileData.website = userData.website;
  }
  
  console.log('Creating profile with data:', profileData);
  
  try {
    const profile = await databases.createDocument(
      DATABASE_ID,
      COLLECTIONS.PROFILES,
      userId,
      profileData
    );
    console.log('✅ Profile created successfully:', profile.$id);
    return profile;
  } catch (error) {
    console.error('❌ Error creating profile:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      type: error.type
    });
    throw new Error('Не удалось создать профиль пользователя');
  }
}

export const authService = {
  /**
   * Регистрация нового пользователя
   */
  async signUp(email, password, name) {
    // Валидация входных данных
    if (!email || !password || !name) {
      throw new Error('Все поля обязательны для заполнения');
    }
    
    if (!validateEmail(email)) {
      throw new Error('Некорректный email адрес');
    }
    
    if (!validatePassword(password)) {
      throw new Error('Пароль должен содержать минимум 6 символов');
    }
    
    const sanitizedName = sanitizeName(name);
    if (sanitizedName.length < 2) {
      throw new Error('Имя должно содержать минимум 2 символа');
    }
    
    try {
      console.log('🚀 SignUp attempt for:', email);
      
      // Завершаем предыдущую сессию, если она есть
      try {
        const currentUser = await account.get();
        if (currentUser) {
          await account.deleteSession('current');
          console.log('Previous session deleted');
        }
      } catch (e) {
        console.log('No active session to delete');
      }
      
      // Генерируем ID
      const userId = ID.unique();
      console.log('Generated user ID:', userId);
      
      // Создаем пользователя в Auth
      const user = await account.create(
        userId,
        email,
        password,
        sanitizedName
      );
      console.log('✅ User created in Auth:', user.$id);
      
      // Создаем профиль
      try {
        await createUserProfile(user.$id, { 
          name: sanitizedName, 
          email,
          title: 'Начинающий разработчик'
        });
        console.log('✅ Profile created for user:', user.$id);
      } catch (profileError) {
        console.error('Failed to create profile, rolling back user creation');
        try {
          await account.deleteSession('current');
          await account.deleteIdentity(user.$id);
        } catch (cleanupError) {
          console.error('Error during cleanup:', cleanupError);
        }
        throw new Error('Не удалось создать профиль. Пожалуйста, попробуйте позже.');
      }
      
      // Создаем сессию
      try {
        await account.createEmailPasswordSession(email, password);
        console.log('✅ Session created for user');
      } catch (sessionError) {
        console.error('Failed to create session:', sessionError);
      }
      
      return user;
      
    } catch (error) {
      console.error('❌ SignUp error:', error);
      
      if (error.code === 409) {
        throw new Error('Пользователь с таким email уже существует');
      } else if (error.code === 400) {
        throw new Error('Некорректные данные. Проверьте email и пароль');
      } else if (error.message) {
        throw error;
      } else {
        throw new Error('Ошибка при регистрации. Пожалуйста, попробуйте позже');
      }
    }
  },

  /**
   * Вход пользователя
   */
  async signIn(email, password) {
    if (!email || !password) {
      throw new Error('Email и пароль обязательны');
    }
    
    try {
      console.log('🔐 SignIn attempt for:', email);
      
      // Завершаем предыдущую сессию
      try {
        const currentUser = await account.get();
        if (currentUser) {
          await account.deleteSession('current');
          console.log('Previous session deleted');
        }
      } catch (e) {
        // Игнорируем
      }
      
      // Создаем новую сессию
      const session = await account.createEmailPasswordSession(email, password);
      console.log('✅ SignIn success for:', email);
      
      // Проверяем профиль
      try {
        const user = await account.get();
        await this.ensureUserProfile(user);
      } catch (profileError) {
        console.warn('Profile check failed:', profileError);
      }
      
      return session;
      
    } catch (error) {
      console.error('❌ SignIn error:', error);
      
      if (error.code === 401) {
        throw new Error('Неверный email или пароль');
      } else if (error.code === 429) {
        throw new Error('Слишком много попыток. Попробуйте позже');
      } else {
        throw new Error('Ошибка при входе. Проверьте подключение к интернету');
      }
    }
  },

  /**
   * Выход из системы
   */
  async signOut() {
    try {
      await account.deleteSession('current');
      console.log('👋 SignOut success');
    } catch (error) {
      console.error('SignOut error:', error);
    }
  },

  /**
   * Получение текущего пользователя
   */
  async getCurrentUser() {
    try {
      const user = await account.get();
      return user;
    } catch (error) {
      return null;
    }
  },

  /**
   * Получение профиля пользователя
   */
  async getUserProfile(userId) {
    if (!userId) return null;
    
    try {
      const profile = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROFILES,
        userId
      );
      return profile;
    } catch (error) {
      console.error('Get profile error:', error);
      return null;
    }
  },

  /**
   * Проверка и создание профиля при необходимости
   */
  async ensureUserProfile(user) {
    if (!user || !user.$id) {
      throw new Error('Invalid user object');
    }
    
    try {
      const profile = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROFILES,
        user.$id
      );
      return profile;
    } catch (error) {
      if (error.code === 404) {
        console.log('Profile not found, creating for user:', user.$id);
        return await createUserProfile(user.$id, {
          name: user.name || 'Пользователь',
          email: user.email || '',
          title: 'Разработчик'
        });
      }
      throw error;
    }
  },

  /**
   * Обновление профиля
   */
  async updateProfile(userId, updates) {
    if (!userId) {
      throw new Error('ID пользователя обязателен');
    }
    
    try {
      // Создаем копию обновлений
      const cleanUpdates = { ...updates };
      
      // Удаляем пустые URL-поля
      if (cleanUpdates.website === '' || cleanUpdates.website === null) {
        delete cleanUpdates.website;
      }
      
      if (cleanUpdates.github === '' || cleanUpdates.github === null) {
        delete cleanUpdates.github;
      }
      
      if (cleanUpdates.linkedin === '' || cleanUpdates.linkedin === null) {
        delete cleanUpdates.linkedin;
      }
      
      if (cleanUpdates.avatar === '' || cleanUpdates.avatar === null) {
        delete cleanUpdates.avatar;
      }
      
      const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.PROFILES,
        userId,
        cleanUpdates
      );
      
      console.log('✅ Profile updated for user:', userId);
      return updated;
      
    } catch (error) {
      console.error('Update profile error:', error);
      
      if (error.code === 404) {
        throw new Error('Профиль не найден');
      } else if (error.code === 401) {
        throw new Error('Нет прав для обновления профиля');
      } else {
        throw new Error('Ошибка при обновлении профиля');
      }
    }
  },

  /**
   * Поиск пользователей (с поддержкой fallback)
   */
  async searchUsers(query) {
    if (!query || query.length < 2) {
      return [];
    }
    
    try {
      // Пробуем полнотекстовый поиск
      const nameResults = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.PROFILES,
        [Query.search('name', query)]
      );
      return nameResults.documents;
      
    } catch (error) {
      console.warn('Fulltext search failed, falling back to manual search:', error.message);
      
      // Fallback: ручной поиск
      try {
        const allProfiles = await databases.listDocuments(
          DATABASE_ID,
          COLLECTIONS.PROFILES
        );
        
        return allProfiles.documents.filter(p => 
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.email.toLowerCase().includes(query.toLowerCase())
        );
      } catch (fallbackError) {
        console.error('Fallback search failed:', fallbackError);
        return [];
      }
    }
  }
};

// ========== ПРОЕКТЫ ==========
export const projectService = {
  async getUserProjects(userId) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        [
          Query.equal('userId', userId),
          Query.orderDesc('$createdAt')
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Get projects error:', error);
      return [];
    }
  },

  async createProject(projectData) {
    try {
      const documentData = {
        userId: projectData.userId,
        title: projectData.title,
        description: projectData.description || '',
        technologies: projectData.technologies || [],
        status: projectData.status || 'planned',
        github: projectData.github || '',
        link: projectData.link || '',
        startDate: projectData.startDate || new Date().toISOString().split('T')[0],
        progress: projectData.progress || 0,
        team: projectData.team || [],
        tasks: [],
        comments: []
      };

      console.log('Creating project with data:', documentData);

      return await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        ID.unique(),
        documentData
      );
    } catch (error) {
      console.error('Create project error:', error);
      throw error;
    }
  },

  async updateProject(projectId, updates) {
    try {
      const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId,
        updates
      );
      console.log('Project updated:', projectId);
      return updated;
    } catch (error) {
      console.error('Update project error:', error);
      throw error;
    }
  },

  async deleteProject(projectId) {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId
      );
      console.log('Project deleted:', projectId);
      return true;
    } catch (error) {
      console.error('Delete project error:', error);
      throw error;
    }
  },

  async getProject(projectId) {
    try {
      return await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId
      );
    } catch (error) {
      console.error('Get project error:', error);
      throw error;
    }
  }
};

// ========== ЗАДАЧИ ==========
export const taskService = {
  async getUserTasks(userId) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        [
          Query.equal('userId', userId),
          Query.orderAsc('dueDate')
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Get tasks error:', error);
      return [];
    }
  },

  async getProjectTasks(projectId) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        [
          Query.equal('projectId', projectId),
          Query.orderAsc('dueDate')
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Get project tasks error:', error);
      return [];
    }
  },

  async getTask(taskId) {
    try {
      return await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        taskId
      );
    } catch (error) {
      console.error('Get task error:', error);
      throw error;
    }
  },

  async createTask(taskData) {
    try {
      // Проверяем обязательные поля
      if (!taskData.userId) {
        throw new Error('userId is required');
      }
      if (!taskData.title) {
        throw new Error('title is required');
      }

      const documentData = {
        userId: taskData.userId,
        projectId: taskData.projectId || null,
        title: taskData.title,
        description: taskData.description || '',
        status: taskData.status || 'todo',
        priority: taskData.priority || 'medium',
        dueDate: taskData.dueDate || new Date().toISOString().split('T')[0],
        tags: taskData.tags || [],
        attachments: taskData.attachments || []
      };

      console.log('Creating task with data:', documentData);

      return await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        ID.unique(),
        documentData
      );
    } catch (error) {
      console.error('Create task error:', error);
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        type: error.type
      });
      throw error;
    }
  },

  async updateTask(taskId, updates) {
    try {
      const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        taskId,
        updates
      );
      console.log('Task updated:', taskId);
      return updated;
    } catch (error) {
      console.error('Update task error:', error);
      throw error;
    }
  },

  async updateTaskStatus(taskId, status) {
    try {
      return await this.updateTask(taskId, { status });
    } catch (error) {
      console.error('Update task status error:', error);
      throw error;
    }
  },

  async deleteTask(taskId) {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        taskId
      );
      console.log('Task deleted:', taskId);
      return true;
    } catch (error) {
      console.error('Delete task error:', error);
      throw error;
    }
  }
};

// ========== НАВЫКИ ==========
export const skillService = {
  async getUserSkills(userId) {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.SKILLS,
        [
          Query.equal('userId', userId),
          Query.orderAsc('category')
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Get skills error:', error);
      return [];
    }
  },

  async addSkill(skillData) {
    try {
      const newSkill = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.SKILLS,
        ID.unique(),
        {
          ...skillData,
          level: Number(skillData.level) || 5
        }
      );
      console.log('Skill added:', newSkill.$id);
      return newSkill;
    } catch (error) {
      console.error('Add skill error:', error);
      throw error;
    }
  },

  async updateSkill(skillId, updates) {
    try {
      const updated = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.SKILLS,
        skillId,
        updates
      );
      console.log('Skill updated:', skillId);
      return updated;
    } catch (error) {
      console.error('Update skill error:', error);
      throw error;
    }
  },

  async deleteSkill(skillId) {
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        COLLECTIONS.SKILLS,
        skillId
      );
      console.log('Skill deleted:', skillId);
      return true;
    } catch (error) {
      console.error('Delete skill error:', error);
      throw error;
    }
  }
};

// ========== КОММЕНТАРИИ ==========
export const commentService = {
  async getProjectComments(projectId) {
    try {
      const project = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId
      );
      
      return project.comments || [];
    } catch (error) {
      console.error('Get comments error:', error);
      return [];
    }
  },

  async addComment(projectId, commentData) {
    try {
      const project = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId
      );
      
      const newComment = {
        id: ID.unique(),
        userId: commentData.userId,
        text: commentData.text,
        rating: commentData.rating || 5,
        createdAt: new Date().toISOString()
      };
      
      const updatedComments = [...(project.comments || []), newComment];
      
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId,
        { comments: updatedComments }
      );
      
      console.log('Comment added to project:', projectId);
      return newComment;
    } catch (error) {
      console.error('Add comment error:', error);
      throw error;
    }
  },

  async deleteComment(projectId, commentId) {
    try {
      const project = await databases.getDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId
      );
      
      const updatedComments = (project.comments || []).filter(
        comment => comment.id !== commentId
      );
      
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.PROJECTS,
        projectId,
        { comments: updatedComments }
      );
      
      console.log('Comment deleted from project:', projectId);
      return true;
    } catch (error) {
      console.error('Delete comment error:', error);
      throw error;
    }
  }
};