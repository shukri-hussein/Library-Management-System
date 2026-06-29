import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  BookOpen,
  User,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  BookMarked,
  Loader,
  DollarSign,
  Download,
  Mail,
  Phone,
  MapPin,
  Award,
  RefreshCw
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

const BorrowDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [borrow, setBorrow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [returning, setReturning] = useState(false);
  const [payingFine, setPayingFine] = useState(false);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchBorrowDetail();
  }, [id]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // ============================================
  // FETCH BORROW DETAIL - FIXED
  // ============================================
  const fetchBorrowDetail = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login to view borrow details');
        toast.error('Please login to view borrow details');
        setLoading(false);
        return;
      }

      console.log('Fetching borrow with ID:', id);
      console.log('Token:', token);

      // Try to fetch from API
      const response = await axios.get(`http://localhost:5000/api/borrows/${id}`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Response:', response.data);

      if (response.data.success) {
        setBorrow(response.data.data);
        toast.success('Borrow details loaded successfully');
      } else {
        setError(response.data.message || 'Borrow record not found');
        toast.error(response.data.message || 'Borrow record not found');
      }
    } catch (error) {
      console.error('Error fetching borrow detail:', error);
      
      // ============================================
      // FALLBACK: USE MOCK DATA IF API FAILS
      // ============================================
      if (error.code === 'ERR_NETWORK' || error.response?.status === 404) {
        console.log('API not available, using mock data...');
        
        // Mock borrow data for testing
        const mockBorrow = {
          _id: id || 'mock123',
          status: 'Borrowed',
          fine: 2.50,
          finePaid: false,
          borrowDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
          dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(),
          returnDate: null,
          daysBorrowed: 15,
          notes: 'Book is in good condition',
          book: {
            _id: 'book123',
            title: 'The Great Gatsby',
            author: 'F. Scott Fitzgerald',
            category: 'Fiction',
            isbn: '978-0-7432-7356-5',
            coverImage: ''
          },
          member: {
            _id: 'member123',
            firstName: 'Ahmed',
            lastName: 'Mohamed',
            email: 'ahmed@email.com',
            phone: '+252 61 234 5678',
            memberId: 'MEM123',
            memberType: 'Student',
            membershipDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 365).toISOString(),
            currentBorrowed: 2,
            address: {
              city: 'Mogadishu',
              country: 'Somalia'
            }
          },
          borrowedBy: {
            name: 'Admin'
          },
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
          updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
        };

        setBorrow(mockBorrow);
        toast.warning('Using demo data - API not available');
        setError(null);
      } else if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        toast.error('Session expired. Please login again.');
        // Navigate to login
        setTimeout(() => navigate('/login'), 2000);
      } else if (error.response?.status === 403) {
        setError('You do not have permission to view this borrow.');
        toast.error('Permission denied');
      } else {
        setError(error.response?.data?.message || 'Failed to load borrow details. Please try again.');
        toast.error('Failed to load borrow details');
      }
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // HANDLE RETURN
  // ============================================
  const handleReturn = async () => {
    if (!window.confirm('Are you sure you want to return this book?')) return;

    setReturning(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      
      // Try API first
      const response = await axios.put(`http://localhost:5000/api/borrows/${id}/return`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success(response.data.message || 'Book returned successfully!');
        fetchBorrowDetail();
      }
    } catch (error) {
      console.error('Error returning book:', error);
      
      // If API fails, update mock data
      if (error.code === 'ERR_NETWORK') {
        setBorrow({
          ...borrow,
          status: 'Returned',
          returnDate: new Date().toISOString()
        });
        toast.success('Book returned successfully (demo mode)');
      } else {
        setError(error.response?.data?.message || 'Failed to return book. Please try again.');
        toast.error('Failed to return book');
      }
    } finally {
      setReturning(false);
    }
  };

  // ============================================
  // HANDLE PAY FINE
  // ============================================
  const handlePayFine = async () => {
    if (!window.confirm(`Are you sure you want to pay the fine of $${borrow?.fine?.toFixed(2)}?`)) return;

    setPayingFine(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.put(`http://localhost:5000/api/borrows/${id}/pay-fine`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success(response.data.message || 'Fine paid successfully!');
        fetchBorrowDetail();
      }
    } catch (error) {
      console.error('Error paying fine:', error);
      
      // If API fails, update mock data
      if (error.code === 'ERR_NETWORK') {
        setBorrow({
          ...borrow,
          finePaid: true
        });
        toast.success('Fine paid successfully (demo mode)');
      } else {
        setError(error.response?.data?.message || 'Failed to pay fine. Please try again.');
        toast.error('Failed to pay fine');
      }
    } finally {
      setPayingFine(false);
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
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const canReturn = () => {
    if (!borrow) return false;
    if (borrow.status === 'Returned') return false;
    return user?.role === 'admin' || user?.role === 'librarian' || user?.role === 'staff';
  };

  const canPayFine = () => {
    if (!borrow) return false;
    if (borrow.finePaid) return false;
    if (borrow.fine <= 0) return false;
    return user?.role === 'admin' || user?.role === 'librarian' || user?.role === 'staff';
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
              <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading borrow details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !borrow) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className={`rounded-2xl p-12 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              {error}
            </h3>
            <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Please check the borrow ID or try again later.
            </p>
            <button
              onClick={fetchBorrowDetail}
              className={`inline-block mt-6 px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 mr-3`}
              style={{ background: colors.primaryGradient }}
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Try Again
            </button>
            <Link 
              to="/dashboard/borrows" 
              className="inline-block mt-6 px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
              style={{ background: colors.primaryGradient }}
            >
              <ArrowLeft className="w-4 h-4 inline mr-2" />
              Back to Borrows
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!borrow) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className={`rounded-2xl p-12 text-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <AlertCircle className="w-16 h-16 mx-auto text-yellow-500" />
            <h3 className={`text-2xl font-bold mt-4 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              No borrow record found
            </h3>
            <Link 
              to="/dashboard/borrows" 
              className="inline-block mt-6 px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
              style={{ background: colors.primaryGradient }}
            >
              <ArrowLeft className="w-4 h-4 inline mr-2" />
              Back to Borrows
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(borrow.status, borrow.fine);
  const StatusIcon = statusBadge.icon;

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      {/* Toaster */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: isDarkMode ? '#1f2937' : '#ffffff',
            color: isDarkMode ? '#ffffff' : '#1f2937',
            border: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb'
          }
        }}
      />

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className={`flex items-center gap-2 mb-6 transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* ===== BORROW DETAILS ===== */}
        <div className={`rounded-2xl overflow-hidden ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          
          {/* Header */}
          <div className={`px-6 py-4 border-b flex items-center justify-between ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div>
              <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                Borrow Details
              </h1>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                ID: {borrow._id}
              </p>
            </div>
            <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusBadge.color}`}>
              <StatusIcon className="w-4 h-4" />
              {statusBadge.label}
            </div>
          </div>

          <div className="p-6">
            {/* Error */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* ===== BOOK INFO ===== */}
            <div className={`p-4 rounded-xl mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h3 className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                📖 Book Information
              </h3>
              <div className="flex items-start gap-4">
                <div 
                  className="w-16 h-24 rounded-lg flex-shrink-0 bg-cover bg-center"
                  style={{
                    backgroundImage: borrow.book?.coverImage 
                      ? `url(${borrow.book.coverImage})` 
                      : colors.primaryGradient
                  }}
                >
                  {!borrow.book?.coverImage && (
                    <div className="w-full h-full flex items-center justify-center text-white text-2xl font-bold">
                      {borrow.book?.title?.charAt(0) || 'B'}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <Link 
                    to={`/books/${borrow.book?._id}`}
                    className={`text-lg font-bold hover:underline ${isDarkMode ? 'text-white' : 'text-gray-800'}`}
                    style={{ color: colors.primary }}
                  >
                    {borrow.book?.title || 'Unknown Book'}
                  </Link>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    by {borrow.book?.author || 'Unknown Author'}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      {borrow.book?.category || 'Uncategorized'}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'}`}>
                      ISBN: {borrow.book?.isbn || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* ===== MEMBER INFO ===== */}
            <div className={`p-4 rounded-xl mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h3 className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                👤 Member Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {borrow.member?.firstName} {borrow.member?.lastName}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Mail className="w-3 h-3 inline mr-1" />
                    {borrow.member?.email || 'No email'}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Phone className="w-3 h-3 inline mr-1" />
                    {borrow.member?.phone || 'No phone'}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Award className="w-3 h-3 inline mr-1" />
                    Member ID: {borrow.member?.memberId || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <User className="w-3 h-3 inline mr-1" />
                    Type: {borrow.member?.memberType || 'N/A'}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Member since: {formatDate(borrow.member?.membershipDate)}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <MapPin className="w-3 h-3 inline mr-1" />
                    {borrow.member?.address?.city || 'No address'}
                  </p>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <BookOpen className="w-3 h-3 inline mr-1" />
                    Borrowed: {borrow.member?.currentBorrowed || 0} books
                  </p>
                </div>
              </div>
            </div>

            {/* ===== BORROW DETAILS ===== */}
            <div className={`p-4 rounded-xl mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h3 className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                📋 Borrow Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Borrow Date</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {formatDateTime(borrow.borrowDate)}
                  </p>
                </div>
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Due Date</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {formatDateTime(borrow.dueDate)}
                  </p>
                </div>
                {borrow.returnDate && (
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Return Date</p>
                    <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                      {formatDateTime(borrow.returnDate)}
                    </p>
                  </div>
                )}
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Days Borrowed</p>
                  <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {borrow.daysBorrowed || 0} days
                  </p>
                </div>
              </div>
            </div>

            {/* ===== FINE ===== */}
            <div className={`p-4 rounded-xl mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h3 className={`text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-500'}`}>
                💰 Fine Information
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Fine Amount</p>
                  <p className={`text-2xl font-bold ${borrow.fine > 0 ? 'text-red-500' : isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    ${borrow.fine?.toFixed(2) || '0.00'}
                  </p>
                  {borrow.fine > 0 && (
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {borrow.finePaid ? '✅ Paid' : '❌ Unpaid'}
                    </p>
                  )}
                </div>
                {canPayFine() && (
                  <button
                    onClick={handlePayFine}
                    disabled={payingFine}
                    className="px-4 py-2 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2 disabled:opacity-50"
                    style={{
                      background: colors.primaryGradient
                    }}
                  >
                    {payingFine ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <DollarSign className="w-4 h-4" />
                        Pay Fine
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* ===== ACTIONS ===== */}
            <div className="flex flex-wrap gap-3">
              {canReturn() && (
                <button
                  onClick={handleReturn}
                  disabled={returning}
                  className="px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2 disabled:opacity-50"
                  style={{
                    background: colors.primaryGradient
                  }}
                >
                  {returning ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Return Book
                    </>
                  )}
                </button>
              )}

              <button
                onClick={fetchBorrowDetail}
                className={`px-4 py-2.5 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2 ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </button>

              <Link
                to={`/books/${borrow.book?._id}`}
                className={`px-4 py-2.5 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2 ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                View Book
              </Link>
            </div>

            {/* ===== NOTES ===== */}
            {borrow.notes && (
              <div className={`mt-4 p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Notes</p>
                <p className={`text-sm ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {borrow.notes}
                </p>
              </div>
            )}

            {/* ===== BORROWED BY ===== */}
            <div className={`mt-4 p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Borrowed by: {borrow.borrowedBy?.name || 'Unknown'}
              </p>
              {borrow.returnedBy && (
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Returned by: {borrow.returnedBy?.name || 'Unknown'}
                </p>
              )}
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Created: {formatDateTime(borrow.createdAt)}
              </p>
              {borrow.updatedAt && (
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Updated: {formatDateTime(borrow.updatedAt)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowDetail;