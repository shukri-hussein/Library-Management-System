import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookMarked,
  Search,
  Filter,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Calendar,
  User,
  BookOpen,
  ArrowRight,
  Loader,
  Eye,
  ChevronDown,
  Download,
  RefreshCw,
  DollarSign,
  PlusCircle,
  Shield
} from 'lucide-react';

const Borrows = ({ showSuccess, showError }) => {
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [memberInfo, setMemberInfo] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    overdue: 0,
    returned: 0,
    totalFines: 0
  });

  const navigate = useNavigate();
  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  // Check if user is admin or librarian
  const isAdminOrLibrarian = user?.role === 'admin' || user?.role === 'librarian';
  const isStaff = user?.role === 'staff';

  useEffect(() => {
    if (user) {
      fetchMemberInfo();
    }
  }, [user]);

  useEffect(() => {
    fetchBorrows();
    fetchStats();
  }, [search, status, currentPage, user]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchMemberInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !user) return;
      
      const response = await axios.get('http://localhost:5000/api/members', {
        headers: { Authorization: `Bearer ${token}` },
        params: { email: user.email }
      });

      if (response.data.success && response.data.data.length > 0) {
        setMemberInfo(response.data.data[0]);
      }
    } catch (error) {
      console.error('Error fetching member info:', error);
    }
  };

  const fetchBorrows = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to view borrows');
        setLoading(false);
        return;
      }

      let response;

      // If user is admin or librarian, get all borrows
      if (isAdminOrLibrarian) {
        response = await axios.get('http://localhost:5000/api/borrows', {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            search: search,
            status: status,
            page: currentPage,
            limit: 10
          }
        });
      } else {
        // If user is staff or member, get only their borrows
        const memberId = memberInfo?._id;
        if (!memberId) {
          setBorrows([]);
          setTotalPages(1);
          setLoading(false);
          return;
        }

        // Get all borrows and filter by member
        response = await axios.get('http://localhost:5000/api/borrows', {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Filter borrows for this member
        if (response.data.success) {
          const allBorrows = response.data.data;
          const memberBorrows = allBorrows.filter(b => b.member?._id === memberId || b.member === memberId);
          
          // Apply search and status filters
          let filtered = memberBorrows;
          if (search) {
            filtered = filtered.filter(b => 
              b.book?.title?.toLowerCase().includes(search.toLowerCase()) ||
              b.book?.author?.toLowerCase().includes(search.toLowerCase())
            );
          }
          if (status) {
            filtered = filtered.filter(b => b.status === status);
          }

          // Pagination for member borrows
          const start = (currentPage - 1) * 10;
          const end = start + 10;
          setBorrows(filtered.slice(start, end));
          setTotalPages(Math.ceil(filtered.length / 10));
          setLoading(false);
          return;
        }
      }

      if (response?.data?.success) {
        setBorrows(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (error) {
      console.error('Error fetching borrows:', error);
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server.');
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

      let allBorrows = [];

      if (isAdminOrLibrarian) {
        const response = await axios.get('http://localhost:5000/api/borrows', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          allBorrows = response.data.data;
        }
      } else {
        const memberId = memberInfo?._id;
        if (!memberId) return;

        const response = await axios.get('http://localhost:5000/api/borrows', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          allBorrows = response.data.data.filter(b => b.member?._id === memberId || b.member === memberId);
        }
      }

      const active = allBorrows.filter(b => b.status === 'Borrowed' || b.status === 'Overdue');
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
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusBadge = (status, fine) => {
    if (status === 'Returned') {
      return {
        label: 'Returned',
        color: 'bg-green-500/20 text-green-500',
        icon: CheckCircle
      };
    } else if (status === 'Overdue' || (status === 'Borrowed' && fine > 0)) {
      return {
        label: 'Overdue',
        color: 'bg-red-500/20 text-red-500',
        icon: AlertCircle
      };
    } else {
      return {
        label: 'Active',
        color: 'bg-blue-500/20 text-blue-500',
        icon: Clock
      };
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

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
              <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading borrows...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ===== HEADER ===== */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              📚 My Borrows
            </h1>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {isAdminOrLibrarian ? 'Manage all book borrows' : 'Track your borrowed books'}
            </p>
          </div>
          
          <div className="flex items-center gap-3 mt-4 md:mt-0">
            {/* Show role badge */}
            {isAdminOrLibrarian && (
              <span className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                isDarkMode ? 'bg-orange-500/20 text-orange-400' : 'bg-orange-500/20 text-orange-600'
              }`}>
                <Shield className="w-3 h-3" />
                {user?.role === 'admin' ? 'Admin' : 'Librarian'}
              </span>
            )}
            {isStaff && (
              <span className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-500/20 text-blue-600'
              }`}>
                <User className="w-3 h-3" />
                Staff
              </span>
            )}

            <button
              onClick={fetchBorrows}
              className="p-2 rounded-lg transition-all duration-200 hover:scale-105"
              style={{
                backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : colors.primaryLight + '10',
                color: isDarkMode ? colors.white : colors.primaryDark
              }}
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {isAdminOrLibrarian && (
              <Link
                to="/borrows/new"
                className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2"
                style={{
                  background: colors.primaryGradient
                }}
              >
                <PlusCircle className="w-4 h-4" />
                New Borrow
              </Link>
            )}
          </div>
        </div>

        {/* ===== STATS ===== */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total</p>
            <p className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{stats.total}</p>
          </div>
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active</p>
            <p className={`text-xl font-bold text-blue-500`}>{stats.active}</p>
          </div>
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overdue</p>
            <p className={`text-xl font-bold text-red-500`}>{stats.overdue}</p>
          </div>
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Returned</p>
            <p className={`text-xl font-bold text-green-500`}>{stats.returned}</p>
          </div>
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Fines</p>
            <p className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>${stats.totalFines.toFixed(2)}</p>
          </div>
        </div>

        {/* ===== FILTERS ===== */}
        <div className={`rounded-xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by book title or author..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg outline-none text-sm ${
                  isDarkMode 
                    ? 'bg-gray-700 text-white placeholder-gray-400' 
                    : 'bg-gray-100 text-gray-800 placeholder-gray-500'
                }`}
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`px-4 py-2 rounded-lg outline-none text-sm ${
                isDarkMode 
                  ? 'bg-gray-700 text-white' 
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <option value="">All Status</option>
              <option value="Borrowed">Active</option>
              <option value="Overdue">Overdue</option>
              <option value="Returned">Returned</option>
            </select>
          </div>
        </div>

        {/* ===== ERROR ===== */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ===== BORROWS LIST ===== */}
        {borrows.length === 0 && !error ? (
          <div className={`rounded-xl p-12 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <BookMarked className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              No borrows found
            </h3>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {search || status ? 'Try adjusting your search filters' : 'No books have been borrowed yet'}
            </p>
            {isAdminOrLibrarian && (
              <Link
                to="/borrows/new"
                className="inline-block mt-4 px-4 py-2 rounded-lg text-white transition-all duration-300 hover:scale-105"
                style={{
                  background: colors.primaryGradient
                }}
              >
                <PlusCircle className="w-4 h-4 inline mr-1" />
                New Borrow
              </Link>
            )}
          </div>
        ) : (
          <div className={`rounded-xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                  <tr>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Book
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Member
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Borrow Date
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Due Date
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Status
                    </th>
                    <th className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Fine
                    </th>
                    <th className={`px-4 py-3 text-right text-xs font-medium uppercase tracking-wider ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                  {borrows.map((borrow) => {
                    const statusBadge = getStatusBadge(borrow.status, borrow.fine);
                    const StatusIcon = statusBadge.icon;
                    
                    return (
                      <tr key={borrow._id} className={`transition-colors duration-200 ${
                        isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                      }`}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-8 h-10 rounded flex-shrink-0 flex items-center justify-center text-white font-bold text-[8px]"
                              style={{
                                background: borrow.book?.coverImage 
                                  ? `url(${borrow.book.coverImage}) center/cover` 
                                  : colors.primaryGradient
                              }}
                            >
                              {!borrow.book?.coverImage && borrow.book?.title?.charAt(0)}
                            </div>
                            <div>
                              <p className={`text-sm font-medium truncate max-w-[120px] ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                                {borrow.book?.title || 'Unknown Book'}
                              </p>
                              <p className={`text-xs truncate max-w-[120px] ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                {borrow.book?.author || 'Unknown Author'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                              {borrow.member?.firstName} {borrow.member?.lastName}
                            </p>
                            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              ID: {borrow.member?.memberId || 'N/A'}
                            </p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            {formatDate(borrow.borrowDate)}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            {formatDate(borrow.dueDate)}
                          </p>
                          {borrow.returnDate && (
                            <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                              Returned: {formatDate(borrow.returnDate)}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusBadge.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {statusBadge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {borrow.fine > 0 ? (
                            <span className="text-red-500 font-medium">
                              ${borrow.fine.toFixed(2)}
                            </span>
                          ) : (
                            <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}>
                              $0.00
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => navigate(`/borrows/${borrow._id}`)}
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

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                currentPage === 1
                  ? 'opacity-50 cursor-not-allowed'
                  : isDarkMode
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Previous
            </button>
            <span className={`px-3 py-1 rounded-lg text-sm ${isDarkMode ? 'bg-orange-500 text-white' : 'bg-orange-500 text-white'}`}>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                currentPage === totalPages
                  ? 'opacity-50 cursor-not-allowed'
                  : isDarkMode
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Borrows;