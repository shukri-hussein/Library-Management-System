import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Grid,
  List,
  AlertCircle,
  Loader,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  LayoutDashboard,
  Users,
  BookMarked,
  Settings,
  LogOut,
  Menu,
  Tag,
  TrendingUp,
  Clock,
  Star,
  Filter,
  ChevronDown
} from 'lucide-react';
import Sidebar from '../../components/Sidebar';

const AdminBooks = () => {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [viewMode, setViewMode] = useState('grid');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchBooks();
  }, [search, category, currentPage]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get('http://localhost:5000/api/books', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search,
          category: category,
          page: currentPage,
          limit: 10
        }
      });

      if (response.data.success) {
        setBooks(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
        setTotalBooks(response.data.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Error fetching books:', error);
      if (error.response?.status === 401) {
        navigate('/login');
      } else {
        setError('Failed to load books. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBook) return;
    
    setDeleting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/books/${selectedBook._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setShowDeleteModal(false);
      setSelectedBook(null);
      fetchBooks();
    } catch (error) {
      console.error('Error deleting book:', error);
      setError('Failed to delete book. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const openDeleteModal = (book) => {
    setSelectedBook(book);
    setShowDeleteModal(true);
  };

  const getStatusBadge = (availableCopies) => {
    if (availableCopies > 3) {
      return { label: 'In Stock', color: 'bg-green-500/20 text-green-500' };
    } else if (availableCopies > 0) {
      return { label: 'Low Stock', color: 'bg-yellow-500/20 text-yellow-500' };
    } else {
      return { label: 'Out of Stock', color: 'bg-red-500/20 text-red-500' };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Books', path: '/dashboard/books' },
    { icon: Users, label: 'Members', path: '/dashboard/members' },
    { icon: BookMarked, label: 'Borrows', path: '/dashboard/borrows' },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings' }
  ];

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Sidebar />
      {/* ===== SIDEBAR ===== */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}>
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>
                    Maktabad
                  </h1>
                  <p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                    Admin Panel
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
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
                <p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {user?.name || 'Admin'}
                </p>
                <p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                  {user?.email || 'admin@library.com'}
                </p>
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1" style={{ backgroundColor: colors.primary + '20', color: colors.primary }}>
                  {user?.role?.toUpperCase() || 'ADMIN'}
                </span>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navItems.map((item, index) => (
              <button
                key={index}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  item.path === '/dashboard/books'
                    ? 'bg-orange-500/10 text-orange-500'
                    : isDarkMode
                      ? 'text-gray-300 hover:bg-white/5 hover:text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
                }`}
              >
                <item.icon className="w-4 h-4" style={{ color: item.path === '/dashboard/books' ? colors.primary : undefined }} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className={`p-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 min-w-0">
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <Menu className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>📚 Book Management</h1>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchBooks} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <Link to="/dashboard/books/add" className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2" style={{ background: colors.primaryGradient }}>
                <Plus className="w-4 h-4" /> Add Book
              </Link>
            </div>
          </div>
        </header>

        <div className="p-6">
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, author or ISBN..." className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'}`} />
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'}`}>
                <option value="">All Categories</option>
                <option value="Fiction">Fiction</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Science">Science</option>
                <option value="Technology">Technology</option>
                <option value="History">History</option>
                <option value="Biography">Biography</option>
                <option value="Children">Children</option>
                <option value="Academic">Academic</option>
                <option value="Reference">Reference</option>
                <option value="Other">Other</option>
              </select>
              <div className="flex rounded-xl overflow-hidden">
                <button onClick={() => setViewMode('grid')} className={`px-4 py-2.5 transition-all duration-200 ${viewMode === 'grid' ? 'bg-orange-500 text-white' : isDarkMode ? 'bg-gray-700 text-gray-400 hover:text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-600 hover:text-gray-800 hover:bg-gray-300'}`}><Grid className="w-4 h-4" /></button>
                <button onClick={() => setViewMode('list')} className={`px-4 py-2.5 transition-all duration-200 ${viewMode === 'list' ? 'bg-orange-500 text-white' : isDarkMode ? 'bg-gray-700 text-gray-400 hover:text-white hover:bg-gray-600' : 'bg-gray-200 text-gray-600 hover:text-gray-800 hover:bg-gray-300'}`}><List className="w-4 h-4" /></button>
              </div>
            </div>
          </div>

          {error && <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2"><AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}

          {books.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <BookOpen className="w-20 h-20 mx-auto mb-4 text-gray-400" />
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No books found</h3>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{search || category ? 'Try adjusting your filters' : 'Start by adding your first book'}</p>
              <Link to="/dashboard/books/add" className="inline-block mt-4 px-6 py-2.5 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105" style={{ background: colors.primaryGradient }}><Plus className="w-4 h-4 inline mr-2" /> Add Book</Link>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {books.map((book) => {
                const status = getStatusBadge(book.availableCopies);
                return (
                  <div key={book._id} className={`rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`} style={{ boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)' }}>
                    <div className="h-48 bg-cover bg-center relative" style={{ backgroundImage: book.coverImage ? `url(${book.coverImage})` : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})` }}>
                      <div className="absolute inset-0 bg-black/20"></div>
                      <div className="absolute top-3 right-3"><span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${status.color}`}>{status.label}</span></div>
                      <div className="absolute bottom-3 left-3"><span className="text-white text-xs bg-black/50 px-3 py-1 rounded-full">{book.category}</span></div>
                    </div>
                    <div className="p-4">
                      <h3 className={`font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{book.title}</h3>
                      <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{book.author}</p>
                      <div className="flex items-center justify-between mt-2 text-xs"><span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>{book.availableCopies}/{book.totalCopies} copies</span><span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-500 fill-yellow-500" /><span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>{book.rating || 0}</span></span></div>
                      <div className="flex items-center gap-2 mt-3">
                        <Link to={`/books/${book._id}`} className="flex-1 py-2 rounded-xl text-white text-xs font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-1" style={{ background: colors.primaryGradient }}><Eye className="w-3.5 h-3.5" /> View</Link>
                        <Link to={`/dashboard/books/edit/${book._id}`} className="flex-1 py-2 rounded-xl text-white text-xs font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-1" style={{ backgroundColor: '#4299E1' }}><Edit className="w-3.5 h-3.5" /> Edit</Link>
                        <button onClick={() => openDeleteModal(book)} className="flex-1 py-2 rounded-xl text-white text-xs font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-1" style={{ backgroundColor: '#FC8181' }}><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
                    <tr><th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Book</th><th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Author</th><th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Category</th><th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Copies</th><th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider">Status</th><th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th></tr>
                  </thead>
                  <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {books.map((book) => {
                      const status = getStatusBadge(book.availableCopies);
                      return (
                        <tr key={book._id} className={`transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}`}>
                          <td className="px-4 py-3"><div className="flex items-center gap-3"><div className="w-10 h-14 rounded flex-shrink-0 flex items-center justify-center text-white font-bold text-xs bg-cover bg-center" style={{ background: book.coverImage ? `url(${book.coverImage}) center/cover` : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})` }}>{!book.coverImage && book.title?.charAt(0)}</div><div><p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{book.title}</p><p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>ISBN: {book.isbn}</p></div></div></td>
                          <td className={`px-4 py-3 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{book.author}</td>
                          <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>{book.category}</span></td>
                          <td className="px-4 py-3 text-sm" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{book.availableCopies}/{book.totalCopies}</td>
                          <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full ${status.color}`}>{status.label}</span></td>
                          <td className="px-4 py-3 text-right"><div className="flex items-center justify-end gap-2"><Link to={`/books/${book._id}`} className="p-1.5 rounded-lg transition-colors hover:bg-orange-500/10" style={{ color: colors.primary }}><Eye className="w-4 h-4" /></Link><Link to={`/dashboard/books/edit/${book._id}`} className="p-1.5 rounded-lg transition-colors hover:bg-blue-500/10" style={{ color: '#4299E1' }}><Edit className="w-4 h-4" /></Link><button onClick={() => openDeleteModal(book)} className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10" style={{ color: '#FC8181' }}><Trash2 className="w-4 h-4" /></button></div></td>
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

      {/* Delete Modal */}
      {showDeleteModal && selectedBook && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4"><div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center"><Trash2 className="w-6 h-6 text-red-500" /></div><div><h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Delete Book</h3><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Are you sure you want to delete this book?</p></div></div>
              <div className={`p-4 rounded-xl mb-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}><p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedBook.title}</p><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>by {selectedBook.author}</p></div>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteModal(false)} className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
                <button onClick={handleDelete} disabled={deleting} className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50" style={{ backgroundColor: '#FC8181' }}>
                  {deleting ? <><Loader className="w-4 h-4 animate-spin" /> Deleting...</> : <><Trash2 className="w-4 h-4" /> Delete</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBooks;