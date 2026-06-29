import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookMarked,
  Search,
  Plus,
  Eye,
  AlertCircle,
  Loader,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  Clock,
  DollarSign,
  User,
  BookOpen,
  Calendar,
  BarChart3,
  Users,
  FileText,
  Menu,
  LogOut,
  Filter,
  ChevronDown,
  List,
  TrendingUp,
  Star,
  Info,
  Mail,
  Phone,
  MapPin,
  Calendar as CalendarIcon,
  Clock as ClockIcon,
  CreditCard
} from 'lucide-react';

const AdminBorrows = () => {
  const navigate = useNavigate();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBorrows, setTotalBorrows] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    overdue: 0,
    returned: 0,
    totalFines: 0
  });
  
  // ===== VIEW MODAL STATE =====
  const [selectedBorrow, setSelectedBorrow] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchBorrows();
    fetchStats();
  }, [search, status, currentPage]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ===== OPEN VIEW MODAL =====
  const openViewModal = (borrow) => {
    setSelectedBorrow(borrow);
    setIsViewModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  // ===== CLOSE VIEW MODAL =====
  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedBorrow(null);
    document.body.style.overflow = 'auto';
  };

  const fetchBorrows = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/borrows', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search,
          status: status,
          page: currentPage,
          limit: 10
        }
      });

      if (response.data.success) {
        setBorrows(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
        setTotalBorrows(response.data.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Error fetching borrows:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load borrows. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('http://localhost:5000/api/borrows', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const allBorrows = response.data.data || [];
        const active = allBorrows.filter(b => b.status === 'Borrowed');
        const overdue = allBorrows.filter(b => b.status === 'Overdue');
        const returned = allBorrows.filter(b => b.status === 'Returned');
        const totalFines = allBorrows.reduce((sum, b) => sum + (b.fine || 0), 0);

        setStats({
          total: allBorrows.length,
          active: active.length,
          overdue: overdue.length,
          returned: returned.length,
          totalFines: totalFines
        });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  const navItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Books', path: '/dashboard/books' },
    { icon: Users, label: 'Members', path: '/dashboard/members' },
    { icon: BookMarked, label: 'Borrows', path: '/dashboard/borrows' },
    { icon: FileText, label: 'Settings', path: '/dashboard/settings' }
  ];

  const getStatusBadge = (status, fine) => {
    if (status === 'Returned') {
      return { label: 'Returned', color: 'bg-green-500/20 text-green-500', icon: CheckCircle };
    } else if (status === 'Overdue' || (status === 'Borrowed' && fine > 0)) {
      return { label: 'Overdue', color: 'bg-red-500/20 text-red-500', icon: AlertCircle };
    } else {
      return { label: 'Active', color: 'bg-blue-500/20 text-blue-500', icon: Clock };
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFullDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading borrows...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}><BookOpen className="w-5 h-5 text-white" /></div>
                <div><h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>Maktabad</h1><p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Admin Panel</p></div>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
            </div>
          </div>
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ background: colors.primaryGradient }}>{user?.name?.charAt(0).toUpperCase() || 'A'}</div>
              <div className="flex-1 min-w-0"><p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{user?.name || 'Admin'}</p><p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{user?.email || 'admin@library.com'}</p><span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1" style={{ backgroundColor: colors.primary + '20', color: colors.primary }}>{user?.role?.toUpperCase() || 'ADMIN'}</span></div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navItems.map((item, index) => (
              <button key={index} onClick={() => navigate(item.path)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${item.path === '/dashboard/borrows' ? 'bg-orange-500/10 text-orange-500' : isDarkMode ? 'text-gray-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`}>
                <item.icon className="w-4 h-4" style={{ color: item.path === '/dashboard/borrows' ? colors.primary : undefined }} /><span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className={`p-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10"><LogOut className="w-4 h-4" /> Logout</button>
          </div>
        </div>
      </aside>

      {isSidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><Menu className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>📖 Borrow Management</h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchBorrows} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}><RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              <Link to="/dashboard/borrows/add" className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2" style={{ background: colors.primaryGradient }}><Plus className="w-4 h-4" /> New Borrow</Link>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{stats.total}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active</p>
              <p className={`text-2xl font-bold text-blue-500`}>{stats.active}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overdue</p>
              <p className={`text-2xl font-bold text-red-500`}>{stats.overdue}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Returned</p>
              <p className={`text-2xl font-bold text-green-500`}>{stats.returned}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Fines</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>${stats.totalFines.toFixed(2)}</p>
            </div>
          </div>

          {/* Filters */}
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by book title or member..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'}`} />
              </div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'}`}>
                <option value="">All Status</option>
                <option value="Borrowed">Active</option>
                <option value="Overdue">Overdue</option>
                <option value="Returned">Returned</option>
              </select>
            </div>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2"><AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}

          {/* Borrows Table */}
          {borrows.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <BookMarked className="w-20 h-20 mx-auto mb-4 text-gray-400" />
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No borrows found</h3>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{search || status ? 'Try adjusting your filters' : 'No books have been borrowed yet'}</p>
            </div>
          ) : (
            <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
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
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {borrows.map((borrow) => {
                      const statusBadge = getStatusBadge(borrow.status, borrow.fine);
                      const StatusIcon = statusBadge.icon;
                      return (
                        <tr key={borrow._id} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-10 rounded flex-shrink-0 flex items-center justify-center text-white font-bold text-[8px]" style={{ background: borrow.book?.coverImage ? `url(${borrow.book.coverImage}) center/cover` : colors.primaryGradient }}>{!borrow.book?.coverImage && borrow.book?.title?.charAt(0)}</div>
                              <div><p className={`text-sm font-medium truncate max-w-[150px] ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{borrow.book?.title || 'Unknown'}</p><p className="text-xs truncate max-w-[150px]" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{borrow.book?.author || 'Unknown'}</p></div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{borrow.member?.firstName} {borrow.member?.lastName}</p>
                            <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>ID: {borrow.member?.memberId}</p>
                          </td>
                          <td className="px-4 py-3"><p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{formatDate(borrow.borrowDate)}</p></td>
                          <td className="px-4 py-3"><p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{formatDate(borrow.dueDate)}</p>{borrow.returnDate && <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Returned: {formatDate(borrow.returnDate)}</p>}</td>
                          <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusBadge.color}`}><StatusIcon className="w-3 h-3" />{statusBadge.label}</span></td>
                          <td className="px-4 py-3">{borrow.fine > 0 ? <span className="text-red-500 font-medium">${borrow.fine.toFixed(2)}</span> : <span className="text-xs text-gray-400">$0.00</span>}</td>
                          <td className="px-4 py-3 text-right">
                            <button 
                              onClick={() => openViewModal(borrow)}
                              className="p-1.5 rounded-lg transition-colors hover:bg-orange-500/10"
                              style={{ color: colors.primary }}
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}><ChevronLeft className="w-4 h-4" /></button>
              <span className={`px-4 py-2 rounded-xl text-sm font-medium ${isDarkMode ? 'bg-orange-500 text-white' : 'bg-orange-500 text-white'}`}>{currentPage} / {totalPages}</span>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}><ChevronRight className="w-4 h-4" /></button>
            </div>
          )}
        </div>
      </div>

      {/* ===== VIEW MODAL ===== */}
      {isViewModalOpen && selectedBorrow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} animate-slideUp`}>
            
            {/* Modal Header */}
            <div className={`sticky top-0 z-10 px-6 py-4 border-b flex items-center justify-between ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}>
                  <BookMarked className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    Borrow Details
                  </h2>
                  <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    ID: #{selectedBorrow._id?.slice(-6) || 'N/A'}
                  </p>
                </div>
              </div>
              <button 
                onClick={closeViewModal}
                className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              
              {/* Status Badge */}
              <div className="flex items-center gap-4">
                {(() => {
                  const statusBadge = getStatusBadge(selectedBorrow.status, selectedBorrow.fine);
                  const StatusIcon = statusBadge.icon;
                  return (
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${statusBadge.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      {statusBadge.label}
                    </span>
                  );
                })()}
                {selectedBorrow.fine > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-500/20 text-red-500">
                    <DollarSign className="w-4 h-4" />
                    Fine: ${selectedBorrow.fine.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Two Column Layout */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Book Information */}
                <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <BookOpen className="w-4 h-4" style={{ color: colors.primary }} />
                    Book Information
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-12 rounded flex-shrink-0 flex items-center justify-center text-white font-bold text-[8px]" style={{ background: selectedBorrow.book?.coverImage ? `url(${selectedBorrow.book.coverImage}) center/cover` : colors.primaryGradient }}>
                        {!selectedBorrow.book?.coverImage && selectedBorrow.book?.title?.charAt(0)}
                      </div>
                      <div>
                        <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {selectedBorrow.book?.title || 'Unknown'}
                        </p>
                        <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                          by {selectedBorrow.book?.author || 'Unknown'}
                        </p>
                        <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                          ISBN: {selectedBorrow.book?.isbn || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Information */}
                <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <User className="w-4 h-4" style={{ color: colors.primary }} />
                    Member Information
                  </h3>
                  <div className="space-y-1.5">
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {selectedBorrow.member?.firstName} {selectedBorrow.member?.lastName}
                    </p>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                      ID: {selectedBorrow.member?.memberId || 'N/A'}
                    </p>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                      <Mail className="w-3 h-3 inline mr-1" />
                      {selectedBorrow.member?.email || 'No email'}
                    </p>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                      <Phone className="w-3 h-3 inline mr-1" />
                      {selectedBorrow.member?.phone || 'No phone'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dates Information */}
              <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <CalendarIcon className="w-4 h-4" style={{ color: colors.primary }} />
                  Dates & Timeline
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Borrow Date</p>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {formatFullDate(selectedBorrow.borrowDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Due Date</p>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {formatFullDate(selectedBorrow.dueDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Return Date</p>
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {selectedBorrow.returnDate ? formatFullDate(selectedBorrow.returnDate) : 'Not returned yet'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              {selectedBorrow.notes && (
                <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className={`text-sm font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Info className="w-4 h-4" style={{ color: colors.primary }} />
                    Notes
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {selectedBorrow.notes}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                {selectedBorrow.status !== 'Returned' && (
                  <button 
                    className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2"
                    style={{ background: colors.primaryGradient }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark as Returned
                  </button>
                )}
                <button 
                  onClick={closeViewModal}
                  className="px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105"
                  style={{ 
                    color: isDarkMode ? '#fff' : '#4a5568',
                    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#f3f4f6'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBorrows;