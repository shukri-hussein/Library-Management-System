import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Mail,
  Search,
  Eye,
  Loader,
  RefreshCw,
  ArrowLeft,
  User,
  Phone,
  MapPin,
  BarChart3,
  Users,
  BookOpen,
  FileText,
  Menu,
  LogOut,
  X,
  CheckCircle,
  AlertCircle,
  Clock,
  Trash2,
  Edit,
  Reply,
  MessageSquare,
  Star,
  Filter,
  ChevronDown,
  Calendar,
  Send,
  Clock as ClockIcon
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const AdminContact = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    read: 0,
    replied: 0,
    unread: 0
  });

  // ===== MODAL STATES =====
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchMessages();
    fetchStats();
  }, [search, status]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ===== OPEN VIEW MODAL =====
  const openViewModal = (message) => {
    setSelectedMessage(message);
    setIsViewModalOpen(true);
    document.body.style.overflow = 'hidden';
    // Mark as read
    if (!message.isRead) {
      markAsRead(message._id);
    }
  };

  // ===== CLOSE VIEW MODAL =====
  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedMessage(null);
    document.body.style.overflow = 'auto';
  };

  // ===== OPEN REPLY MODAL =====
  const openReplyModal = (message) => {
    setSelectedMessage(message);
    setIsReplyModalOpen(true);
    setIsViewModalOpen(false);
    document.body.style.overflow = 'hidden';
  };

  // ===== CLOSE REPLY MODAL =====
  const closeReplyModal = () => {
    setIsReplyModalOpen(false);
    setSelectedMessage(null);
    setReplyMessage('');
    document.body.style.overflow = 'auto';
  };

  // ===== FETCH MESSAGES =====
  const fetchMessages = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/contact/all', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search,
          status: status
        }
      });

      if (response.data.success) {
        setMessages(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load messages. Please try again.');
        toast.error('Failed to load messages');
      }
    } finally {
      setLoading(false);
    }
  };

  // ===== FETCH STATS =====
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('http://localhost:5000/api/contact/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // ===== MARK AS READ =====
  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.get(`http://localhost:5000/api/contact/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update local state
      setMessages(messages.map(m => 
        m._id === id ? { ...m, isRead: true, readAt: new Date().toISOString() } : m
      ));
      fetchStats();
      toast.success('Message marked as read');
    } catch (error) {
      console.error('Error marking as read:', error);
      toast.error('Failed to mark as read');
    }
  };

  // ===== REPLY TO MESSAGE =====
  const handleReply = async () => {
    if (!replyMessage.trim()) {
      setError('Please enter a reply message');
      toast.error('Please enter a reply message');
      return;
    }

    setSendingReply(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `http://localhost:5000/api/contact/${selectedMessage._id}/reply`,
        { replyMessage: replyMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        // Update local state
        setMessages(messages.map(m => 
          m._id === selectedMessage._id ? { ...m, isReplied: true, replyMessage: replyMessage, repliedAt: new Date().toISOString() } : m
        ));
        fetchStats();
        toast.success('Reply sent successfully!');
        closeReplyModal();
      }
    } catch (error) {
      console.error('Error sending reply:', error);
      toast.error('Failed to send reply. Please try again.');
    } finally {
      setSendingReply(false);
    }
  };

  // ===== DELETE MESSAGE =====
  const deleteMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/contact/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(messages.filter(m => m._id !== id));
      fetchStats();
      toast.success('Message deleted successfully');
    } catch (error) {
      console.error('Error deleting message:', error);
      toast.error('Failed to delete message');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
    toast.success('Logged out successfully');
  };

  const navItems = [
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Books', path: '/dashboard/books' },
    { icon: Users, label: 'Members', path: '/dashboard/members' },
    { icon: Mail, label: 'Contact', path: '/dashboard/contact' },
    { icon: FileText, label: 'Settings', path: '/dashboard/settings' }
  ];

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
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
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading messages...</p>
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
          },
          success: {
            iconTheme: {
              primary: '#10B981',
              secondary: '#ffffff'
            }
          },
          error: {
            iconTheme: {
              primary: '#EF4444',
              secondary: '#ffffff'
            }
          }
        }}
      />
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}><BookOpen className="w-5 h-5 text-white" /></div><div><h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>Maktabad</h1><p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Admin Panel</p></div></div>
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
              <button key={index} onClick={() => navigate(item.path)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${item.path === '/dashboard/contact' ? 'bg-orange-500/10 text-orange-500' : isDarkMode ? 'text-gray-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`}>
                <item.icon className="w-4 h-4" style={{ color: item.path === '/dashboard/contact' ? colors.primary : undefined }} /><span className="text-sm font-medium">{item.label}</span>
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
              <div><h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>📧 Contact Messages</h1><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{messages.length} messages • {stats.unread} unread</p></div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchMessages} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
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
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Pending</p>
              <p className={`text-2xl font-bold text-yellow-500`}>{stats.pending}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Unread</p>
              <p className={`text-2xl font-bold text-red-500`}>{stats.unread}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Read</p>
              <p className={`text-2xl font-bold text-blue-500`}>{stats.read}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Replied</p>
              <p className={`text-2xl font-bold text-green-500`}>{stats.replied}</p>
            </div>
          </div>

          {/* Filters */}
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, subject..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'}`} />
              </div>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'}`}>
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
              </select>
            </div>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2"><AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}

          {messages.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <Mail className="w-20 h-20 mx-auto mb-4 text-gray-400" />
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No messages found</h3>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>No contact messages yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((message) => (
                <div key={message._id} className={`rounded-2xl p-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`} style={{ boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)', borderLeft: `4px solid ${!message.isRead ? '#FC8181' : message.isReplied ? '#48BB78' : '#4299E1'}` }}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-bold text-lg" style={{ background: colors.primaryGradient }}>
                      {message.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{message.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${!message.isRead ? 'bg-red-500/20 text-red-500' : message.isReplied ? 'bg-green-500/20 text-green-500' : 'bg-blue-500/20 text-blue-500'}`}>
                          {!message.isRead ? '🟢 Unread' : message.isReplied ? '✅ Replied' : '📖 Read'}
                        </span>
                      </div>
                      <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        <Mail className="w-3 h-3 inline mr-1" />
                        {message.email} • {message.subject || 'No subject'}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs">
                        <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                          <ClockIcon className="w-3 h-3 inline mr-1" />
                          {formatDate(message.createdAt)}
                        </span>
                        {message.isReplied && (
                          <span className="text-green-500">💬 Replied</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openViewModal(message)} className="p-2 rounded-lg transition-colors hover:bg-orange-500/10" style={{ color: colors.primary }}>
                        <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteMessage(message._id)} className="p-2 rounded-lg transition-colors hover:bg-red-500/10 text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== VIEW MODAL ===== */}
      {isViewModalOpen && selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} animate-slideUp`}>
            
            <div className={`sticky top-0 z-10 px-6 py-4 border-b flex items-center justify-between ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}>
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    Message Details
                  </h2>
                  <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    From: {selectedMessage.name}
                  </p>
                </div>
              </div>
              <button onClick={closeViewModal} className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Sender Info */}
              <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Name</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMessage.name}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Email</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMessage.email}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Subject</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedMessage.subject || 'No subject'}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Status</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${!selectedMessage.isRead ? 'bg-red-500/20 text-red-500' : selectedMessage.isReplied ? 'bg-green-500/20 text-green-500' : 'bg-blue-500/20 text-blue-500'}`}>
                      {!selectedMessage.isRead ? 'Unread' : selectedMessage.isReplied ? 'Replied' : 'Read'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <h3 className={`text-sm font-semibold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Message</h3>
                <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {selectedMessage.message}
                </p>
                <p className="text-xs mt-2" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                  Sent: {formatDate(selectedMessage.createdAt)}
                </p>
              </div>

              {/* Reply if exists */}
              {selectedMessage.isReplied && selectedMessage.replyMessage && (
                <div className={`p-4 rounded-xl border-l-4 ${isDarkMode ? 'bg-green-900/20 border-green-500' : 'bg-green-50 border-green-500'}`}>
                  <h3 className={`text-sm font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Reply className="w-4 h-4 text-green-500" />
                    Reply
                  </h3>
                  <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    {selectedMessage.replyMessage}
                  </p>
                  <p className="text-xs mt-2" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    Replied: {formatDate(selectedMessage.repliedAt)}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                {!selectedMessage.isReplied && (
                  <button onClick={() => openReplyModal(selectedMessage)} className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2" style={{ background: colors.primaryGradient }}>
                    <Reply className="w-4 h-4" />
                    Reply
                  </button>
                )}
                <button onClick={closeViewModal} className="px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105" style={{ color: isDarkMode ? '#fff' : '#4a5568', backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#f3f4f6' }}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== REPLY MODAL ===== */}
      {isReplyModalOpen && selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className={`relative w-full max-w-2xl rounded-2xl shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} animate-slideUp`}>
            
            <div className={`sticky top-0 z-10 px-6 py-4 border-b flex items-center justify-between ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}>
                  <Reply className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    Reply to {selectedMessage.name}
                  </h2>
                  <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    Subject: {selectedMessage.subject || 'No subject'}
                  </p>
                </div>
              </div>
              <button onClick={closeReplyModal} className="p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Original Message Preview */}
              <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Original Message:</p>
                <p className={`text-sm mt-1 line-clamp-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {selectedMessage.message}
                </p>
              </div>

              {/* Reply Input */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Your Reply *
                </label>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={6}
                  placeholder="Type your reply here..."
                  className={`w-full px-4 py-3 rounded-xl outline-none transition-all duration-200 text-sm ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'}`}
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500 rounded-xl p-3 text-red-500 text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#374151' : '#e5e7eb' }}>
                <button onClick={handleReply} disabled={sendingReply} className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2 disabled:opacity-50" style={{ background: colors.primaryGradient }}>
                  {sendingReply ? <Loader className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sendingReply ? 'Sending...' : 'Send Reply'}
                </button>
                <button onClick={closeReplyModal} className="px-4 py-2 rounded-lg font-medium transition-all duration-300 hover:scale-105" style={{ color: isDarkMode ? '#fff' : '#4a5568', backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#f3f4f6' }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminContact;