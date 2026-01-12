import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const MobileNav: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', icon: 'ri-home-5-fill', label: 'Inicio' },
    { path: '/groups', icon: 'ri-team-line', label: 'Grupos' },
    { path: '/groups/create', icon: 'ri-add-circle-line', label: 'Crear' },
    { path: '/events', icon: 'ri-calendar-event-line', label: 'Eventos' },
    { path: '/profile', icon: 'ri-user-line', label: 'Perfil' },
  ];

  return (
    <nav className="mobile-nav">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`mobile-nav-item ${location.pathname === item.path ? 'active' : ''}`}
        >
          <i className={item.icon}></i>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};