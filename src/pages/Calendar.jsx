// src/pages/Calendar.jsx
import React from 'react';
import ProjectCalendar from '../components/calendar/ProjectCalendar';
import { useAppContext } from '../context/AppContext';

function Calendar() {
  const { currentUser } = useAppContext();

  return (
    <div className="calendar-page">
      <div className="page-header">
        <h1>Календарь проектов и задач</h1>
        <p className="text-muted">
          Управляйте сроками задач и проектов в удобном календаре
        </p>
      </div>

      <ProjectCalendar />

      <div className="legend mt-4">
        <h3>Условные обозначения:</h3>
        <div className="legend-items flex gap-3 mt-2">
          <div className="legend-item flex items-center gap-1">
            <span className="badge" style={{ backgroundColor: '#7A8B6E' }}></span>
            <span>Задача (низкий приоритет)</span>
          </div>
          <div className="legend-item flex items-center gap-1">
            <span className="badge" style={{ backgroundColor: '#D9B382' }}></span>
            <span>Задача (средний приоритет)</span>
          </div>
          <div className="legend-item flex items-center gap-1">
            <span className="badge" style={{ backgroundColor: '#ef4444' }}></span>
            <span>Задача (высокий приоритет)</span>
          </div>
          <div className="legend-item flex items-center gap-1">
            <span className="badge" style={{ backgroundColor: '#8B7355' }}></span>
            <span>Проект</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Calendar;