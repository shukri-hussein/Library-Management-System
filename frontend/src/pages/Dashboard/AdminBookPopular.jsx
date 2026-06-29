import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  Search,
  TrendingUp,
  Star,
  Eye,
  Loader,
  RefreshCw,
  ArrowLeft,
  BarChart3,
  Users,
  BookMarked,
  FileText,
  X,
  Menu,
  LogOut,
  Award,
  Crown,
  Medal,
  Trophy,
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Filter
} from 'lucide-react';

const AdminBookPopular = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [popularBooks, setPopularBooks] = useState([]);
  const [allBooks, setAllBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, borrowed, rating
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [totalBorrows, setTotalBorrows] = useState(0);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchPopularBooks();
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchPopularBooks = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch all books
      const booksRes = await axios.get('http://localhost:5000/api/books', {
        headers: { Authorization: `Bearer ${token}` },
        params: { limit: 1000 }
      });

      // Fetch all borrows to calculate popularity
      const borrowsRes = await axios.get('http://localhost:5000/api/borrows', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (booksRes.data.success) {
        const books = booksRes.data.data || [];
        const borrows = borrowsRes.data.data || [];
        
        // Calculate borrow count per book
        const borrowCounts = {};
        const ratingCounts = {};
        const ratingSums = {};
        
        borrows.forEach(borrow => {
          const bookId = borrow.book?._id || borrow.book;
          if (bookId) {
            borrowCounts[bookId] = (borrowCounts[bookId] || 0) + 1;
          }
        });

        // Calculate popularity score
        const booksWithStats = books.map(book => {
          const borrowCount = borrowCounts[book._id] || 0;
          const rating = book.rating || 0;
          
          // Calculate popularity score: 70% borrow count + 30% rating
          const popularityScore = (borrowCount * 0.7) + (rating * 0.3);
          
          return {
            ...book,
            borrowCount,
            popularityScore
          };
        });

        // Sort by popularity score (descending)
        const sortedBooks = booksWithStats.sort((a, b) => b.popularityScore - a.popularityScore);
        
        setAllBooks(sortedBooks);
        setPopularBooks(sortedBooks.slice(0, 10)); // Top 10 popular books
        setTotalBorrows(borrows.length);
      }
    } catch (error) {
      console.error('Error fetching popular books:', error);
      setError('Failed to load popular books. Please try again.');
    } finally {
      setLoading(false);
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

  // Filter popular books
  const filteredBooks = popularBooks.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          book.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filter === 'borrowed') {
      return matchesSearch && book.borrowCount > 5;
    } else if (filter === 'rating') {
      return matchesSearch && (book.rating || 0) >= 4;
    }
    return matchesSearch;
  });

  const getRankIcon = (index) => {
    if (index === 0) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-gray-400" />;
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600" />;
    return <Award className="w-5 h-5 text-gray-500" />;
  };

  const getRankColor = (index) => {
    if (index === 0) return 'bg-yellow-500/20 text-yellow-600';
    if (index === 1) return 'bg-gray-400/20 text-gray-600';
    if (index === 2) return 'bg-amber-500/20 text-amber-600';
    return 'bg-gray-300/20 text-gray-500';
  };

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading popular books...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      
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
              <button
                onClick={() => navigate('/dashboard/books')}
                className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${
                  isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'
                }`}
              >
                <ArrowLeft className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <div>
                <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  🏆 Popular Books
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Top 10 most borrowed books • {totalBorrows} total borrows
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchPopularBooks} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* ===== SEARCH & FILTER ===== */}
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search popular books..."
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${
                    isDarkMode 
                      ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' 
                      : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'
                  }`}
                />
              </div>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={`px-4 py-2.5 rounded-xl outline-none text-sm transition-all duration-200 ${
                  isDarkMode 
                    ? 'bg-gray-700 text-white focus:ring-2 focus:ring-orange-500' 
                    : 'bg-gray-100 text-gray-800 focus:ring-2 focus:ring-orange-400'
                }`}
              >
                <option value="all">All Popular</option>
                <option value="borrowed">Most Borrowed</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* ===== ERROR ===== */}
          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-xl flex items-start gap-2 text-red-500 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ===== STATS ===== */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Books</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{allBooks.length}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Borrows</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{totalBorrows}</p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Top Book Borrows</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {popularBooks.length > 0 ? popularBooks[0].borrowCount : 0}
              </p>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Avg Rating</p>
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {popularBooks.length > 0 ? (popularBooks.reduce((sum, b) => sum + (b.rating || 0), 0) / popularBooks.length).toFixed(1) : 0}⭐
              </p>
            </div>
          </div>

          {/* ===== POPULAR BOOKS LIST ===== */}
          {filteredBooks.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <TrendingUp className="w-20 h-20 mx-auto mb-4 text-gray-400" />
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                No popular books found
              </h3>
              <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {searchTerm ? 'Try adjusting your search' : 'Books will appear here as they get borrowed'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBooks.map((book, index) => (
                <div
                  key={book._id}
                  className={`rounded-2xl p-4 transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl ${
                    isDarkMode ? 'bg-gray-800' : 'bg-white'
                  }`}
                  style={{
                    boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                    borderLeft: `4px solid ${index < 3 ? colors.primary : '#A0AEC0'}`
                  }}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="flex-shrink-0 w-12 text-center">
                      <div className="flex flex-col items-center">
                        {getRankIcon(index)}
                        <span className={`text-xs font-bold mt-1 px-2 py-0.5 rounded-full ${getRankColor(index)}`}>
                          #{index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Book Cover */}
                    <div 
                      className="w-16 h-20 rounded-lg flex-shrink-0 bg-cover bg-center"
                      style={{
                        backgroundImage: book.coverImage 
                          ? `url(${book.coverImage})` 
                          : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                      }}
                    >
                      {!book.coverImage && (
                        <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                          {book.title?.charAt(0) || 'B'}
                        </div>
                      )}
                    </div>

                    {/* Book Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-bold text-lg truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          {book.title}
                        </h3>
                        {book.borrowCount > 10 && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-500">
                            🔥 Popular
                          </span>
                        )}
                      </div>
                      <p className={`text-sm truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {book.author}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-xs">
                        <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                          📖 {book.borrowCount} borrows
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                            {book.rating || 0}
                          </span>
                        </span>
                        <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                          📂 {book.category}
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <Link
                      to={`/books/${book._id}`}
                      className="p-2 rounded-lg transition-colors hover:bg-orange-500/10 flex-shrink-0"
                      style={{ color: colors.primary }}
                    >
                      <Eye className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ===== TOP 3 BADGES ===== */}
          {popularBooks.length >= 3 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {popularBooks.slice(0, 3).map((book, index) => (
                <div
                  key={book._id}
                  className={`p-4 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                    isDarkMode ? 'bg-gray-800' : 'bg-white'
                  }`}
                  style={{
                    boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                    borderTop: `4px solid ${index === 0 ? '#F6AD55' : index === 1 ? '#A0AEC0' : '#ED8936'}`
                  }}
                >
                  <div className="text-3xl mb-2">{index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}</div>
                  <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {book.title}
                  </h4>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {book.author}
                  </p>
                  <p className={`text-sm font-bold mt-1`} style={{ color: colors.primary }}>
                    {book.borrowCount} borrows
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminBookPopular;