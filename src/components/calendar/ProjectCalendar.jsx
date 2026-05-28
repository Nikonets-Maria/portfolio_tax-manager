// src/components/Calendar/ProjectCalendar.jsx
import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { useAppContext } from '../../context/AppContext';
import TaskModal from '../tasks/TaskModal';
import '../../assets/styles/Calendar.css';

const ProjectCalendar = () => {
  const { projects, tasks, currentUser, addTask, updateTask } = useAppContext();
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showEventModal, setShowEventModal] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  // Конвертация задач и проектов в события для календаря
  useEffect(() => {
    const taskEvents = tasks?.map(task => ({
      id: `task-${task.id}`,
      title: task.title,
      start: task.dueDate,
      allDay: true,
      backgroundColor: task.priority === 'high' ? '#ef4444' : 
                       task.priority === 'medium' ? '#D9B382' : '#7A8B6E',
      borderColor: 'transparent',
      textColor: '#FFFFFF',
      extendedProps: {
        type: 'task',
        description: task.description,
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
        tags: task.tags || [],
        attachments: task.attachments || []
      }
    })) || [];

    const projectEvents = projects?.map(project => ({
      id: `project-${project.id}`,
      title: `📁 ${project.title}`,
      start: project.startDate,
      end: project.endDate,
      allDay: true,
      backgroundColor: '#8B7355',
      borderColor: 'transparent',
      textColor: '#FFFFFF',
      extendedProps: {
        type: 'project',
        description: project.description,
        progress: project.progress
      }
    })) || [];

    setEvents([...taskEvents, ...projectEvents]);
  }, [tasks, projects]);

  // Обработчик клика по дате (создание новой задачи)
  const handleDateClick = (arg) => {
    setSelectedDate(arg.date);
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  // Обработчик клика по событию
  const handleEventClick = (clickInfo) => {
    const event = clickInfo.event;
    const eventId = event.id;
    
    if (eventId.startsWith('task-')) {
      // Это задача - открываем модальное окно задач
      const taskId = eventId.replace('task-', '');
      const task = tasks?.find(t => t.id === taskId);
      
      if (task) {
        setEditingTask(task);
        setIsTaskModalOpen(true);
      }
    } else {
      // Это проект - показываем информационное модальное окно
      setSelectedEvent({
        title: event.title,
        start: event.start,
        end: event.end,
        extendedProps: event.extendedProps
      });
      setShowEventModal(true);
    }
  };

  // Обработчик изменения события (перетаскивание)
  const handleEventDrop = (dropInfo) => {
    const event = dropInfo.event;
    const eventId = event.id;
    
    if (eventId.startsWith('task-')) {
      const taskId = eventId.replace('task-', '');
      const newDate = event.start?.toISOString().split('T')[0];
      
      // Обновляем дату задачи в контексте
      updateTask(taskId, { dueDate: newDate });
      console.log('Дата задачи обновлена:', { taskId, newDate });
    }
  };

  // Обработчик изменения размера события (для проектов)
  const handleEventResize = (resizeInfo) => {
    const event = resizeInfo.event;
    const eventId = event.id;
    
    if (eventId.startsWith('project-')) {
      const projectId = eventId.replace('project-', '');
      const newStart = event.start?.toISOString().split('T')[0];
      const newEnd = event.end?.toISOString().split('T')[0];
      
      console.log('Даты проекта обновлены:', { projectId, newStart, newEnd });
      // TODO: добавить функцию обновления проекта в контекст
    }
  };

  // Обработчик сохранения задачи
  const handleSaveTask = (taskData) => {
    if (editingTask) {
      // Обновление существующей задачи
      updateTask(editingTask.id, taskData);
      console.log('Задача обновлена:', taskData);
    } else {
      // Создание новой задачи
      const newTask = {
        ...taskData,
        id: Date.now().toString(),
        userId: currentUser?.id,
        createdAt: new Date().toISOString(),
        dueDate: selectedDate ? selectedDate.toISOString().split('T')[0] : taskData.dueDate
      };
      addTask(newTask);
      console.log('Новая задача создана:', newTask);
    }
    
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setSelectedDate(null);
  };

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
        }}
        initialView="dayGridMonth"
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={true}
        weekends={true}
        events={events}
        dateClick={handleDateClick}
        eventClick={handleEventClick}
        eventDrop={handleEventDrop}
        eventResize={handleEventResize}
        height="auto"
        firstDay={1}
        locale="ru"
        buttonText={{
          today: 'Сегодня',
          month: 'Месяц',
          week: 'Неделя',
          day: 'День',
          list: 'Список'
        }}
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }}
      />

      {/* Модальное окно с деталями события (только для проектов) */}
      {showEventModal && selectedEvent && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedEvent.title}</h3>
            
            <div className="modal-body">
              <p><strong>Тип:</strong> Проект</p>
              <p><strong>Прогресс:</strong> {selectedEvent.extendedProps?.progress || 0}%</p>
              <p><strong>Описание:</strong> {selectedEvent.extendedProps?.description || 'Нет описания'}</p>
              <p><strong>Период:</strong> {selectedEvent.start?.toLocaleDateString()} - {selectedEvent.end?.toLocaleDateString()}</p>
            </div>

            <div className="modal-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowEventModal(false)}
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Модальное окно для создания/редактирования задач */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
          setSelectedDate(null);
        }}
        onSave={handleSaveTask}
        projects={projects || []}
        initialData={editingTask}
      />
    </div>
  );
};

export default ProjectCalendar;