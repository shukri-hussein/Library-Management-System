import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  Search,
  Grid,
  List,
  Eye,
  BookMarked,
  Clock,
  AlertCircle,
  User,
  ArrowRight,
  Loader,
  LogIn,
  Filter,
  ChevronDown,
  Star,
  TrendingUp,
  Calendar,
  PlusCircle
} from 'lucide-react';

const Books = ({ showError, showSuccess }) => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentBorrows, setCurrentBorrows] = useState(0);
  const [maxBorrowLimit, setMaxBorrowLimit] = useState(5);

  const navigate = useNavigate();
  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchBooks();
    if (user) {
      fetchMemberInfo();
    }
  }, [search, category, currentPage, user]);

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
      if (!token) return;

      const response = await axios.get('http://localhost:5000/api/members', {
        headers: { Authorization: `Bearer ${token}` },
        params: { email: user?.email }
      });

      if (response.data.success && response.data.data.length > 0) {
        const member = response.data.data[0];
        setCurrentBorrows(member.currentBorrowed || 0);
        setMaxBorrowLimit(member.maxBorrowLimit || 5);
      }
    } catch (error) {
      console.error('Error fetching member info:', error);
    }
  };

  const fetchBooks = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.get('http://localhost:5000/api/books', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        params: {
          search: search,
          category: category,
          page: currentPage,
          limit: 12
        }
      });

      if (response.data.success) {
        setBooks(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
        
        if (response.data.data.length === 0) {
          setError('No books found. Try adjusting your search.');
        }
      }
    } catch (error) {
      console.error('Error fetching books:', error);
      
      if (error.response?.status === 401) {
        try {
          const response = await axios.get('http://localhost:5000/api/books', {
            params: {
              search: search,
              category: category,
              page: currentPage,
              limit: 12
            }
          });
          if (response.data.success) {
            setBooks(response.data.data);
            setTotalPages(response.data.pagination?.pages || 1);
          }
        } catch (err) {
          setError('Failed to load books. Please try again later.');
        }
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server. Please make sure backend is running.');
      } else {
        setError(error.response?.data?.message || 'Failed to load books. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (availableCopies) => {
    if (availableCopies > 3) return 'text-green-500';
    if (availableCopies > 0) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStatusText = (availableCopies) => {
    if (availableCopies > 3) return 'Available';
    if (availableCopies > 0) return 'Low Stock';
    return 'Out of Stock';
  };

  const hasReachedBorrowLimit = currentBorrows >= maxBorrowLimit;

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20 flex items-center justify-center`}>
        <div className="text-center">
          <Loader className="w-16 h-16 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Loading books...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ===== HERO HEADER ===== */}
        <div 
          className="relative rounded-3xl overflow-hidden mb-8 p-8 md:p-10"
          style={{
            background: colors.primaryGradient
          }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/3"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/4"></div>
          </div>
          
          <div className="relative flex flex-col md:flex-row items-center justify-between text-white">
            <div>
              <div className="inline-block mb-3 px-4 py-1 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
                <span className="text-sm font-medium">📚 Our Collection</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold">
                Discover Your Next<br />
                <span className="text-orange-200">Favorite Book</span>
              </h1>
              <p className="text-white/90 text-sm md:text-base mt-2 max-w-xl">
                Browse through our extensive collection of books and find your next great read.
              </p>
            </div>
            
          
          </div>
        </div>

        {/* ===== BORROW LIMIT WARNING ===== */}
        {user && hasReachedBorrowLimit && (
          <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500 flex items-center gap-3 text-red-500 text-sm animate-pulse">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>You have reached the maximum borrow limit ({maxBorrowLimit} books). Please return some books before borrowing more.</span>
          </div>
        )}

        {/* ===== FILTERS ===== */}
        <div className={`rounded-2xl p-4 mb-6 shadow-lg transition-all duration-300 ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors duration-200 group-focus-within:text-orange-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, author or ISBN..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${
                  isDarkMode 
                    ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' 
                    : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'
                }`}
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${
                isDarkMode 
                  ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' 
                  : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'
              }`}
            >
              <option value="">All Categories</option>
              <option value="Fiction">📖 Fiction</option>
              <option value="Non-Fiction">📚 Non-Fiction</option>
              <option value="Science">🔬 Science</option>
              <option value="Technology">💻 Technology</option>
              <option value="History">🏛️ History</option>
              <option value="Biography">👤 Biography</option>
              <option value="Children">🧒 Children</option>
              <option value="Academic">🎓 Academic</option>
              <option value="Reference">📖 Reference</option>
              <option value="Other">📎 Other</option>
            </select>

            <div className="flex rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-4 py-2.5 transition-all duration-200 ${
                  viewMode === 'grid'
                    ? 'bg-orange-500 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-400 hover:text-white hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-600 hover:text-gray-800 hover:bg-gray-300'
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2.5 transition-all duration-200 ${
                  viewMode === 'list'
                    ? 'bg-orange-500 text-white'
                    : isDarkMode
                      ? 'bg-gray-700 text-gray-400 hover:text-white hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-600 hover:text-gray-800 hover:bg-gray-300'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ===== ERROR ===== */}
        {error && (
          <div className="bg-red-500/10 border border-red-500 rounded-xl p-4 mb-6 text-red-500 text-sm flex items-start gap-2 animate-slideDown">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ===== BOOKS GRID ===== */}
        {books.length === 0 && !error ? (
          <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <BookOpen className="w-20 h-20 mx-auto mb-4 text-gray-400" />
            <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              No books found
            </h3>
            <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Try adjusting your search or add new books
            </p>
            {(user?.role === 'admin' || user?.role === 'librarian') && (
              <Link
                to="/books/new"
                className="inline-block mt-4 px-6 py-2.5 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105"
                style={{
                  background: colors.primaryGradient
                }}
              >
                <PlusCircle className="w-4 h-4 inline mr-2" />
                Add Book
              </Link>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {books.map((book) => (
              <div
                key={book._id}
                className={`rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl cursor-pointer group ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}
                onClick={() => navigate(`/books/${book._id}`)}
                style={{
                  boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
                }}
              >
                <div className="h-52 bg-cover bg-center relative transition-transform duration-500 group-hover:scale-105" style={{
                  backgroundImage: book.coverImage 
                    ? `url(${book.coverImage})` 
                    : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                }}>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute top-3 right-3 flex gap-1">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-medium ${
                      book.availableCopies > 0 
                        ? 'bg-green-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      {book.availableCopies > 0 ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3">
                    <span className="text-white text-xs bg-black/50 px-3 py-1 rounded-full">
                      {book.category}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className={`font-bold truncate text-base ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {book.title}
                  </h3>
                  <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {book.author}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-xs">
                    <span className={getStatusColor(book.availableCopies)}>
                      ● {getStatusText(book.availableCopies)}
                    </span>
                    <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {book.availableCopies}/{book.totalCopies}
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/books/${book._id}`);
                    }}
                    className="w-full mt-3 py-2.5 rounded-xl text-white text-sm font-medium transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2 group-hover:shadow-lg"
                    style={{
                      background: colors.primaryGradient
                    }}
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {books.map((book) => (
                <div
                  key={book._id}
                  className={`flex items-center gap-4 p-4 transition-all duration-200 hover:scale-[1.01] cursor-pointer ${
                    isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => navigate(`/books/${book._id}`)}
                >
                  <div 
                    className="w-14 h-20 rounded-lg flex-shrink-0 flex items-center justify-center text-white font-bold text-sm bg-cover bg-center"
                    style={{
                      background: book.coverImage 
                        ? `url(${book.coverImage}) center/cover` 
                        : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                    }}
                  >
                    {!book.coverImage && book.title?.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {book.title}
                    </p>
                    <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {book.author} • {book.category}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs">
                      <span className={getStatusColor(book.availableCopies)}>
                        ● {getStatusText(book.availableCopies)}
                      </span>
                      <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {book.availableCopies}/{book.totalCopies}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/books/${book._id}`);
                    }}
                    className="px-5 py-2.5 rounded-xl text-white text-sm font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2"
                    style={{
                      background: colors.primaryGradient
                    }}
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== PAGINATION ===== */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
                currentPage === 1
                  ? 'opacity-50 cursor-not-allowed'
                  : isDarkMode
                    ? 'bg-gray-700 text-white hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Previous
            </button>
            <span className={`px-4 py-2 rounded-xl text-sm font-medium ${isDarkMode ? 'bg-orange-500 text-white' : 'bg-orange-500 text-white'}`}>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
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

      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slideDown {
          animation: slideDown 0.3s ease-out forwards;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Books;