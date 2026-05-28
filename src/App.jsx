// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Публичные страницы
import Landing from './pages/Landing';
import PortfolioCatalog from './pages/PortfolioCatalog';
import PublicPortfolio from './pages/PublicPortfolio';
import Login from './pages/Login';

// Приватные страницы
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Projects from './pages/Projects';
import Calendar from './pages/Calendar';
import Resume from './pages/Resume';
import Tasks from './pages/Tasks';

// Стили
import './assets/styles/index.css';

function App() {
  return (
    <Router>
      <AppProvider>
        <div className="app-container">
          <Header />
          <main className="main-content">
            <Routes>
              {/* Публичные маршруты — доступны без авторизации */}
              <Route path="/" element={<Landing />} />
              <Route path="/catalog" element={<PortfolioCatalog />} />
              <Route path="/login" element={<Login />} />
              <Route path="/portfolio/:username" element={<PublicPortfolio />} />

              {/* Приватные маршруты — требуют авторизации */}
              <Route path="/home" element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              } />

              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />

              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />

              <Route path="/projects" element={
                <ProtectedRoute>
                  <Projects />
                </ProtectedRoute>
              } />

              <Route path="/calendar" element={
                <ProtectedRoute>
                  <Calendar />
                </ProtectedRoute>
              } />

              <Route path="/tasks" element={
                <ProtectedRoute>
                  <Tasks />
                </ProtectedRoute>
              } />

              <Route path="/resume" element={
                <ProtectedRoute>
                  <Resume />
                </ProtectedRoute>
              } />

              {/* Редирект на главную для неизвестных маршрутов */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AppProvider>
    </Router>
  );
}

export default App;
