import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  Clock,
  CheckCircle,
  AlertCircle,
  Search,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Loader,
  ArrowLeft,
  UserCheck,
  UserX,
  Award,
  TrendingDown,
  Activity,
  Zap,
  Target,
  Eye,
  Star,
  Heart,
  PieChart,
  LineChart as LineChartIcon,
  BarChart as BarChartIcon
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// Chart.js imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Pie } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const AdminAnalytics = () => {
  const navigate = useNavigate();
  const location = useLocation();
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
    reports: false,
    borrows: false
  });
  const [timeRange, setTimeRange] = useState('month');

  // ===== ANALYTICS DATA =====
  const [analytics, setAnalytics] = useState({
    totalBooks: 0,
    totalMembers: 0,
    totalBorrows: 0,
    totalFines: 0,
    activeMembers: 0,
    inactiveMembers: 0,
    overdueBorrows: 0,
    monthlyData: [],
    categoryDistribution: [],
    borrowTrends: [],
    topBooks: [],
    recentActivity: [],
    memberGrowth: [],
    revenueData: []
  });

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
    chartColors: ['#E67E22', '#D35400', '#F39C12', '#F1C40F', '#2ECC71', '#3498DB', '#9B59B6', '#1ABC9C']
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
    { 
      icon: BarChart3, 
      label: 'Analytics', 
      path: '/dashboard/analytics' 
    },
    { icon: Mail, label: 'Contact', path: '/dashboard/contact' },
    { icon: FileText, label: 'Settings', path: '/dashboard/settings' }
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ===== CHECK IF ROUTE IS ACTIVE =====
  const isActive = (path) => {
    return location.pathname === path;
  };

  const isParentActive = (item) => {
    if (item.subItems) {
      return item.subItems.some(sub => location.pathname === sub.path);
    }
    return location.pathname === item.path;
  };

  // ===== FETCH ANALYTICS DATA =====
  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch Books
      const booksRes = await axios.get('http://localhost:5000/api/books', { headers });
      
      // 2. Fetch Members
      const membersRes = await axios.get('http://localhost:5000/api/members', { headers });
      
      // 3. Fetch Borrows
      const borrowsRes = await axios.get('http://localhost:5000/api/borrows', { headers });

      const books = booksRes.data.data || [];
      const members = membersRes.data.data || [];
      const borrows = borrowsRes.data.data || [];

      // Calculate stats
      const totalBooks = books.length;
      const totalMembers = members.length;
      const totalBorrows = borrows.length;
      const totalFines = borrows.reduce((sum, b) => sum + (b.fine || 0), 0);
      
      // ============================================
      // FIX: Active Members using isActive
      // ============================================
      // Active members: isActive === true
      const activeMembers = members.filter(m => 
        m.isActive === true
      ).length;
      
      // Inactive members: isActive === false
      const inactiveMembers = members.filter(m => 
        m.isActive === false
      ).length;
      
      const overdueBorrows = borrows.filter(b => b.status === 'Overdue').length;

      // Category distribution
      const categoryMap = {};
      books.forEach(book => {
        const cat = book.category || 'Uncategorized';
        categoryMap[cat] = (categoryMap[cat] || 0) + 1;
      });
      const categoryDistribution = Object.entries(categoryMap).map(([name, count]) => ({ name, count }));

      // Monthly borrow trends
      const monthlyData = {};
      borrows.forEach(b => {
        const date = new Date(b.createdAt);
        const month = date.toLocaleString('default', { month: 'short' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      });
      const borrowTrends = Object.entries(monthlyData).map(([month, count]) => ({ month, count }));

      // Top borrowed books
      const bookCounts = {};
      borrows.forEach(b => {
        const title = b.book?.title || 'Unknown';
        bookCounts[title] = (bookCounts[title] || 0) + 1;
      });
      const topBooks = Object.entries(bookCounts)
        .map(([title, count]) => ({ title, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Member growth (mock data for demo)
      const memberGrowth = [
        { month: 'Jan', count: Math.floor(Math.random() * 30) + 10 },
        { month: 'Feb', count: Math.floor(Math.random() * 30) + 15 },
        { month: 'Mar', count: Math.floor(Math.random() * 30) + 20 },
        { month: 'Apr', count: Math.floor(Math.random() * 30) + 25 },
        { month: 'May', count: Math.floor(Math.random() * 30) + 18 },
        { month: 'Jun', count: Math.floor(Math.random() * 30) + 30 }
      ];

      // Revenue data (mock)
      const revenueData = [
        { month: 'Jan', amount: Math.floor(Math.random() * 500) + 100 },
        { month: 'Feb', amount: Math.floor(Math.random() * 500) + 150 },
        { month: 'Mar', amount: Math.floor(Math.random() * 500) + 200 },
        { month: 'Apr', amount: Math.floor(Math.random() * 500) + 250 },
        { month: 'May', amount: Math.floor(Math.random() * 500) + 180 },
        { month: 'Jun', amount: Math.floor(Math.random() * 500) + 300 }
      ];

      // Recent activity
      const recentActivity = borrows
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(b => ({
          action: `${b.member?.firstName || 'Someone'} borrowed "${b.book?.title || 'a book'}"`,
          time: new Date(b.createdAt).toLocaleString(),
          status: b.status
        }));

      setAnalytics({
        totalBooks,
        totalMembers,
        totalBorrows,
        totalFines,
        activeMembers,
        inactiveMembers,
        overdueBorrows,
        categoryDistribution,
        borrowTrends,
        topBooks,
        recentActivity,
        memberGrowth,
        revenueData
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setError('Failed to load analytics data');
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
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

  // ===== CHART CONFIGURATIONS =====
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: isDarkMode ? '#e5e7eb' : '#1f2937',
          font: { size: 12 }
        }
      }
    },
    scales: {
      x: {
        ticks: { color: isDarkMode ? '#9ca3af' : '#6b7280' },
        grid: { color: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
      },
      y: {
        ticks: { color: isDarkMode ? '#9ca3af' : '#6b7280' },
        grid: { color: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
      }
    }
  };

  const getChartColors = () => ({
    borderColor: colors.primary,
    backgroundColor: isDarkMode ? 'rgba(230, 126, 34, 0.2)' : 'rgba(230, 126, 34, 0.1)',
    pointBackgroundColor: colors.primary,
    pointBorderColor: isDarkMode ? '#1f2937' : '#ffffff'
  });

  if (loading) {
    return (
      <div className={`flex items-center justify-center min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading analytics...</p>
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
              <div>
                <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  📊 Analytics Dashboard
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Real-time insights and analytics
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select 
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className={`px-3 py-1.5 rounded-lg text-sm outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-gray-200 text-gray-800 border-gray-300'}`}
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
              <button onClick={fetchAnalyticsData} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-6">
          
          {/* ===== STATS CARDS ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Books</p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{analytics.totalBooks}</p>
                </div>
                <div className="p-3 rounded-xl bg-blue-500/10">
                  <BookOpen className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Members</p>
                  <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{analytics.totalMembers}</p>
                </div>
                <div className="p-3 rounded-xl bg-green-500/10">
                  <Users className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Borrows</p>
                  <p className={`text-2xl font-bold text-orange-500`}>{analytics.totalBorrows}</p>
                </div>
                <div className="p-3 rounded-xl bg-orange-500/10">
                  <BookMarked className="w-6 h-6 text-orange-500" />
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} transition-all duration-300 hover:scale-105`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Fines</p>
                  <p className={`text-2xl font-bold text-red-500`}>${analytics.totalFines.toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-xl bg-red-500/10">
                  <DollarSign className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </div>
          </div>

          {/* ===== SECONDARY STATS - FIXED ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active Members</p>
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-green-500" />
                <span className={`text-2xl font-bold text-green-500`}>{analytics.activeMembers}</span>
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {analytics.totalMembers > 0 
                  ? `${Math.round((analytics.activeMembers / analytics.totalMembers) * 100)}% of total`
                  : '0% of total'}
              </p>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Inactive Members</p>
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-red-500" />
                <span className={`text-2xl font-bold text-red-500`}>{analytics.inactiveMembers}</span>
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {analytics.totalMembers > 0 
                  ? `${Math.round((analytics.inactiveMembers / analytics.totalMembers) * 100)}% of total`
                  : '0% of total'}
              </p>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overdue Borrows</p>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className={`text-2xl font-bold text-red-500`}>{analytics.overdueBorrows}</span>
              </div>
            </div>

            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Avg Fine</p>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-yellow-500" />
                <span className={`text-2xl font-bold text-yellow-500`}>
                  ${analytics.totalBorrows > 0 ? (analytics.totalFines / analytics.totalBorrows).toFixed(2) : '0.00'}
                </span>
              </div>
            </div>
          </div>

          {/* ===== CHARTS ===== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            
            {/* Borrow Trends - Line Chart */}
            <div className={`p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                📈 Borrow Trends
              </h3>
              <div className="h-64">
                <Line
                  data={{
                    labels: analytics.borrowTrends.map(d => d.month),
                    datasets: [{
                      label: 'Borrows',
                      data: analytics.borrowTrends.map(d => d.count),
                      ...getChartColors(),
                      fill: true,
                      tension: 0.4
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>

            {/* Category Distribution - Doughnut Chart */}
            <div className={`p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                📚 Book Categories
              </h3>
              <div className="h-64">
                <Doughnut
                  data={{
                    labels: analytics.categoryDistribution.map(d => d.name),
                    datasets: [{
                      data: analytics.categoryDistribution.map(d => d.count),
                      backgroundColor: colors.chartColors.slice(0, analytics.categoryDistribution.length),
                      borderColor: isDarkMode ? '#1f2937' : '#ffffff',
                      borderWidth: 2
                    }]
                  }}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      legend: {
                        ...chartOptions.plugins.legend,
                        position: 'right'
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* ===== SECOND ROW CHARTS ===== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            
            {/* Member Growth - Bar Chart */}
            <div className={`p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                👥 Member Growth
              </h3>
              <div className="h-64">
                <Bar
                  data={{
                    labels: analytics.memberGrowth.map(d => d.month),
                    datasets: [{
                      label: 'New Members',
                      data: analytics.memberGrowth.map(d => d.count),
                      backgroundColor: colors.chartColors,
                      borderRadius: 8
                    }]
                  }}
                  options={chartOptions}
                />
              </div>
            </div>

            {/* Top Books - Bar Chart */}
            <div className={`p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                🏆 Most Borrowed Books
              </h3>
              <div className="h-64">
                <Bar
                  data={{
                    labels: analytics.topBooks.map(d => d.title.length > 15 ? d.title.substring(0, 15) + '...' : d.title),
                    datasets: [{
                      label: 'Borrows',
                      data: analytics.topBooks.map(d => d.count),
                      backgroundColor: colors.chartColors.slice(0, analytics.topBooks.length),
                      borderRadius: 8
                    }]
                  }}
                  options={{
                    ...chartOptions,
                    indexAxis: 'y',
                    plugins: {
                      ...chartOptions.plugins,
                      legend: { display: false }
                    }
                  }}
                />
              </div>
            </div>
          </div>

          {/* ===== RECENT ACTIVITY ===== */}
          <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6 border-b" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
              <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                ⚡ Recent Activity
              </h3>
            </div>
            <div className="divide-y" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
              {analytics.recentActivity.length === 0 ? (
                <div className={`p-6 text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  No recent activity
                </div>
              ) : (
                analytics.recentActivity.map((activity, index) => (
                  <div key={index} className={`flex items-center gap-4 p-4 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-orange-500/10">
                      <Activity className="w-5 h-5 text-orange-500" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {activity.action}
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {activity.time}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      activity.status === 'Returned' 
                        ? 'bg-green-500/20 text-green-500' 
                        : activity.status === 'Overdue'
                          ? 'bg-red-500/20 text-red-500'
                          : 'bg-blue-500/20 text-blue-500'
                    }`}>
                      {activity.status || 'Active'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ===== FOOTER ===== */}
          <div className="mt-6 text-center">
            <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              Data updated {new Date().toLocaleString()} • Maktabad Library System
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;