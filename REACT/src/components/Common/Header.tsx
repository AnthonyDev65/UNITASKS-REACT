import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useThemeStore } from '@/store/themeStore';
import { useNotifications } from '@/hooks/useNotifications';
import { useRealtime } from '@/hooks/useRealtime';
import { SoundToggle } from '@/components/Common/SoundToggle';

// Función para formatear tiempo
const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'ahora';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
};

// Iconos para notificaciones
const getNotificationIcon = (type: string): string => {
  switch (type) {
    case 'like': return 'ri-heart-fill text-[var(--accent-red)]';
    case 'comment': return 'ri-chat-1-fill text-[var(--accent-primary)]';
    case 'follow': return 'ri-user-add-fill text-[var(--accent-green)]';
    case 'group_invite': return 'ri-team-fill text-[var(--accent-orange)]';
    default: return 'ri-notification-fill text-[var(--accent-primary)]';
  }
};

export const Header: React.FC = () => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  
  const { user, profile, logout } = useAuth();
  const { theme, toggleTheme } = useThemeStore();
  const { notifications, unreadCount, loadNotifications, markAsRead, markAllAsRead } = useNotifications();
  const navigate = useNavigate();

  // Inicializar realtime
  useRealtime();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
    navigate('/login');
  };

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <header className="header-main">
      <div className="header-content">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-3">
          <span className="font-baloo font-bold text-3xl text-[var(--text-primary)]">Unitasks</span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="search-bar hidden sm:block">
          <i className="ri-search-line"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar grupos, publicaciones..."
          />
        </form>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Sound Toggle */}
          <SoundToggle />
          
          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button 
              className="btn-icon relative"
              onClick={() => {
                if (!showNotifications) {
                  loadNotifications();
                }
                setShowNotifications(!showNotifications);
              }}
            >
              <i className="ri-notification-3-line text-xl"></i>
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
              )}
            </button>
            
            {showNotifications && (
              <div className="dropdown w-80">
                <div className="p-3 border-b border-[var(--border-primary)] flex items-center justify-between">
                  <h3 className="font-semibold text-[var(--text-primary)]">Notificaciones</h3>
                  {unreadCount > 0 && (
                    <button 
                      className="text-sm text-[var(--accent-primary)] hover:underline"
                      onClick={markAllAsRead}
                    >
                      Marcar como leídas
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 10).map((notification) => (
                      <div
                        key={notification.id}
                        className={`p-3 border-b border-[var(--border-primary)] hover:bg-[var(--bg-tertiary)] cursor-pointer transition-colors ${
                          !notification.read ? 'bg-[var(--accent-primary)] bg-opacity-5' : ''
                        }`}
                        onClick={() => {
                          if (!notification.read) {
                            markAsRead(notification.id);
                          }
                          setShowNotifications(false);
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center flex-shrink-0">
                            <i className={getNotificationIcon(notification.type)}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[var(--text-primary)]">{notification.title}</p>
                            <p className="text-xs text-[var(--text-muted)] mt-1">{notification.message}</p>
                            <p className="text-xs text-[var(--text-muted)] mt-1">
                              {formatTimeAgo(new Date(notification.created_at))}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-[var(--accent-primary)] rounded-full flex-shrink-0 mt-2"></div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center">
                      <i className="ri-notification-off-line text-3xl text-[var(--text-muted)] mb-2"></i>
                      <p className="text-[var(--text-muted)] text-sm">No tienes notificaciones</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <button 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <div className="avatar">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={profile.username} />
                ) : (
                  <span>{getInitials(profile?.username || user?.email || '')}</span>
                )}
              </div>
              <span className="font-medium text-sm text-[var(--text-primary)] hidden md:block">
                {profile?.username || 'Usuario'}
              </span>
              <i className="ri-arrow-down-s-line text-[var(--text-muted)]"></i>
            </button>

            {showUserMenu && (
              <div className="dropdown w-56">
                <div className="p-3 border-b border-[var(--border-primary)]">
                  <p className="font-semibold text-[var(--text-primary)]">{profile?.username || 'Usuario'}</p>
                  <p className="text-sm text-[var(--text-muted)]">{user?.email}</p>
                </div>
                <div className="py-1">
                  <Link 
                    to="/profile" 
                    className="dropdown-item"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="ri-user-line text-lg"></i>
                    <span>Mi Perfil</span>
                  </Link>
                  <button 
                    className="dropdown-item w-full justify-between"
                    onClick={toggleTheme}
                  >
                    <div className="flex items-center gap-3">
                      <i className={`ri-${theme === 'dark' ? 'sun' : 'moon'}-line text-lg`}></i>
                      <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
                    </div>
                    <div className={`theme-switch ${theme === 'dark' ? 'active' : ''}`}>
                      <div className="theme-switch-handle"></div>
                    </div>
                  </button>
                  <Link 
                    to="/settings" 
                    className="dropdown-item"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <i className="ri-settings-3-line text-lg"></i>
                    <span>Configuración</span>
                  </Link>
                </div>
                <div className="dropdown-divider"></div>
                <button 
                  className="dropdown-item danger"
                  onClick={handleLogout}
                >
                  <i className="ri-logout-box-line text-lg"></i>
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};