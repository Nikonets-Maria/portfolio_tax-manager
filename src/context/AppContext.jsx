// src/context/AppContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, projectService, taskService, skillService } from '../services/appwriteService';

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true); // Для первой загрузки
  const [error, setError] = useState(null);
  const [dataLoaded, setDataLoaded] = useState(false); // Флаг, что данные загружены

  // Загрузка всех данных пользователя
  const loadUserData = useCallback(async (userId) => {
    if (!userId) return;
    
    try {
      // Загружаем все данные параллельно
      const [projectsData, tasksData, skillsData] = await Promise.allSettled([
        projectService.getUserProjects(userId),
        taskService.getUserTasks(userId),
        skillService.getUserSkills(userId)
      ]);

      // Обрабатываем результаты, даже если некоторые запросы упали
      setProjects(projectsData.status === 'fulfilled' ? projectsData.value || [] : []);
      setTasks(tasksData.status === 'fulfilled' ? tasksData.value || [] : []);
      setSkills(skillsData.status === 'fulfilled' ? skillsData.value || [] : []);
      
      setDataLoaded(true);
      setError(null);
    } catch (err) {
      console.error('Error loading user data:', err);
      setError('Ошибка при загрузке данных');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, []);

  // Загрузка пользователя при монтировании
  useEffect(() => {
    const loadUser = async () => {
      try {
        setInitialLoading(true);
        const user = await authService.getCurrentUser();
        
        if (user) {
          setCurrentUser(user);
          
          // Загружаем профиль пользователя
          const profile = await authService.getUserProfile(user.$id);
          setUserProfile(profile);
          
          // Загружаем все данные
          await loadUserData(user.$id);
        } else {
          setInitialLoading(false);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error loading user:', err);
        setError(err.message);
        setInitialLoading(false);
        setLoading(false);
      }
    };

    loadUser();
  }, [loadUserData]);

  // Аутентификация
  const login = async (email, password) => {
    try {
      setLoading(true);
      await authService.signIn(email, password);
      const user = await authService.getCurrentUser();
      setCurrentUser(user);
      
      const profile = await authService.getUserProfile(user.$id);
      setUserProfile(profile);
      
      await loadUserData(user.$id);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

// В src/context/AppContext.jsx

const register = async (email, password, name) => {
  try {
    setLoading(true);
    await authService.signUp(email, password, name);
    
    // Получаем пользователя после регистрации
    const user = await authService.getCurrentUser();
    setCurrentUser(user);
    
    // Загружаем профиль
    const profile = await authService.getUserProfile(user.$id);
    setUserProfile(profile);
    
    // Загружаем все данные пользователя
    await loadUserData(user.$id);
    
    // Не вызываем navigate здесь - это будет делать Login.jsx через useEffect
  } catch (err) {
    setError(err.message);
    throw err;
  } finally {
    setLoading(false);
  }
};

  const logout = async () => {
    try {
      setLoading(true);
      await authService.signOut();
      setCurrentUser(null);
      setUserProfile(null);
      setProjects([]);
      setTasks([]);
      setSkills([]);
      setDataLoaded(false);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // Проекты
  const createProject = async (projectData) => {
    try {
      setLoading(true);
      const newProject = await projectService.createProject({
        ...projectData,
        userId: currentUser.$id
      });
      setProjects(prev => [newProject, ...prev]);
      return newProject;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProject = async (projectId, updates) => {
    try {
      const updated = await projectService.updateProject(projectId, updates);
      setProjects(prev => prev.map(p => p.$id === projectId ? updated : p));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteProject = async (projectId) => {
    try {
      await projectService.deleteProject(projectId);
      setProjects(prev => prev.filter(p => p.$id !== projectId));
      setTasks(prev => prev.filter(t => t.projectId !== projectId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Задачи
  const addTask = async (taskData) => {
    try {
      const newTask = await taskService.createTask({
        ...taskData,
        userId: currentUser.$id
      });
      setTasks(prev => [...prev, newTask]);
      return newTask;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTask = async (taskId, updates) => {
    try {
      const updated = await taskService.updateTask(taskId, updates);
      setTasks(prev => prev.map(t => t.$id === taskId ? updated : t));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await taskService.deleteTask(taskId);
      setTasks(prev => prev.filter(t => t.$id !== taskId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    return updateTask(taskId, { status });
  };

  // Навыки
  const addSkill = async (skillData) => {
    try {
      const newSkill = await skillService.addSkill({
        ...skillData,
        userId: currentUser.$id
      });
      setSkills(prev => [...prev, newSkill]);
      return newSkill;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateSkill = async (skillId, updates) => {
    try {
      const updated = await skillService.updateSkill(skillId, updates);
      setSkills(prev => prev.map(s => s.$id === skillId ? updated : s));
      return updated;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteSkill = async (skillId) => {
    try {
      await skillService.deleteSkill(skillId);
      setSkills(prev => prev.filter(s => s.$id !== skillId));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const value = {
    currentUser,
    userProfile,
    projects,
    tasks,
    skills,
    loading,
    initialLoading,
    dataLoaded,
    error,
    
    login,
    register,
    logout,
    
    createProject,
    updateProject,
    deleteProject,
    
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    
    addSkill,
    updateSkill,
    deleteSkill,
  };

  // Показываем загрузку только при первой загрузке
  if (initialLoading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Загрузка приложения...</p>
      </div>
    );
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};