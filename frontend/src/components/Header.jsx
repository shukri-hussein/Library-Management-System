import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, BookOpen, Library, LogOut, User, Settings, Bell,
  Search, Moon, Sun, ChevronDown, Home, BarChart3, BookMarked,
  UserPlus, LogIn, Menu as MenuIcon, Info, Phone, HelpCircle,
  FileText, Calendar, Clock, Award, TrendingUp,
  PlusCircle, List, Grid, Star, AlertCircle, Eye, CheckCircle,
  DollarSign, Heart, Shield
} from 'lucide-react';

const Header = ({ toggleDarkMode, isDarkMode, user, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const profileRef = useRef(null);
  const notificationRef = useRef(null);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
    white: '#FFFFFF',
  };

  const [notifications, setNotifications] = useState([
    { id: 1, message: '📚 New book added', read: false, time: '2 min ago' },
    { id: 2, message: '💰 You have a fine of $2.50', read: false, time: '1 hour ago' },
    { id: 3, message: '👤 New member joined', read: true, time: '3 hours ago' },
    { id: 4, message: '📖 Book returned', read: true, time: '5 hours ago' },
    { id: 5, message: '⭐ Book rated', read: false, time: '1 day ago' }
  ]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const isActive = (path) => {
    return location.pathname === path;
  };

  // Navigation items - Home & Books icons waa la badalay
  const navItems = [
    { path: '/', icon: BookOpen, label: 'Home' },        // ← Icons badal
    { path: '/books', icon: Library, label: 'Books' },   // ← Icons badal
    { path: '/about', icon: Info, label: 'About' },
    { path: '/services', icon: Shield, label: 'Services' },
    { path: '/contact', icon: Phone, label: 'Contact' },
    { path: '/help', icon: HelpCircle, label: 'Help' }
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? isDarkMode 
            ? 'bg-gray-900/95 backdrop-blur-xl shadow-2xl' 
            : 'bg-white/95 backdrop-blur-xl shadow-lg'
          : isDarkMode 
            ? 'bg-gray-900/80 backdrop-blur-md' 
            : 'bg-white/80 backdrop-blur-md'
      }`}
      style={{
        borderBottom: `2px solid ${isScrolled ? colors.primary : 'transparent'}`
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-16">

          {/* ===== LOGO ===== */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div 
              className="p-2 rounded-lg transition-all duration-500 group-hover:scale-110"
              style={{ 
                background: colors.primaryGradient,
                boxShadow: `0 2px 12px ${colors.primary}40`
              }}
            >
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span 
              className="text-lg md:text-xl font-bold tracking-tight"
              style={{ color: isDarkMode ? colors.white : colors.primary }}
            >
              Maktabad
            </span>
          </Link>

          {/* ===== NAVIGATION - FARTU WAA WEYN ===== */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-md text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                  isActive(item.path) 
                    ? 'bg-orange-500/20 text-orange-500' 
                    : isDarkMode 
                      ? 'text-gray-300 hover:text-white hover:bg-white/10' 
                      : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* ===== RIGHT SIDE ===== */}
          <div className="flex items-center gap-2 md:gap-3">

            {/* Search */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 rounded-lg transition-all duration-300 hover:scale-110"
              style={{
                color: isDarkMode ? colors.white : colors.primaryDark,
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : colors.primaryLight + '10'
              }}
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Dark Mode */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg transition-all duration-500 hover:scale-110"
              style={{
                backgroundColor: isDarkMode ? colors.primary + '20' : colors.primaryLight + '10',
                color: isDarkMode ? colors.primaryLight : colors.primary
              }}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div ref={notificationRef} className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg transition-all duration-300 hover:scale-110 relative"
                style={{
                  backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : colors.primaryLight + '10',
                  color: isDarkMode ? colors.white : colors.primaryDark
                }}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] flex items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #E53E3E, #C53030)',
                      color: 'white'
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div 
                  className={`absolute right-0 mt-2 w-72 rounded-lg shadow-2xl overflow-hidden z-50 ${
                    isDarkMode ? 'bg-gray-800' : 'bg-white'
                  }`}
                  style={{ border: `1px solid ${isDarkMode ? '#4a5568' : '#e2e8f0'}`, animation: 'slideDown 0.2s ease-out forwards' }}
                >
                  <div className="px-4 py-2 flex items-center justify-between border-b text-sm" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                    <span className="font-bold" style={{ color: isDarkMode ? colors.white : colors.primaryDark }}>Notifications</span>
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: colors.primary + '20', color: colors.primary }}>{unreadCount} new</span>
                  </div>
                  <div className="max-h-56 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} onClick={() => markAsRead(n.id)} className={`px-4 py-2 cursor-pointer transition-all duration-200 text-sm ${!n.read ? 'border-l-2' : ''}`} style={{ borderColor: !n.read ? colors.primary : 'transparent', backgroundColor: !n.read ? (isDarkMode ? colors.primary + '15' : colors.primaryLight + '10') : 'transparent' }}>
                        <p style={{ color: isDarkMode ? colors.white : colors.primaryDark }}>{n.message}</p>
                        <span className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User */}
            {user ? (
              <div ref={profileRef} className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-1.5 p-1 rounded-full transition-all duration-300 hover:scale-105"
                  style={{
                    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : colors.primaryLight + '10',
                    border: `2px solid ${isDarkMode ? colors.primaryLight + '30' : colors.primary + '30'}`
                  }}
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: colors.primaryGradient }}>
                    {user.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block text-sm font-medium mr-1" style={{ color: isDarkMode ? colors.white : colors.primaryDark }}>
                    {user.name?.split(' ')[0] || 'User'}
                  </span>
                  <ChevronDown className={`w-3 h-3 mr-1 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} style={{ color: isDarkMode ? colors.white : colors.primaryDark }} />
                </button>

                {isProfileOpen && (
                  <div className={`absolute right-0 mt-2 w-48 rounded-lg shadow-2xl overflow-hidden z-50 ${
                    isDarkMode ? 'bg-gray-800' : 'bg-white'
                  }`} style={{ border: `1px solid ${isDarkMode ? '#4a5568' : '#e2e8f0'}`, animation: 'slideDown 0.2s ease-out forwards' }}>
                    <div className="px-4 py-3 border-b text-sm" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                      <p className="font-bold" style={{ color: isDarkMode ? colors.white : colors.primaryDark }}>{user.name}</p>
                      <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm transition-all duration-200 hover:bg-orange-50 dark:hover:bg-white/5">
                        <User className="w-4 h-4" style={{ color: colors.primary }} /> Profile
                      </Link>
                      <Link to="/settings" className="flex items-center gap-3 px-4 py-2 text-sm transition-all duration-200 hover:bg-orange-50 dark:hover:bg-white/5">
                        <Settings className="w-4 h-4" style={{ color: colors.primary }} /> Settings
                      </Link>
                      <hr className="my-1" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }} />
                      <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 text-sm transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-500/10" style={{ color: '#E53E3E' }}>
                        <LogOut className="w-4 h-4" /> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-105 flex items-center gap-1.5" style={{ color: colors.white, background: colors.primaryGradient }}>
                  <LogIn className="w-4 h-4" /> Login
                </Link>
                <Link to="/register" className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 hover:scale-105 flex items-center gap-1.5" style={{ color: colors.primary, backgroundColor: colors.primaryLight + '15', border: `1px solid ${colors.primary}` }}>
                  <UserPlus className="w-4 h-4" /> Register
                </Link>
              </div>
            )}

            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 rounded-lg lg:hidden transition-all duration-300 hover:scale-110" style={{ backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : colors.primaryLight + '10', color: isDarkMode ? colors.white : colors.primaryDark }}>
              {isMenuOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ===== SEARCH INPUT ===== */}
        {isSearchOpen && (
          <div className={`py-2 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`} style={{ borderBottom: `2px solid ${colors.primary}` }}>
            <form onSubmit={handleSearch} className="relative">
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search books, author or ISBN..." className="w-full px-4 py-2 pr-10 rounded-lg outline-none text-sm" style={{ backgroundColor: isDarkMode ? '#2d3748' : '#f3f4f6', color: isDarkMode ? colors.white : colors.primaryDark, border: `1px solid ${isDarkMode ? 'transparent' : colors.primaryLight}50` }} autoFocus />
              <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all duration-200 hover:scale-110" style={{ backgroundColor: colors.primary, color: colors.white }}>
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ===== MOBILE MENU ===== */}
        {isMenuOpen && (
          <div className={`lg:hidden py-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <nav className="flex flex-col gap-1 max-h-[calc(100vh-10rem)] overflow-y-auto">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-base font-semibold transition-all duration-200 ${
                    isActive(item.path) 
                      ? 'bg-orange-500/20 text-orange-500' 
                      : isDarkMode 
                        ? 'text-gray-300 hover:text-white hover:bg-white/5' 
                        : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50'
                  }`}
                >
                  <item.icon className="w-5 h-5" style={{ color: colors.primary }} />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-6px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </header>
  );
};

export default Header;