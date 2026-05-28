// src/data/mockData.js

// Моковые пользователи
export const mockUsers = [
  { 
    id: '1', 
    email: 'user@example.com', 
    password: 'password123', 
    name: 'Иван Петров', 
    role: 'frontend',
    bio: 'Frontend разработчик с опытом 3 года',
    skills: ['React', 'JavaScript', 'TypeScript', 'CSS'],
    github: 'https://github.com/ivanpetrov',
    linkedin: 'https://linkedin.com/in/ivanpetrov',
    createdAt: '2024-01-15'
  },
  { 
    id: '2', 
    email: 'alex@example.com', 
    password: 'password123', 
    name: 'Алексей Смирнов', 
    role: 'backend',
    bio: 'Backend разработчик на Node.js',
    skills: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL'],
    github: 'https://github.com/alexsmirnov',
    linkedin: 'https://linkedin.com/in/alexsmirnov',
    createdAt: '2024-02-10'
  },
];

// Моковые резюме
export const mockResumes = [
  {
    userId: '1',
    summary: 'Опытный фронтенд разработчик с глубокими знаниями современных технологий.',
    experience: [
      {
        id: 'exp1',
        company: 'TechCorp',
        position: 'Frontend Developer',
        period: '2021-2023',
        description: 'Разработка пользовательских интерфейсов для корпоративных приложений'
      }
    ],
    education: [
      {
        id: 'edu1',
        institution: 'Технический университет',
        degree: 'Бакалавр компьютерных наук',
        period: '2017-2021'
      }
    ],
    certifications: ['React Certified Developer', 'AWS Cloud Practitioner'],
    languages: ['Русский (родной)', 'Английский (B2)'],
    updatedAt: '2024-03-01'
  }
];

// Моковые проекты
export const mockProjects = [
  {
    id: '1',
    userId: '1',
    title: 'Портфолио сайт',
    description: 'Веб-сайт для демонстрации проектов и навыков',
    technologies: ['React', 'CSS', 'JavaScript'],
    status: 'completed',
    link: 'https://portfolio.example.com',
    github: 'https://github.com/ivanpetrov/portfolio',
    startDate: '2023-11-01',
    endDate: '2023-12-15',
    createdAt: '2023-11-01'
  },
  {
    id: '2',
    userId: '1',
    title: 'Task Manager App',
    description: 'Приложение для управления задачами с календарем',
    technologies: ['React', 'Node.js', 'MongoDB'],
    status: 'in-progress',
    link: null,
    github: 'https://github.com/ivanpetrov/task-manager',
    startDate: '2024-01-10',
    endDate: null,
    createdAt: '2024-01-10'
  },
  {
    id: '3',
    userId: '2',
    title: 'API для социальной сети',
    description: 'RESTful API для социальной сети',
    technologies: ['Node.js', 'Express', 'MongoDB'],
    status: 'completed',
    link: null,
    github: 'https://github.com/alexsmirnov/social-api',
    startDate: '2023-09-01',
    endDate: '2023-12-20',
    createdAt: '2023-09-01'
  }
];

// Моковые задачи
export const mockTasks = [
  {
    id: '1',
    userId: '1',
    title: 'Добавить аутентификацию',
    description: 'Реализовать систему входа/регистрации',
    status: 'completed',
    priority: 'high',
    dueDate: '2024-03-10',
    createdAt: '2024-03-01'
  },
  {
    id: '2',
    userId: '1',
    title: 'Создать компонент календаря',
    description: 'Разработать календарь для отображения задач',
    status: 'in-progress',
    priority: 'medium',
    dueDate: '2024-03-20',
    createdAt: '2024-03-05'
  },
  {
    id: '3',
    userId: '2',
    title: 'Оптимизировать запросы к БД',
    description: 'Улучшить производительность API',
    status: 'todo',
    priority: 'low',
    dueDate: '2024-03-25',
    createdAt: '2024-03-08'
  }
];

// Функции для работы с localStorage
export const getMockUsers = () => {
  try {
    const stored = localStorage.getItem('mockUsers');
    return stored ? JSON.parse(stored) : mockUsers;
  } catch (e) {
    console.error('Error loading users:', e);
    return mockUsers;
  }
};

export const saveMockUsers = (users) => {
  try {
    localStorage.setItem('mockUsers', JSON.stringify(users));
  } catch (e) {
    console.error('Error saving users:', e);
  }
};

export const getProjects = () => {
  try {
    const stored = localStorage.getItem('projects');
    return stored ? JSON.parse(stored) : mockProjects;
  } catch (e) {
    console.error('Error loading projects:', e);
    return mockProjects;
  }
};

export const saveProjects = (projects) => {
  try {
    localStorage.setItem('projects', JSON.stringify(projects));
  } catch (e) {
    console.error('Error saving projects:', e);
  }
};

export const getResumes = () => {
  try {
    const stored = localStorage.getItem('resumes');
    return stored ? JSON.parse(stored) : mockResumes;
  } catch (e) {
    console.error('Error loading resumes:', e);
    return mockResumes;
  }
};

export const saveResumes = (resumes) => {
  try {
    localStorage.setItem('resumes', JSON.stringify(resumes));
  } catch (e) {
    console.error('Error saving resumes:', e);
  }
};

export const getTasks = () => {
  try {
    const stored = localStorage.getItem('tasks');
    return stored ? JSON.parse(stored) : mockTasks;
  } catch (e) {
    console.error('Error loading tasks:', e);
    return mockTasks;
  }
};

export const saveTasks = (tasks) => {
  try {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  } catch (e) {
    console.error('Error saving tasks:', e);
  }
};