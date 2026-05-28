// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, loading } = useAppContext();

  // Показываем загрузку, пока проверяем авторизацию
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loader"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  // Если пользователь не авторизован - редирект на логин
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Если маршрут только для админов, а пользователь не админ - редирект на главную
  if (adminOnly && currentUser.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Все проверки пройдены - показываем компонент
  return children;
}

export default ProtectedRoute;