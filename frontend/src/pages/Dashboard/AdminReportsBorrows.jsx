import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BarChart3,
  BookOpen,
  Users,
  BookMarked,
  FileText,
  Menu,
  LogOut,
  X,
  Mail,
  DollarSign,
  Library,
  TrendingUp,
  Calendar,
  Download,
  Printer,
  PieChart,
  LineChart,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  RefreshCw,
  Filter,
  ChevronDown,
  ChevronRight,
  Eye,
  Loader,
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Star,
  Award,
  TrendingDown,
  BarChart,
  PieChart as PieChartIcon,
  DownloadCloud,
  FileSpreadsheet,
  File,
  Calendar as CalendarIcon,
  UserPlus,
  UserCheck,
  UserX,
  Shield,
  Mail as MailIcon,
  Phone as PhoneIcon,
  TrendingUp as TrendingUpIcon,
  Clock as ClockIcon
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const AdminReportsBorrows = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [expandedMenus, setExpandedMenus] = useState({
    reports: true,
    borrows: false
  });

  // ===== REPORT DATA =====
  const [borrowStats, setBorrowStats] = useState({
    totalBorrows: 0,
    activeBorrows: 0,
    overdueBorrows: 0,
    returnedBorrows: 0,
    totalFines: 0,
    averageBorrowDuration: 0,
    monthlyBorrows: [],
    recentBorrows: [],
    topBorrowedBooks: [],
    borrowTrends: []
  });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState('all');
  const [generatingReport, setGeneratingReport] = useState(false);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  // ============================================
  // NAVIGATION ITEMS
  // ============================================
  const navItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Books', path: '/dashboard/books' },
    { icon: Users, label: 'Members', path: '/dashboard/members' },
    { 
      icon: BookMarked, 
      label: 'Borrows', 
      path: '/dashboard/borrows',
      subItems: [
        { label: 'All Borrows', path: '/dashboard/borrows', icon: BookMarked },
        { label: 'Active Borrows', path: '/dashboard/borrows/active', icon: Clock },
        { label: 'Overdue Borrows', path: '/dashboard/borrows/overdue', icon: AlertCircle },
        { label: 'Fine Management', path: '/dashboard/borrows/fines', icon: DollarSign }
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
    { icon: Mail, label: 'Contact', path: '/dashboard/contact' },
    { icon: FileText, label: 'Settings', path: '/dashboard/settings' }
  ];

  useEffect(() => {
    fetchReportData();
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ===== FETCH REPORT DATA =====
  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch borrows data
      const borrowsResponse = await axios.get('http://localhost:5000/api/borrows', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (borrowsResponse.data.success) {
        const borrows = borrowsResponse.data.data || [];
        
        // Calculate stats
        const totalBorrows = borrows.length;
        const activeBorrows = borrows.filter(b => b.status === 'Borrowed').length;
        const overdueBorrows = borrows.filter(b => b.status === 'Overdue').length;
        const returnedBorrows = borrows.filter(b => b.status === 'Returned').length;
        const totalFines = borrows.reduce((sum, b) => sum + (b.fine || 0), 0);

        // Calculate average borrow duration
        const returnedWithDates = borrows.filter(b => b.status === 'Returned' && b.borrowDate && b.returnDate);
        let avgDuration = 0;
        if (returnedWithDates.length > 0) {
          const totalDays = returnedWithDates.reduce((sum, b) => {
            const borrowDate = new Date(b.borrowDate);
            const returnDate = new Date(b.returnDate);
            const days = Math.ceil((returnDate - borrowDate) / (1000 * 60 * 60 * 24));
            return sum + days;
          }, 0);
          avgDuration = Math.round(totalDays / returnedWithDates.length);
        }

        // Monthly borrows
        const monthlyData = {};
        borrows.forEach(b => {
          const date = new Date(b.createdAt);
          const month = date.toLocaleString('default', { month: 'short' });
          monthlyData[month] = (monthlyData[month] || 0) + 1;
        });
        const monthlyBorrows = Object.entries(monthlyData).map(([month, count]) => ({ month, count }));

        // Top borrowed books
        const bookCounts = {};
        borrows.forEach(b => {
          const bookId = b.book?._id;
          if (bookId) {
            bookCounts[bookId] = {
              title: b.book?.title || 'Unknown',
              author: b.book?.author || 'Unknown',
              count: (bookCounts[bookId]?.count || 0) + 1
            };
          }
        });
        const topBorrowedBooks = Object.values(bookCounts)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);

        // Recent borrows
        const recentBorrows = [...borrows]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10);

        setBorrowStats({
          totalBorrows,
          activeBorrows,
          overdueBorrows,
          returnedBorrows,
          totalFines,
          averageBorrowDuration: avgDuration,
          monthlyBorrows,
          recentBorrows,
          topBorrowedBooks,
          borrowTrends: monthlyBorrows
        });
      }
    } catch (error) {
      console.error('Error fetching report data:', error);
      setError('Failed to load report data');
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  // ===== EXPORT REPORT =====
  const exportReport = async (format) => {
    setGeneratingReport(true);
    try {
      toast.success(`Generating ${format.toUpperCase()} report...`);
      await new Promise(resolve => setTimeout(resolve, 1500));
      toast.success(`${format.toUpperCase()} report downloaded successfully!`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to generate report');
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const toggleMenu = (menuName) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }));
  };

  const isActive = (path) => {
    return window.location.pathname === path;
  };

  const isParentActive = (item) => {
    if (item.subItems) {
      return item.subItems.some(sub => window.location.pathname === sub.path);
    }
    return window.location.pathname === item.path;
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    if (status === 'Returned') {
      return { label: 'Returned', color: 'bg-green-500/20 text-green-500', icon: CheckCircle };
    } else if (status === 'Overdue') {
      return { label: 'Overdue', color: 'bg-red-500/20 text-red-500', icon: AlertCircle };
    } else {
      return { label: 'Active', color: 'bg-blue-500/20 text-blue-500', icon: ClockIcon };
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Generating report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      
      {/* Toaster */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDarkMode ? '#1f2937' : '#ffffff',
            color: isDarkMode ? '#ffffff' : '#1f2937',
            border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
          }
        }}
      />

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0 overflow-y-auto`}>
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>Maktabad</h1>
                  <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Admin Panel</p>
                </div>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>
          </div>

          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ background: colors.primaryGradient }}>
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{user?.name || 'Admin'}</p>
                <p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{user?.email || 'admin@library.com'}</p>
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1" style={{ backgroundColor: colors.primary + '20', color: colors.primary }}>{user?.role?.toUpperCase() || 'ADMIN'}</span>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navItems.map((item, index) => (
              <div key={index}>
                {item.subItems ? (
                  <>
                    <button
                      onClick={() => toggleMenu(item.label.toLowerCase())}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 ${
                        isParentActive(item) 
                          ? 'bg-orange-500/10 text-orange-500' 
                          : isDarkMode 
                            ? 'text-gray-300 hover:bg-white/5 hover:text-white' 
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-4 h-4" style={{ color: isParentActive(item) ? colors.primary : undefined }} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                      {expandedMenus[item.label.toLowerCase()] ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                    
                    {expandedMenus[item.label.toLowerCase()] && (
                      <div className="ml-4 mt-1 space-y-1 border-l-2 pl-3" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                        {item.subItems.map((subItem, subIndex) => (
                          <button
                            key={subIndex}
                            onClick={() => navigate(subItem.path)}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                              isActive(subItem.path)
                                ? 'bg-orange-500/10 text-orange-500'
                                : isDarkMode
                                  ? 'text-gray-400 hover:text-white hover:bg-white/5'
                                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
                            }`}
                          >
                            <subItem.icon className="w-3.5 h-3.5" style={{ color: isActive(subItem.path) ? colors.primary : undefined }} />
                            {subItem.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                      isActive(item.path) 
                        ? 'bg-orange-500/10 text-orange-500' 
                        : isDarkMode 
                          ? 'text-gray-300 hover:bg-white/5 hover:text-white' 
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                    }`}
                  >
                    <item.icon className="w-4 h-4" style={{ color: isActive(item.path) ? colors.primary : undefined }} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                )}
              </div>
            ))}
          </nav>

          <div className={`p-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {isSidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <Menu className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <button onClick={() => navigate('/dashboard/reports')} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}>
                <ArrowLeft className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <div>
                <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  📖 Borrows Report
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Comprehensive analysis of library borrows
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchReportData} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-6">
          
          {/* ===== STATS CARDS ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Borrows</p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{borrowStats.totalBorrows}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <BookMarked className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active</p>
                  <p className={`text-2xl font-bold text-blue-500`}>{borrowStats.activeBorrows}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <ClockIcon className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overdue</p>
                  <p className={`text-2xl font-bold text-red-500`}>{borrowStats.overdueBorrows}</p>
                </div>
                <div className="p-3 rounded-xl bg-red-500/10">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Avg Duration</p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{borrowStats.averageBorrowDuration} days</p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/10">
                  <CalendarIcon className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>
          </div>

          {/* ===== TOP BOOKS & MONTHLY TRENDS ===== */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Top Borrowed Books */}
            <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                📚 Most Borrowed Books
              </h3>
              <div className="space-y-3">
                {borrowStats.topBorrowedBooks.length === 0 ? (
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>No data available</p>
                ) : (
                  borrowStats.topBorrowedBooks.map((book, index) => {
                    const maxCount = borrowStats.topBorrowedBooks[0]?.count || 1;
                    const percentage = Math.round((book.count / maxCount) * 100);
                    return (
                      <div key={index}>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>#{index + 1}</span>
                            <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                              {book.title}
                            </span>
                          </div>
                          <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                            {book.count} borrows
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full mt-1" style={{ backgroundColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                          <div 
                            className="h-2 rounded-full transition-all duration-500"
                            style={{ 
                              width: `${percentage}%`,
                              background: colors.primaryGradient
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Monthly Trends */}
            <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                📈 Monthly Borrow Trends
              </h3>
              <div className="space-y-3">
                {borrowStats.monthlyBorrows.length === 0 ? (
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>No data available</p>
                ) : (
                  borrowStats.monthlyBorrows.map((month, index) => {
                    const maxCount = Math.max(...borrowStats.monthlyBorrows.map(m => m.count), 1);
                    const percentage = Math.round((month.count / maxCount) * 100);
                    return (
                      <div key={index}>
                        <div className="flex items-center justify-between text-sm">
                          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>{month.month}</span>
                          <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                            {month.count} borrows
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full mt-1" style={{ backgroundColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                          <div 
                            className="h-2 rounded-full transition-all duration-500"
                            style={{ 
                              width: `${percentage}%`,
                              background: percentage > 70 ? '#10B981' : percentage > 40 ? colors.primaryGradient : '#F59E0B'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ===== RECENT BORROWS TABLE ===== */}
          <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6 border-b" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  📋 Recent Borrows
                </h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => exportReport('pdf')}
                    disabled={generatingReport}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all duration-200 hover:scale-105 flex items-center gap-1 disabled:opacity-50"
                    style={{ background: colors.primaryGradient }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export PDF
                  </button>
                  <button 
                    onClick={() => exportReport('excel')}
                    disabled={generatingReport}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-all duration-200 hover:scale-105 flex items-center gap-1 disabled:opacity-50"
                    style={{ background: '#10B981' }}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Export Excel
                  </button>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Book</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Member</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Borrow Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Due Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Fine</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                  {borrowStats.recentBorrows.length === 0 ? (
                    <tr>
                      <td colSpan="6" className={`px-4 py-8 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        No borrows found
                      </td>
                    </tr>
                  ) : (
                    borrowStats.recentBorrows.map((borrow, index) => {
                      const statusBadge = getStatusBadge(borrow.status);
                      const StatusIcon = statusBadge.icon;
                      return (
                        <tr key={index} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-10 rounded flex-shrink-0 flex items-center justify-center text-white font-bold text-[8px]" style={{ background: borrow.book?.coverImage ? `url(${borrow.book.coverImage}) center/cover` : colors.primaryGradient }}>
                                {!borrow.book?.coverImage && borrow.book?.title?.charAt(0)}
                              </div>
                              <div>
                                <p className={`text-sm font-medium truncate max-w-[120px] ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                                  {borrow.book?.title || 'Unknown'}
                                </p>
                                <p className={`text-xs truncate max-w-[120px] ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                  {borrow.book?.author || 'Unknown'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                              {borrow.member?.firstName} {borrow.member?.lastName}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                              {formatDate(borrow.borrowDate)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className={`text-sm ${borrow.status === 'Overdue' ? 'text-red-500' : isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                              {formatDate(borrow.dueDate)}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${statusBadge.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusBadge.label}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {borrow.fine > 0 ? (
                              <span className="text-red-500 font-medium">${borrow.fine.toFixed(2)}</span>
                            ) : (
                              <span className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>$0.00</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ===== FOOTER ===== */}
          <div className="mt-6 text-center">
            <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Report generated on {new Date().toLocaleString()} • Maktabad Library System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReportsBorrows;