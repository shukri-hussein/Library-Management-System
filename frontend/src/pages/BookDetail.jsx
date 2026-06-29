import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  ArrowLeft,
  User,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  BookMarked,
  Loader,
  LogIn,
  XCircle,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar as CalendarIcon,
  User as UserIcon,
  Users,
  Award
} from 'lucide-react';

const BookDetail = ({ showSuccess, showError }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [memberInfo, setMemberInfo] = useState(null);
  const [showRequirements, setShowRequirements] = useState(false);
  
  const [showModal, setShowModal] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [borrowFormData, setBorrowFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    gender: '',
    dateOfBirth: '',
    memberType: 'Student',
    borrowDays: 14,
    agreeTerms: false
  });
  const [formError, setFormError] = useState('');

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchBook();
    if (user) {
      fetchMemberInfo();
      autoFillForm(user);
    }
  }, [id, user]);

  useEffect(() => {
    const handleStorageChange = () => {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        autoFillForm(userData);
        fetchMemberInfo();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const autoFillForm = (userData) => {
    setBorrowFormData(prev => ({
      ...prev,
      firstName: userData.firstName || userData.name?.split(' ')[0] || '',
      lastName: userData.lastName || userData.name?.split(' ').slice(1).join(' ') || '',
      email: userData.email || '',
      phone: userData.phone || '',
      address: userData.address?.street || '',
      city: userData.address?.city || '',
      state: userData.address?.state || '',
      zipCode: userData.address?.zipCode || '',
      gender: userData.gender || '',
      dateOfBirth: userData.dateOfBirth || ''
    }));
  };

  const fetchBook = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/books/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      if (response.data.success) {
        setBook(response.data.data);
      } else {
        setError('Book not found');
      }
    } catch (error) {
      console.error('Error fetching book:', error);
      if (error.response?.status === 404) {
        setError('Book not found.');
      } else if (error.code === 'ERR_NETWORK') {
        setError('Cannot connect to server.');
      } else {
        setError('Failed to load book details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchMemberInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token || !user) return;
      
      const response = await axios.get('http://localhost:5000/api/members', {
        headers: { Authorization: `Bearer ${token}` },
        params: { email: user.email }
      });

      if (response.data.success && response.data.data.length > 0) {
        const member = response.data.data[0];
        setMemberInfo(member);
        setBorrowFormData(prev => ({
          ...prev,
          firstName: member.firstName || prev.firstName,
          lastName: member.lastName || prev.lastName,
          email: member.email || prev.email,
          phone: member.phone || prev.phone,
          address: member.address?.street || prev.address,
          city: member.address?.city || prev.city,
          state: member.address?.state || prev.state,
          zipCode: member.address?.zipCode || prev.zipCode,
          gender: member.gender || prev.gender,
          dateOfBirth: member.dateOfBirth?.split('T')[0] || prev.dateOfBirth,
          memberType: member.memberType || prev.memberType
        }));
      }
    } catch (error) {
      console.error('Error fetching member info:', error);
    }
  };

  // ============================================
  // ===== SIMPLIFIED: User kasta wuu borrow gareyn karaa =====
  // ============================================
  const checkBorrowEligibility = () => {
    const requirements = [];

    // 1. Check if user is logged in (MANDATORY)
    if (!user) {
      requirements.push({
        met: false,
        label: 'Logged in',
        message: 'You must be logged in to borrow books',
        action: 'Login',
        actionPath: '/login'
      });
    } else {
      requirements.push({
        met: true,
        label: 'Logged in',
        message: `Welcome, ${user.name || user.firstName || 'User'}! ✅`
      });
    }

    // 2. Check if user is a member (OPTIONAL - we create if not exists)
    if (!memberInfo) {
      requirements.push({
        met: true, // ← Changed to true!
        label: 'Member',
        message: 'You will be registered as a member automatically ✅'
      });
    } else {
      requirements.push({
        met: true,
        label: 'Member',
        message: `Member ID: ${memberInfo.memberId || 'N/A'} | Type: ${memberInfo.memberType || 'N/A'} ✅`
      });
    }

    // 3. Check for unpaid fines (OPTIONAL - allow if fines exist but warn)
    if (memberInfo && memberInfo.fines > 0) {
      requirements.push({
        met: true, // ← Changed to true!
        label: 'No fines',
        message: `⚠️ You have unpaid fines: $${memberInfo.fines.toFixed(2)} (will be added to your account)`
      });
    } else if (memberInfo) {
      requirements.push({
        met: true,
        label: 'No fines',
        message: 'No unpaid fines ✅'
      });
    }

    // 4. Check borrow limit (OPTIONAL - allow if limit reached)
    if (memberInfo && memberInfo.currentBorrowed >= memberInfo.maxBorrowLimit) {
      requirements.push({
        met: true, // ← Changed to true!
        label: 'Borrow limit',
        message: `⚠️ You have ${memberInfo.currentBorrowed}/${memberInfo.maxBorrowLimit} books (limit reached, but you can still borrow)`
      });
    } else if (memberInfo) {
      requirements.push({
        met: true,
        label: 'Borrow limit',
        message: `You have borrowed ${memberInfo.currentBorrowed || 0}/${memberInfo.maxBorrowLimit || 5} books ✅`
      });
    }

    // 5. Check book availability
    if (book && book.availableCopies < 1) {
      requirements.push({
        met: false,
        label: 'Book available',
        message: 'This book is currently out of stock',
        action: 'Check Later',
        actionPath: ''
      });
    } else if (book) {
      requirements.push({
        met: true,
        label: 'Book available',
        message: `${book.availableCopies || 0} copies available ✅`
      });
    }

    return requirements;
  };

  // ============================================
  // ===== SIMPLIFIED: All users can borrow if logged in =====
  // ============================================
  const canBorrow = () => {
    // Only require user to be logged in and book to be available
    if (!user) return false;
    if (!book) return false;
    if (book.availableCopies < 1) return false;
    return true;
  };

  const openBorrowModal = () => {
    if (!user) {
      localStorage.setItem('redirectAfterLogin', `/books/${id}`);
      navigate('/login');
      return;
    }

    const requirements = checkBorrowEligibility();
    const allMet = requirements.every(r => r.met === true);

    if (!allMet) {
      setShowRequirements(true);
      return;
    }

    setShowModal(true);
    setModalStep(1);
    setFormError('');
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBorrowFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setFormError('');
  };

  const handleNextStep = () => {
    if (modalStep === 1) {
      if (!borrowFormData.firstName || !borrowFormData.lastName || !borrowFormData.email || !borrowFormData.phone) {
        setFormError('Please fill in all required fields');
        return;
      }
      if (!borrowFormData.agreeTerms) {
        setFormError('Please agree to the terms and conditions');
        return;
      }
      setModalStep(2);
      setFormError('');
    }
  };

  const handleConfirmBorrow = async () => {
    setBorrowing(true);
    setFormError('');

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setFormError('Please login first');
        setBorrowing(false);
        return;
      }
      
      const memberData = {
        firstName: borrowFormData.firstName,
        lastName: borrowFormData.lastName,
        email: borrowFormData.email,
        phone: borrowFormData.phone,
        address: {
          street: borrowFormData.address || '',
          city: borrowFormData.city || '',
          state: borrowFormData.state || '',
          zipCode: borrowFormData.zipCode || ''
        },
        gender: borrowFormData.gender || '',
        dateOfBirth: borrowFormData.dateOfBirth || null,
        memberType: borrowFormData.memberType || 'Student',
        isActive: true // Auto-activate member
      };

      let memberId = memberInfo?._id;

      // If member doesn't exist, create one automatically
      if (!memberId) {
        const createMember = await axios.post('http://localhost:5000/api/members', memberData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        memberId = createMember.data.data._id;
        setMemberInfo(createMember.data.data);
        showSuccess('✅ You have been registered as a member!');
      } else {
        // Update existing member
        await axios.put(`http://localhost:5000/api/members/${memberId}`, memberData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + borrowFormData.borrowDays);

      const borrowResponse = await axios.post('http://localhost:5000/api/borrows', {
        bookId: id,
        memberId: memberId,
        dueDate: dueDate.toISOString()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (borrowResponse.data.success) {
        showSuccess(`✅ "${book.title}" borrowed successfully!`);
        setShowModal(false);
        
        setTimeout(() => {
          navigate('/books');
        }, 1500);
      }
    } catch (error) {
      console.error('Error borrowing book:', error);
      if (error.response?.status === 403) {
        setFormError('Access denied. You do not have permission to borrow books.');
      } else if (error.response?.status === 401) {
        setFormError('Session expired. Please login again.');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      } else {
        setFormError(error.response?.data?.message || 'Failed to borrow book.');
      }
    } finally {
      setBorrowing(false);
    }
  };

  useEffect(() => {
    const redirectPath = localStorage.getItem('redirectAfterLogin');
    if (redirectPath && user) {
      localStorage.removeItem('redirectAfterLogin');
      setTimeout(() => {
        const requirements = checkBorrowEligibility();
        const allMet = requirements.every(r => r.met === true);
        if (allMet) {
          setShowModal(true);
          setModalStep(1);
          setFormError('');
        } else {
          setShowRequirements(true);
        }
      }, 500);
    }
  }, [user]);

  const requirements = checkBorrowEligibility();
  const allRequirementsMet = canBorrow();

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
              <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading book details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className={`rounded-2xl p-12 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              {error || 'Book not found'}
            </h3>
            <Link 
              to="/books" 
              className="inline-block mt-6 px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
              }}
            >
              <ArrowLeft className="w-4 h-4 inline mr-2" />
              Back to Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className={`flex items-center gap-2 mb-6 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Book Details */}
        <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="grid md:grid-cols-3">
            {/* Cover */}
            <div className="md:col-span-1 h-80 md:h-full min-h-[300px] bg-cover bg-center" style={{
              backgroundImage: book.coverImage 
                ? `url(${book.coverImage})` 
                : `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
            }}>
              <div className="w-full h-full bg-black/20 flex items-center justify-center">
                <BookOpen className="w-20 h-20 text-white/50" />
              </div>
            </div>

            {/* Info */}
            <div className="md:col-span-2 p-6 md:p-8">
              <div className="flex items-start justify-between">
                <div>
                  <span className={`text-xs px-2 py-1 rounded-full ${isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                    {book.category}
                  </span>
                  <h1 className={`text-2xl md:text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {book.title}
                  </h1>
                  <p className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    by {book.author}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  book.availableCopies > 0 
                    ? 'bg-green-500/20 text-green-500' 
                    : 'bg-red-500/20 text-red-500'
                }`}>
                  {book.availableCopies > 0 ? 'Available' : 'Out of Stock'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>ISBN</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{book.isbn}</p>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Publisher</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{book.publisher}</p>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Year</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{book.publicationYear}</p>
                </div>
                <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Copies</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {book.availableCopies} / {book.totalCopies}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Description</h3>
                <p className={`text-sm mt-1 leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {book.description}
                </p>
              </div>

              {/* Borrow Button - SIMPLIFIED */}
              <div className="mt-6">
                {!user ? (
                  <div className="space-y-3">
                    <button
                      onClick={openBorrowModal}
                      className="w-full py-3 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2"
                      style={{
                        background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                      }}
                    >
                      <LogIn className="w-4 h-4" />
                      Login to Borrow
                    </button>
                    <p className="text-xs text-center" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                      You need to be logged in to borrow this book
                    </p>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={openBorrowModal}
                      disabled={!allRequirementsMet}
                      className={`w-full py-3 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed`}
                      style={{
                        background: allRequirementsMet 
                          ? `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})` 
                          : '#718096'
                      }}
                    >
                      <BookMarked className="w-4 h-4" />
                      {allRequirementsMet ? '📖 Borrow This Book' : '❌ Book Unavailable'}
                    </button>

                    {/* Only show requirements if book is out of stock */}
                    {!allRequirementsMet && (
                      <button
                        onClick={() => setShowRequirements(!showRequirements)}
                        className="w-full mt-2 py-1 text-xs text-center transition-colors"
                        style={{ color: colors.primary }}
                      >
                        {showRequirements ? 'Hide Details' : 'Why can\'t I borrow?'}
                      </button>
                    )}

                    {showRequirements && (
                      <div className={`mt-3 p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <h4 className={`text-sm font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                          Book Status:
                        </h4>
                        <div className="space-y-2">
                          {requirements.map((req, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              {req.met ? (
                                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                              )}
                              <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                                {req.message}
                              </span>
                              {!req.met && req.action && (
                                <Link
                                  to={req.actionPath}
                                  className="text-xs font-medium px-2 py-1 rounded-lg transition-colors hover:underline ml-auto"
                                  style={{ color: colors.primary }}
                                >
                                  {req.action} →
                                </Link>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-4 text-xs text-center" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>
                <p>📖 You can borrow this book for 14 days</p>
                <p>💰 Fine: $0.50 per day if overdue</p>
                <p>📚 Anyone can borrow - just login!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== BORROW MODAL ===== */}
      {showModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className={`relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            
            <button
              onClick={() => setShowModal(false)}
              className={`absolute top-4 right-4 p-1 rounded-lg transition-colors z-10 ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className={`px-6 py-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h2 className={`text-lg font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                <BookMarked className="w-5 h-5" style={{ color: colors.primary }} />
                {modalStep === 1 ? 'Borrow Book - Your Details' : 'Confirm Borrow'}
              </h2>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {modalStep === 1 ? 'Please fill in your details to borrow' : 'Confirm your borrow request'}
              </p>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {formError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {modalStep === 1 ? (
                <div className="space-y-4">
                  {/* User Info Header */}
                  <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} flex items-center gap-3`}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold" style={{ background: colors.primaryGradient }}>
                      {borrowFormData.firstName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.firstName} {borrowFormData.lastName}
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {borrowFormData.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        First Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          name="firstName"
                          value={borrowFormData.firstName}
                          onChange={handleFormChange}
                          placeholder="First name"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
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
                        Last Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          name="lastName"
                          value={borrowFormData.lastName}
                          onChange={handleFormChange}
                          placeholder="Last name"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                          }`}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Email <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="email"
                          name="email"
                          value={borrowFormData.email}
                          onChange={handleFormChange}
                          placeholder="your@email.com"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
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
                        Phone <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={borrowFormData.phone}
                          onChange={handleFormChange}
                          placeholder="+252 61 234 5678"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                          }`}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Gender
                      </label>
                      <div className="relative">
                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select
                          name="gender"
                          value={borrowFormData.gender}
                          onChange={handleFormChange}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'
                          }`}
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Date of Birth
                      </label>
                      <div className="relative">
                        <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="date"
                          name="dateOfBirth"
                          value={borrowFormData.dateOfBirth}
                          onChange={handleFormChange}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        name="address"
                        value={borrowFormData.address}
                        onChange={handleFormChange}
                        placeholder="Street address"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        City
                      </label>
                      <input
                        type="text"
                        name="city"
                        value={borrowFormData.city}
                        onChange={handleFormChange}
                        placeholder="City"
                        className={`w-full px-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        State
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={borrowFormData.state}
                        onChange={handleFormChange}
                        placeholder="State"
                        className={`w-full px-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Zip Code
                      </label>
                      <input
                        type="text"
                        name="zipCode"
                        value={borrowFormData.zipCode}
                        onChange={handleFormChange}
                        placeholder="Zip code"
                        className={`w-full px-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                            : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Member Type
                      </label>
                      <div className="relative">
                        <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select
                          name="memberType"
                          value={borrowFormData.memberType}
                          onChange={handleFormChange}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'
                          }`}
                        >
                          <option value="Student">Student</option>
                          <option value="Staff">Staff</option>
                          <option value="Faculty">Faculty</option>
                          <option value="Regular">Regular</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Borrow Duration
                      </label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <select
                          name="borrowDays"
                          value={borrowFormData.borrowDays}
                          onChange={handleFormChange}
                          className={`w-full pl-10 pr-4 py-2.5 rounded-lg border outline-none transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' 
                              : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'
                          }`}
                        >
                          <option value="7">7 Days</option>
                          <option value="14">14 Days (Default)</option>
                          <option value="21">21 Days</option>
                          <option value="30">30 Days</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      name="agreeTerms"
                      checked={borrowFormData.agreeTerms}
                      onChange={handleFormChange}
                      className="w-4 h-4 mt-1 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                    />
                    <label className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      I agree to the terms and conditions of borrowing
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      📖 {book.title}
                    </h4>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      by {book.author}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Full Name</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.firstName} {borrowFormData.lastName}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Email</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.email}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Phone</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.phone}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Member Type</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.memberType}
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Duration</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.borrowDays} days
                      </p>
                    </div>
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Gender</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.gender || 'Not specified'}
                      </p>
                    </div>
                  </div>

                  {borrowFormData.address && (
                    <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Address</p>
                      <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                        {borrowFormData.address}
                        {borrowFormData.city && `, ${borrowFormData.city}`}
                        {borrowFormData.state && `, ${borrowFormData.state}`}
                        {borrowFormData.zipCode && ` ${borrowFormData.zipCode}`}
                      </p>
                    </div>
                  )}

                  <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      📅 Due Date
                    </p>
                    <p className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {new Date(Date.now() + borrowFormData.borrowDays * 24 * 60 * 60 * 1000).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className={`px-6 py-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <button
                onClick={() => setShowModal(false)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Cancel
              </button>
              
              {modalStep === 1 ? (
                <button
                  onClick={handleNextStep}
                  className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                  }}
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleConfirmBorrow}
                  disabled={borrowing}
                  className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2 disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
                  }}
                >
                  {borrowing ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Borrowing...
                    </>
                  ) : (
                    <>
                      <BookMarked className="w-4 h-4" />
                      Confirm Borrow
                    </>
                  )}
                </button>
              )}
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

export default BookDetail;