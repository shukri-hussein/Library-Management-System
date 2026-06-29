import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  BookMarked,
  Library,
  Settings,
  LogOut,
  User,
  Bell,
  FileText,
  Calendar,
  Clock,
  DollarSign,
  BarChart3,
  TrendingUp,
  Award,
  Shield,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  PlusCircle,
  List,
  Grid,
  Search,
  Filter,
  Download,
  Upload,
  Mail,
  MessageCircle,
  Star,
  Heart,
  Zap,
  Sparkles,
  AlertCircle,
  UserPlus,
  UserCheck
} from 'lucide-react';

const Sidebar = ({ user, onLogout, isSidebarOpen, setIsSidebarOpen }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [expandedMenus, setExpandedMenus] = useState({
    books: true,
    members: false,
    borrows: false,
    reports: false
  });
  const location = useLocation();

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  const toggleMenu = (menu) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isActiveSub = (path) => {
    return location.pathname.startsWith(path);
  };

  // ============================================
  // NAVIGATION ITEMS - LA HAGAAJAY / SERVICES
  // ============================================
  const navItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/dashboard',
      exact: true
    },
    {
      icon: BookOpen,
      label: 'Books',
      path: '/dashboard/books',
      subItems: [
        { label: 'All Books', path: '/dashboard/books', icon: List },
        { label: 'Add Book', path: '/dashboard/books/add', icon: PlusCircle },
        { label: 'Categories', path: '/dashboard/books/categories', icon: Grid },
        { label: 'Popular Books', path: '/dashboard/books/popular', icon: TrendingUp }
      ]
    },
    {
      icon: Users,
      label: 'Members',
      path: '/dashboard/members',
      subItems: [
        { label: 'All Members', path: '/dashboard/members', icon: Users },
        { label: 'Add Member', path: '/dashboard/members/add', icon: UserPlus },
        { label: 'Active Members', path: '/dashboard/members/active', icon: UserCheck }
      ]
    },
    {
      icon: BookMarked,
      label: 'Borrows',
      path: '/dashboard/borrows',
      subItems: [
        { label: 'All Borrows', path: '/dashboard/borrows', icon: List },
        { label: 'Active Borrows', path: '/dashboard/borrows/active', icon: Clock },
        { label: 'Overdue', path: '/dashboard/borrows/overdue', icon: AlertCircle },
        { label: 'Fines', path: '/dashboard/borrows/fines', icon: DollarSign }
      ]
    },
    { 
      icon: FileText, 
      label: 'Reports', 
      path: '/dashboard/reports',
      subItems: [
        { label: 'Books Report', path: '/dashboard/reports/books', icon: Library },
        { label: 'Members Report', path: '/dashboard/reports/members', icon: Users },
        { label: 'Borrows Report', path: '/dashboard/reports/borrows', icon: BookMarked },
        { label: 'Fines Report', path: '/dashboard/reports/fines', icon: DollarSign }
      ]
    },
    {
      icon: BarChart3,
      label: 'Analytics',
      path: '/dashboard/analytics',
      exact: true
    },
    {
      icon: Mail,
      label: 'Contact',
      path: '/dashboard/contact',
      exact: true
    },
    {
      icon: Settings,
      label: 'Settings',
      path: '/dashboard/settings',
      exact: true
    }
    // ===== SERVICES WAA LAGA SAARAY SIDOO KALE =====
    // Haddii aad rabto Services, ku dar hal mar oo kaliya:
    // {
    //   icon: Shield,
    //   label: 'Services',
    //   path: '/dashboard/services',
    //   exact: true
    // }
  ];

  // ===== REMOVE DUPLICATES =====
  const uniqueNavItems = navItems.filter((item, index, self) => 
    index === self.findIndex(t => t.path === item.path)
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed top-0 left-0 z-50 h-full w-72 transition-all duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isDarkMode ? 'bg-gray-900' : 'bg-white'} shadow-2xl`}
        style={{
          borderRight: `1px solid ${isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`
        }}
      >
        {/* ===== SIDEBAR HEADER ===== */}
        <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div 
              className="p-2 rounded-xl transition-all duration-300 group-hover:scale-110"
              style={{
                background: colors.primaryGradient,
                boxShadow: `0 4px 15px ${colors.primary}40`
              }}
            >
              <Library className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>
                Maktabad
              </h1>
              <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                Admin Panel
              </p>
            </div>
          </Link>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
          </button>
        </div>

        {/* ===== USER PROFILE ===== */}
        <div className={`p-4 border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
              style={{
                background: colors.primaryGradient,
                boxShadow: `0 4px 15px ${colors.primary}40`
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {user?.name || 'Admin'}
              </p>
              <p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                {user?.email || 'admin@library.com'}
              </p>
              <span 
                className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1"
                style={{
                  backgroundColor: colors.primary + '20',
                  color: colors.primary
                }}
              >
                {user?.role?.toUpperCase() || 'ADMIN'}
              </span>
            </div>
            <Link
              to="/dashboard/settings"
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <Settings className="w-4 h-4" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }} />
            </Link>
          </div>
        </div>

        {/* ===== NAVIGATION ===== */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {uniqueNavItems.map((item, index) => {
            // Use unique key
            const uniqueKey = item.path || `nav-${index}`;
            return (
              <div key={uniqueKey}>
                {item.subItems ? (
                  // With Sub-items
                  <div>
                    <button
                      onClick={() => toggleMenu(item.path.split('/')[2])}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
                        isActiveSub(item.path)
                          ? 'bg-orange-500/10 text-orange-500'
                          : isDarkMode
                            ? 'text-gray-300 hover:bg-white/5 hover:text-white'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-4 h-4" style={{ color: isActiveSub(item.path) ? colors.primary : undefined }} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                      {expandedMenus[item.path.split('/')[2]] ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    
                    {expandedMenus[item.path.split('/')[2]] && (
                      <div className="ml-4 mt-1 space-y-0.5">
                        {item.subItems.map((subItem, subIndex) => (
                          <Link
                            key={`${subItem.path}-${subIndex}`}
                            to={subItem.path}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                              isActive(subItem.path)
                                ? 'bg-orange-500/20 text-orange-500'
                                : isDarkMode
                                  ? 'text-gray-400 hover:bg-white/5 hover:text-white'
                                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                            }`}
                          >
                            <subItem.icon className="w-3.5 h-3.5" />
                            {subItem.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  // Without Sub-items
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-orange-500/10 text-orange-500'
                        : isDarkMode
                          ? 'text-gray-300 hover:bg-white/5 hover:text-white'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                    }`}
                  >
                    <item.icon className="w-4 h-4" style={{ color: isActive(item.path) ? colors.primary : undefined }} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                )}
              </div>
            );
          })}
        </nav>

        {/* ===== BOTTOM ===== */}
        <div className={`p-3 border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
          <Link
            to="/help"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm ${
              isDarkMode
                ? 'text-gray-300 hover:bg-white/5 hover:text-white'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Help Center
          </Link>
          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10`}
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;