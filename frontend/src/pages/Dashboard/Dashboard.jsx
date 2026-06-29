import React, { useState, useEffect } from 'react';
import { Link, Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import {
  BookOpen,
  Users,
  BookMarked,
  DollarSign,
  TrendingUp,
  Clock,
  AlertCircle,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Download,
  RefreshCw,
  User,
  FileText,
  Loader,
  CheckCircle,
  XCircle,
  
} from 'lucide-react';

const Dashboard = ({ user, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeMembers: 0,
    totalBorrows: 0,
    activeBorrows: 0,
    overdueBorrows: 0,
    totalFines: 0,
    recentActivities: []
  });
  const [borrowActivity, setBorrowActivity] = useState([]);
  const navigate = useNavigate();

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to view dashboard');
        setLoading(false);
        return;
      }

      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch Books
      const booksRes = await axios.get('http://localhost:5000/api/books', { headers });
      
      // 2. Fetch Members
      const membersRes = await axios.get('http://localhost:5000/api/members', { headers });
      
      // 3. Fetch Member Stats
      const memberStatsRes = await axios.get('http://localhost:5000/api/members/stats', { headers });
      
      // 4. Fetch Borrows
      const borrowsRes = await axios.get('http://localhost:5000/api/borrows', { headers });

      // Process Books
      let totalBooks = 0;
      if (booksRes.data.success) {
        totalBooks = booksRes.data.pagination?.total || booksRes.data.data?.length || 0;
      }

      // Process Members
      let totalMembers = 0;
      let activeMembers = 0;
      if (membersRes.data.success) {
        totalMembers = membersRes.data.pagination?.total || membersRes.data.data?.length || 0;
      }
      if (memberStatsRes.data.success) {
        activeMembers = memberStatsRes.data.data?.active || 0;
      }

      // Process Borrows
      let totalBorrows = 0;
      let activeBorrows = 0;
      let overdueBorrows = 0;
      let totalFines = 0;
      let recentActivities = [];

      if (borrowsRes.data.success) {
        const borrows = borrowsRes.data.data || [];
        totalBorrows = borrows.length;
        activeBorrows = borrows.filter(b => b.status === 'Borrowed').length;
        overdueBorrows = borrows.filter(b => b.status === 'Overdue').length;
        totalFines = borrows.reduce((sum, b) => sum + (b.fine || 0), 0);

        // Recent Activities (last 5)
        recentActivities = borrows.slice(0, 5).map(b => ({
          id: b._id,
          action: b.status === 'Returned' ? 'Book Returned' : 
                  b.status === 'Overdue' ? 'Overdue' : 'Book Borrowed',
          user: b.member?.firstName + ' ' + b.member?.lastName || 'Unknown',
          book: b.book?.title || 'Unknown Book',
          time: new Date(b.borrowDate).toLocaleDateString(),
          status: b.status === 'Returned' ? 'success' : 
                  b.status === 'Overdue' ? 'warning' : 'info'
        }));
      }

      // Calculate borrow activity (last 7 days)
      const activityData = [];
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayStr = date.toISOString().split('T')[0];
        const count = borrowsRes.data?.data?.filter(b => 
          b.borrowDate && new Date(b.borrowDate).toISOString().split('T')[0] === dayStr
        ).length || 0;
        activityData.push({
          day: days[6 - i],
          count: count
        });
      }
      setBorrowActivity(activityData);

      setStats({
        totalBooks,
        totalMembers,
        activeMembers,
        totalBorrows,
        activeBorrows,
        overdueBorrows,
        totalFines,
        recentActivities
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        // navigate('/login');
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server.');
      } else {
        setError('Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      icon: BookOpen,
      label: 'Total Books',
      value: stats.totalBooks,
      change: '+12%',
      color: colors.primary,
      bg: colors.primary + '20'
    },
    {
      icon: Users,
      label: 'Active Members',
      value: stats.activeMembers,
      change: '+8%',
      color: '#4299E1',
      bg: '#4299E120'
    },
    {
      icon: BookMarked,
      label: 'Active Borrows',
      value: stats.activeBorrows,
      change: '-3%',
      color: '#48BB78',
      bg: '#48BB7820'
    },
    {
      icon: DollarSign,
      label: 'Total Fines',
      value: `$${stats.totalFines.toFixed(2)}`,
      change: '+5%',
      color: '#FC8181',
      bg: '#FC818120'
    }
  ];

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-16 h-16 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 mx-auto text-red-500" />
          <h3 className={`text-xl font-bold mt-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
            Something went wrong
          </h3>
          <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 px-6 py-2 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
            style={{ background: colors.primaryGradient }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar 
        user={user} 
        onLogout={onLogout} 
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 overflow-y-auto lg:ml-72">
        {/* Header */}
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={fetchDashboardData}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }} />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {statCards.map((stat, index) => (
              <div
                key={index}
                className={`p-5 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
                style={{
                  boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {stat.label}
                    </p>
                    <p className={`text-2xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {stat.value}
                    </p>
                    <p className={`text-xs mt-1 ${stat.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                      {stat.change}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl" style={{ backgroundColor: stat.bg }}>
                    <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts & Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart */}
            <div className={`lg:col-span-2 p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  Borrow Activity (Last 7 Days)
                </h3>
                <span className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                  {borrowActivity.reduce((sum, d) => sum + d.count, 0)} total
                </span>
              </div>
              <div className="h-64 flex items-end justify-between gap-2">
                {borrowActivity.length > 0 ? (
                  borrowActivity.map((item, index) => {
                    const maxCount = Math.max(...borrowActivity.map(d => d.count), 1);
                    const height = (item.count / maxCount) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className="w-full rounded-lg transition-all duration-500 hover:scale-105"
                          style={{
                            height: `${Math.max(height, 5)}%`,
                            background: `linear-gradient(180deg, ${colors.primary}, ${colors.primaryLight})`,
                            opacity: 0.8,
                            minHeight: '10px'
                          }}
                        />
                        <span className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                          {item.day}
                        </span>
                        <span className="text-[10px] font-medium" style={{ color: colors.primary }}>
                          {item.count}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="w-full text-center text-sm" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    No borrow data available
                  </div>
                )}
              </div>
            </div>

            {/* Recent Activities */}
            <div className={`p-6 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  Recent Activity
                </h3>
                <Link to="/borrows" className="text-xs font-medium" style={{ color: colors.primary }}>
                  View All
                </Link>
              </div>
              <div className="space-y-3 max-h-[320px] overflow-y-auto">
                {stats.recentActivities.length > 0 ? (
                  stats.recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ 
                        backgroundColor: activity.status === 'success' ? '#48BB78' : 
                                       activity.status === 'warning' ? '#F6AD55' : '#4299E1'
                      }} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {activity.action}
                        </p>
                        <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                          {activity.user} • {activity.book}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: isDarkMode ? '#718096' : '#a0aec0' }}>
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-sm" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    No recent activity
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: BookOpen, label: 'Add Book', path: '/books/new', color: colors.primary },
              { icon: User, label: 'Add Member', path: '/members/new', color: '#4299E1' },
              { icon: BookMarked, label: 'Borrow Book', path: '/borrows/new', color: '#48BB78' },
              { icon: FileText, label: 'Reports', path: '/borrows', color: '#F6AD55' }
            ].map((action, index) => (
              <Link
                key={index}
                to={action.path}
                className={`p-4 rounded-2xl text-center transition-all duration-200 hover:scale-105 hover:shadow-xl ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}
              >
                <div 
                  className="w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center"
                  style={{ backgroundColor: action.color + '20' }}
                >
                  <action.icon className="w-5 h-5" style={{ color: action.color }} />
                </div>
                <p className={`text-xs font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'}`}>
                  {action.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;