// src/components/ui/Icon.jsx
import React from 'react';
import '../../assets/styles/Icon.css'; // Простой импорт CSS, не как модуль

const Icon = ({ name, size = 24, className = '', onClick }) => {
  // Маппинг имени иконки на путь к файлу
  const iconMap = {
    // Навигация и общие
    home: 'free-icon-development-4702539',
    projects: 'free-icon-project-management-4629063',
    tasks: 'free-icon-check-list-4623987',
    calendar: 'free-icon-calendar-4624017',
    resume: 'free-icon-document-1086563',
    profile: 'free-icon-user-4624000',
    dashboard: 'free-icon-bar-chart-4623983',
    
    // Статистика и графики
    stats: 'free-icon-bar-chart-4623985',
    pieChart: 'free-icon-pie-chart-4624008',
    growth: 'free-icon-growth-4185383',
    analysis: 'free-icon-analysis-4624009',
    diagram: 'free-icon-diagram-4624038',
    flowchart: 'free-icon-flowchart-2830835',
    scheme: 'free-icon-scheme-4623998',
    
    // Проекты и задачи
    project: 'free-icon-project-4624032',
    folder: 'free-icon-folder-4624002',
    checkList: 'free-icon-check-list-4624003',
    planner: 'free-icon-planner-4623986',
    memo: 'free-icon-memo-4624007',
    binder: 'free-icon-binder-4624006',
    
    // Время и сроки
    clock: 'free-icon-clock-1086553',
    stopwatch: 'free-icon-stopwatch-4623984',
    timeManagement: 'free-icon-time-management-4624064',
    smartwatch: 'free-icon-smartwatch-4624072',
    
    // Команда и коммуникация
    team: 'free-icon-team-4624010',
    teamwork: 'free-icon-teamwork-4623989',
    dialog: 'free-icon-dialog-1086560',
    support: 'free-icon-support-4185345',
    
    // Действия
    add: 'free-icon-pencil-1810698',
    delete: 'free-icon-trash-bin-1086582',
    download: 'free-icon-download-4696540',
    upload: 'free-icon-upload-1086583',
    print: 'free-icon-printer-1086576',
    send: 'free-icon-sent-4481219',
    save: 'free-icon-download-4696540',
    close: 'free-icon-pencil-1810698',
    search: 'free-icon-development-4702539',
    error: 'free-icon-development-4702539',
    
    // Статусы и цели
    target: 'free-icon-target-1810664',
    progress: 'free-icon-progress-1810679',
    success: 'free-icon-excellence-4185154',
    solution: 'free-icon-solution-4702580',
    creativity: 'free-icon-creativity-2830746',
    
    // Офис и работа
    office: 'free-icon-office-1086562',
    stationery: 'free-icon-stationery-1086579',
    coffee: 'free-icon-coffee-break-1086555',
    cactus: 'free-icon-cactus-1086574',
    
    // Социальные
    github: 'free-icon-development-4702539',
    globe: 'free-icon-globe-4696481',
    
    // Дополнительно
    portfolio: 'free-icon-portfolio-1810639',
    strategy: 'free-icon-strategy-4623982',
    puzzle: 'free-icon-puzzle-4185188',
    tutorial: 'free-icon-tutorial-4185273',
    struggle: 'free-icon-struggle-4185135',
    identification: 'free-icon-identification-1810641',
    
    // Плейсхолдер на случай отсутствия иконки
    default: 'free-icon-development-4702539'
  };

  const iconFile = iconMap[name] || iconMap.default;
  const iconPath = `/src/assets/icons/${iconFile}.png`;

  const handleError = (e) => {
    console.error(`Icon not found: ${iconPath}`);
    e.target.style.display = 'none';
  };

  return (
    <img 
      src={iconPath}
      alt={name}
      className={`icon ${className} ${onClick ? 'clickable' : ''}`}
      style={{ width: size, height: size }}
      onClick={onClick}
      onError={handleError}
    />
  );
};

export default Icon;