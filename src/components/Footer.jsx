// src/components/Footer.js
import React from 'react';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>© {new Date().getFullYear()} IT Portfolio Manager — Система управления портфолио и задачами</p>
        <p className="mt-1">Демо проект</p>
      </div>
    </footer>
  );
}

export default Footer;