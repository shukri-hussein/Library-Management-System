import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Users,
  Search,
  Eye,
  Loader,
  RefreshCw,
  ArrowLeft,
  User,
  Mail,
  Phone,
  Award,
  BarChart3,
  BookOpen,
  BookMarked,
  FileText,
  Menu,
  LogOut,
  X,
  CheckCircle,
  Clock,
  Calendar,
  TrendingUp,
  Star,
  Filter,
  ChevronDown,
  UserCheck,
  MapPin,
  Calendar as CalendarIcon,
  Book,
  DollarSign
} from 'lucide-react';

const AdminMemberActive = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [memberType, setMemberType] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    byType: {}
  });

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberBorrows, setMemberBorrows] = useState([]);
  const [loadingBorrows, setLoadingBorrows] = useState(false);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchActiveMembers();
    fetchStats();
  }, [search, memberType]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchActiveMembers = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/members', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search,
          memberType: memberType,
          isActive: true,
          limit: 100
        }
      });

      if (response.data.success) {
        setMembers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching active members:', error);
      setError('Failed to load active members.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('http://localhost:5000/api/members/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchMemberBorrows = async (memberId) => {
    setLoadingBorrows(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/members/${memberId}/borrow-history`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setMemberBorrows(response.data.data.borrowHistory || []);
      }
    } catch (error) {
      console.error('Error fetching member borrows:', error);
    } finally {
      setLoadingBorrows(false);
    }
  };

  const openViewModal = (member) => {
    setSelectedMember(member);
    setShowModal(true);
    fetchMemberBorrows(member._id);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedMember(null);
    setMemberBorrows([]);
    document.body.style.overflow = 'auto';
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

  const getMemberTypeBadge = (type) => {
    const colors = {
      'Student': 'bg-blue-500/20 text-blue-500',
      'Staff': 'bg-purple-500/20 text-purple-500',
      'Faculty': 'bg-green-500/20 text-green-500',
      'Regular': 'bg-gray-500/20 text-gray-500'
    };
    return colors[type] || 'bg-gray-500/20 text-gray-500';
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
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading active members...</p>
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
              <button key={index} onClick={() => navigate(item.path)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${item.path === '/dashboard/members' ? 'bg-orange-500/10 text-orange-500' : isDarkMode ? 'text-gray-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`}>
                <item.icon className="w-4 h-4" style={{ color: item.path === '/dashboard/members' ? colors.primary : undefined }} /><span className="text-sm font-medium">{item.label}</span>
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
              <button onClick={() => navigate('/dashboard/members')} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}><ArrowLeft className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              <div><h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>✅ Active Members</h1><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{members.length} active members</p></div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchActiveMembers} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}><RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Members</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{stats.total || 0}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active Members</p>
              <p className={`text-2xl font-bold text-green-500`}>{stats.active || 0}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Students</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{stats.byType?.Student || 0}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Staff</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{stats.byType?.Staff || 0}</p>
            </div>
          </div>

          {/* Search */}
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search active members..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'}`} />
              </div>
              <select value={memberType} onChange={(e) => setMemberType(e.target.value)} className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'}`}>
                <option value="">All Types</option>
                <option value="Student">Student</option>
                <option value="Staff">Staff</option>
                <option value="Faculty">Faculty</option>
                <option value="Regular">Regular</option>
              </select>
            </div>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2"><AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}

          {/* Members List */}
          {members.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <UserCheck className="w-20 h-20 mx-auto mb-4 text-gray-400" />
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No active members</h3>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>All members are currently inactive</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {members.map((member) => (
                <div key={member._id} className={`rounded-2xl p-4 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`} style={{ boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)', borderLeft: `4px solid ${colors.primary}` }}>
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0" style={{ background: colors.primaryGradient }}>{member.firstName?.charAt(0)}{member.lastName?.charAt(0)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><h3 className={`font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{member.firstName} {member.lastName}</h3><span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-500">Active</span></div>
                      <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}><Mail className="w-3 h-3 inline mr-1" />{member.email}</p>
                      <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}><Phone className="w-3 h-3 inline mr-1" />{member.phone}</p>
                      <div className="flex items-center gap-2 mt-1"><span className={`text-xs px-2 py-0.5 rounded-full ${getMemberTypeBadge(member.memberType)}`}>{member.memberType}</span><span className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>ID: {member.memberId}</span></div>
                    </div>
                    {/* View Button - Opens Modal */}
                    <button 
                      onClick={() => openViewModal(member)} 
                      className="p-2 rounded-lg transition-colors hover:bg-orange-500/10 flex-shrink-0" 
                      style={{ color: colors.primary }}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== VIEW MEMBER MODAL ===== */}
      {showModal && selectedMember && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={closeModal}>
          <div 
            className={`relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              borderTop: `4px solid ${colors.primary}`
            }}
          >
            {/* Close Button */}
            <button
              onClick={closeModal}
              className={`absolute top-4 right-4 p-2 rounded-lg transition-colors z-10 ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Content */}
            <div className="p-6 md:p-8 overflow-y-auto max-h-[calc(90vh-2rem)]">
              
              {/* Header */}
              <div className="flex items-center gap-4 mb-6">
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-2xl flex-shrink-0"
                  style={{ background: colors.primaryGradient }}
                >
                  {selectedMember.firstName?.charAt(0)}{selectedMember.lastName?.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {selectedMember.firstName} {selectedMember.lastName}
                    </h2>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-500">Active</span>
                  </div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Member ID: {selectedMember.memberId}
                  </p>
                </div>
              </div>

              {/* Member Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMember.email}</p>
                </div>
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Phone</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMember.phone}</p>
                </div>
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Member Type</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getMemberTypeBadge(selectedMember.memberType)}`}>
                    {selectedMember.memberType}
                  </span>
                </div>
                <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Joined</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{formatDate(selectedMember.membershipDate)}</p>
                </div>
                {selectedMember.address && (selectedMember.address.street || selectedMember.address.city) && (
                  <div className="md:col-span-2 p-3 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}">
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Address</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {selectedMember.address.street && `${selectedMember.address.street}, `}
                      {selectedMember.address.city && `${selectedMember.address.city}, `}
                      {selectedMember.address.state && `${selectedMember.address.state} `}
                      {selectedMember.address.zipCode && `${selectedMember.address.zipCode}`}
                    </p>
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className={`p-3 rounded-xl text-center ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMember.totalBorrowed || 0}</p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Borrowed</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-lg font-bold text-blue-500`}>{selectedMember.currentBorrowed || 0}</p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Current Borrowed</p>
                </div>
                <div className={`p-3 rounded-xl text-center ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-lg font-bold ${selectedMember.fines > 0 ? 'text-red-500' : isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    ${selectedMember.fines || 0}
                  </p>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Fines</p>
                </div>
              </div>

              {/* Borrow History */}
              <div>
                <h4 className={`font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  📖 Borrow History
                </h4>
                {loadingBorrows ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader className="w-6 h-6 animate-spin" style={{ color: colors.primary }} />
                  </div>
                ) : memberBorrows.length === 0 ? (
                  <div className={`p-4 text-center rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>No borrow history</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {memberBorrows.slice(0, 5).map((borrow) => (
                      <div key={borrow._id} className={`p-3 rounded-xl flex items-center justify-between ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium text-sm truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                            {borrow.book?.title || 'Unknown Book'}
                          </p>
                          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {borrow.book?.author} • {formatDate(borrow.borrowDate)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            borrow.status === 'Returned' ? 'bg-green-500/20 text-green-500' :
                            borrow.status === 'Overdue' ? 'bg-red-500/20 text-red-500' :
                            'bg-blue-500/20 text-blue-500'
                          }`}>
                            {borrow.status}
                          </span>
                          {borrow.fine > 0 && (
                            <span className="text-xs text-red-500 font-medium">${borrow.fine.toFixed(2)}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                <button
                  onClick={closeModal}
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-200 hover:scale-105 ${
                    isDarkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Close
                </button>
                <Link
                  to={`/dashboard/members/edit/${selectedMember._id}`}
                  className="px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2"
                  style={{ background: colors.primaryGradient }}
                >
                  <User className="w-4 h-4" />
                  Edit Member
                </Link>
                <Link
                  to={`/members/${selectedMember._id}`}
                  className={`px-4 py-2.5 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2 ${
                    isDarkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Book className="w-4 h-4" />
                  View All Borrows
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AdminMemberActive;