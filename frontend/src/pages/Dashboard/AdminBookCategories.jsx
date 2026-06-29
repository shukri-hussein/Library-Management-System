import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  Search,
  Plus,
  Edit,
  Trash2,
  AlertCircle,
  Loader,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
  Tag,
  Grid,
  List,
  Eye,
  TrendingUp,
  Clock,
  ArrowLeft,
  Save,
  FileText,
  BarChart3,
  Users,
  BookMarked,
  Menu,
  LogOut 
} from 'lucide-react';

const AdminBookCategories = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [categories, setCategories] = useState([]);
  const [bookCounts, setBookCounts] = useState({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [newCategory, setNewCategory] = useState('');
  const [editCategoryName, setEditCategoryName] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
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

  // Category color mapping
  const categoryColors = {
    'Fiction': '#E67E22',
    'Non-Fiction': '#4299E1',
    'Science': '#48BB78',
    'Technology': '#9F7AEA',
    'History': '#F6AD55',
    'Biography': '#FC8181',
    'Children': '#68D391',
    'Academic': '#63B3ED',
    'Reference': '#F687B3',
    'Other': '#A0AEC0'
  };

  const categoryIcons = {
    'Fiction': '📖',
    'Non-Fiction': '📚',
    'Science': '🔬',
    'Technology': '💻',
    'History': '🏛️',
    'Biography': '👤',
    'Children': '🧒',
    'Academic': '🎓',
    'Reference': '📖',
    'Other': '📎'
  };

  // Predefined categories
  const predefinedCategories = [
    'Fiction',
    'Non-Fiction',
    'Science',
    'Technology',
    'History',
    'Biography',
    'Children',
    'Academic',
    'Reference',
    'Other'
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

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

  const fetchCategories = async () => {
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
        params: { limit: 1000 }
      });

      if (response.data.success) {
        const books = response.data.data || [];
        
        const counts = {};
        const uniqueCategories = new Set();
        
        books.forEach(book => {
          if (book.category) {
            uniqueCategories.add(book.category);
            counts[book.category] = (counts[book.category] || 0) + 1;
          }
        });

        const sortedCategories = Array.from(uniqueCategories).sort();
        setCategories(sortedCategories);
        setBookCounts(counts);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      setError('Please enter a category name');
      return;
    }

    if (categories.includes(newCategory.trim())) {
      setError('Category already exists');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      setCategories([...categories, newCategory.trim()].sort());
      setBookCounts({ ...bookCounts, [newCategory.trim()]: 0 });
      setSuccess(`Category "${newCategory.trim()}" added successfully`);
      setNewCategory('');
      setShowAddModal(false);
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error adding category:', error);
      setError('Failed to add category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditCategory = async () => {
    if (!editCategoryName.trim()) {
      setError('Please enter a category name');
      return;
    }

    if (categories.includes(editCategoryName.trim()) && editCategoryName.trim() !== selectedCategory) {
      setError('Category already exists');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const updatedCategories = categories.map(cat => 
        cat === selectedCategory ? editCategoryName.trim() : cat
      ).sort();
      
      const updatedCounts = { ...bookCounts };
      if (updatedCounts[selectedCategory]) {
        updatedCounts[editCategoryName.trim()] = updatedCounts[selectedCategory];
        delete updatedCounts[selectedCategory];
      }

      setCategories(updatedCategories);
      setBookCounts(updatedCounts);
      setSuccess(`Category updated to "${editCategoryName.trim()}"`);
      setShowEditModal(false);
      setSelectedCategory(null);
      setEditCategoryName('');
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error editing category:', error);
      setError('Failed to edit category. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    setDeleting(true);
    setError(null);

    try {
      if (bookCounts[selectedCategory] > 0) {
        setError(`Cannot delete "${selectedCategory}" because it has ${bookCounts[selectedCategory]} books`);
        setDeleting(false);
        return;
      }

      const updatedCategories = categories.filter(cat => cat !== selectedCategory);
      const updatedCounts = { ...bookCounts };
      delete updatedCounts[selectedCategory];

      setCategories(updatedCategories);
      setBookCounts(updatedCounts);
      setSuccess(`Category "${selectedCategory}" deleted successfully`);
      setShowDeleteModal(false);
      setSelectedCategory(null);
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error deleting category:', error);
      setError('Failed to delete category. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const openEditModal = (category) => {
    setSelectedCategory(category);
    setEditCategoryName(category);
    setShowEditModal(true);
    setError(null);
  };

  const openDeleteModal = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
    setError(null);
  };

  const filteredCategories = categories.filter(category =>
    category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBooks = Object.values(bookCounts).reduce((sum, count) => sum + count, 0);
  const emptyCategories = categories.filter(c => (bookCounts[c] || 0) === 0);
  const mostPopular = categories.length > 0 ? categories.reduce((a, b) => 
    (bookCounts[a] || 0) > (bookCounts[b] || 0) ? a : b
  ) : '-';

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading categories...</p>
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
                  📂 Book Categories
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {categories.length} categories • {totalBooks} total books
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={fetchCategories} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'}`}>
                <RefreshCw className="w-4 h-4" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} />
              </button>
              <button onClick={() => setShowAddModal(true)} className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2" style={{ background: colors.primaryGradient }}>
                <Plus className="w-4 h-4" /> Add Category
              </button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* ===== SEARCH ===== */}
          <div className={`rounded-2xl p-4 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search categories..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl outline-none transition-all duration-200 text-sm ${
                  isDarkMode 
                    ? 'bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-orange-500' 
                    : 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-orange-400'
                }`}
              />
            </div>
          </div>

          {/* ===== ALERTS ===== */}
          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-xl flex items-start gap-2 text-red-500 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-500/10 border border-green-500 rounded-xl flex items-start gap-2 text-green-500 text-sm">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* ===== STATISTICS ===== */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/20"><Tag className="w-5 h-5 text-orange-500" /></div>
                <div><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Categories</p><p className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{categories.length}</p></div>
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20"><BookOpen className="w-5 h-5 text-blue-500" /></div>
                <div><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Books</p><p className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{totalBooks}</p></div>
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/20"><TrendingUp className="w-5 h-5 text-green-500" /></div>
                <div><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Most Popular</p><p className={`text-xl font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{mostPopular}</p></div>
              </div>
            </div>
            <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/20"><AlertCircle className="w-5 h-5 text-red-500" /></div>
                <div><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Empty Categories</p><p className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{emptyCategories.length}</p></div>
              </div>
            </div>
          </div>

          {/* ===== CATEGORIES GRID ===== */}
          {filteredCategories.length === 0 ? (
            <div className={`rounded-2xl p-16 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              {searchTerm ? (
                <>
                  <Search className="w-20 h-20 mx-auto mb-4 text-gray-400" />
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No results found</h3>
                  <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>No categories match "{searchTerm}"</p>
                </>
              ) : (
                <>
                  <Tag className="w-20 h-20 mx-auto mb-4 text-gray-400" />
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No categories found</h3>
                  <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Start by adding your first category</p>
                  <button onClick={() => setShowAddModal(true)} className="inline-block mt-4 px-6 py-2.5 rounded-xl text-white font-medium transition-all duration-300 hover:scale-105" style={{ background: colors.primaryGradient }}><Plus className="w-4 h-4 inline mr-2" /> Add Category</button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredCategories.map((category) => {
                const count = bookCounts[category] || 0;
                const color = categoryColors[category] || colors.primary;
                const icon = categoryIcons[category] || '📚';
                const isPredefined = predefinedCategories.includes(category);
                const isEmpty = count === 0;

                return (
                  <div key={category} className={`rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`} style={{ boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)', borderTop: `4px solid ${isEmpty ? '#A0AEC0' : color}` }}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-3xl mb-2">{icon}</div>
                        <h3 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{category}</h3>
                        <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{count} {count === 1 ? 'book' : 'books'}</p>
                        {isEmpty && <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400">Empty</span>}
                      </div>
                      {!isPredefined ? (
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditModal(category)} className="p-1.5 rounded-lg transition-colors hover:bg-blue-500/10" style={{ color: '#4299E1' }}><Edit className="w-4 h-4" /></button>
                          <button onClick={() => openDeleteModal(category)} className={`p-1.5 rounded-lg transition-colors ${isEmpty ? 'hover:bg-red-500/10' : 'opacity-50 cursor-not-allowed'}`} style={{ color: isEmpty ? '#FC8181' : '#A0AEC0' }} disabled={!isEmpty}><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ) : (
                        <span className="text-xs px-2 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400">Default</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ===== ADD CATEGORY MODAL ===== */}
      {showAddModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Add New Category</h3>
                <button onClick={() => setShowAddModal(false)} className={`p-1 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}><X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Category Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Enter category name" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} autoFocus />
                  </div>
                </div>
                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                  <button onClick={() => setShowAddModal(false)} className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
                  <button onClick={handleAddCategory} disabled={saving} className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: colors.primaryGradient }}>
                    {saving ? <><Loader className="w-4 h-4 animate-spin" /> Adding...</> : <><Plus className="w-4 h-4" /> Add Category</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== EDIT CATEGORY MODAL ===== */}
      {showEditModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Edit Category</h3>
                <button onClick={() => setShowEditModal(false)} className={`p-1 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}><X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Category Name <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input type="text" value={editCategoryName} onChange={(e) => setEditCategoryName(e.target.value)} placeholder="Enter category name" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} autoFocus />
                  </div>
                </div>
                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                  <button onClick={() => setShowEditModal(false)} className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
                  <button onClick={handleEditCategory} disabled={saving} className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: colors.primaryGradient }}>
                    {saving ? <><Loader className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Update Category</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CATEGORY MODAL ===== */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center"><Trash2 className="w-6 h-6 text-red-500" /></div>
                <div><h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Delete Category</h3><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Are you sure you want to delete this category?</p></div>
              </div>
              <div className={`p-4 rounded-xl mb-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{selectedCategory}</p>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{bookCounts[selectedCategory] || 0} books in this category</p>
                {bookCounts[selectedCategory] > 0 && <p className="text-sm text-red-500 mt-1">⚠️ Cannot delete: Category has books</p>}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteModal(false)} className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
                <button onClick={handleDeleteCategory} disabled={deleting || bookCounts[selectedCategory] > 0} className={`flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`} style={{ backgroundColor: bookCounts[selectedCategory] > 0 ? '#A0AEC0' : '#FC8181' }}>
                  {deleting ? <><Loader className="w-4 h-4 animate-spin" /> Deleting...</> : <><Trash2 className="w-4 h-4" /> Delete Category</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookCategories;