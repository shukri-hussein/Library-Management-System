import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Save,
  X,
  AlertCircle,
  Loader,
  BookOpen,
  User,
  Tag,
  Calendar,
  FileText,
  Image,
  CheckCircle,
  LayoutDashboard,
  BookMarked,
  Users,
  Settings,
  LogOut,
  Menu,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const AdminBookAdd = () => {
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    description: '',
    publisher: '',
    publicationYear: new Date().getFullYear(),
    totalCopies: 1,
    coverImage: ''
  });

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.title || !formData.author || !formData.isbn || !formData.category) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.post('http://localhost:5000/api/books', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/dashboard/books');
        }, 1500);
      }
    } catch (error) {
      console.error('Error creating book:', error);
      setError(error.response?.data?.message || 'Failed to create book. Please try again.');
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

  // Sidebar Navigation Items
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'Books', path: '/dashboard/books' },
    { icon: Users, label: 'Members', path: '/dashboard/members' },
    { icon: BookMarked, label: 'Borrows', path: '/dashboard/borrows' },
    { icon: Settings, label: 'Settings', path: '/dashboard/settings' }
  ];

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      
      {/* ===== SIDEBAR ===== */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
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

          {/* User Profile */}
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                style={{ background: colors.primaryGradient }}
              >
                {user?.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {user?.name || 'Admin'}
                </p>
                <p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                  {user?.email || 'admin@library.com'}
                </p>
                <span 
                  className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1"
                  style={{
                    backgroundColor: colors.primary + '20',
                    color: colors.primary
                  }}
                >
                  {user?.role?.toUpperCase() || 'ADMIN'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation */}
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

          {/* Logout */}
          <div className={`p-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* ===== OVERLAY ===== */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* ===== MAIN CONTENT ===== */}
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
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
                  Add New Book
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Fill in the details to add a new book
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Form Content */}
        <div className="p-6">
          <div className="max-w-3xl mx-auto">
            <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}
              style={{
                boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
              }}
            >
              {error && (
                <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-xl flex items-start gap-2 text-red-500 text-sm">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="mb-4 p-4 bg-green-500/10 border border-green-500 rounded-xl flex items-start gap-2 text-green-500 text-sm">
                  <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>Book created successfully! Redirecting...</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Title <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        placeholder="Book title"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Author <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="author"
                        value={formData.author}
                        onChange={handleChange}
                        placeholder="Author name"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      ISBN <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="isbn"
                        value={formData.isbn}
                        onChange={handleChange}
                        placeholder="ISBN number"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' 
                          : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'
                      }`}
                      required
                    >
                      <option value="">Select Category</option>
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
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Publisher
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="publisher"
                        value={formData.publisher}
                        onChange={handleChange}
                        placeholder="Publisher name"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Publication Year
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        name="publicationYear"
                        value={formData.publicationYear}
                        onChange={handleChange}
                        placeholder="Year"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Total Copies <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        name="totalCopies"
                        value={formData.totalCopies}
                        onChange={handleChange}
                        min="1"
                        placeholder="Number of copies"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    placeholder="Book description..."
                    className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 resize-none ${
                      isDarkMode 
                        ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                        : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                    }`}
                  />
                </div>

                {/* Cover Image URL */}
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Cover Image URL
                  </label>
                  <div className="relative">
                    <Image className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="coverImage"
                      value={formData.coverImage}
                      onChange={handleChange}
                      placeholder="https://example.com/cover.jpg"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                          : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/books')}
                    className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50"
                    style={{ background: colors.primaryGradient }}
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Book
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBookAdd;