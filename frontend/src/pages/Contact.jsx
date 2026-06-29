import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Loader,
  MessageCircle,
  User,
  Building,
  ArrowRight,
  Heart,
  Shield
} from 'lucide-react';

// ===== TOAST COMPONENT (Built-in) =====
const Toast = ({ message, type = 'info', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) {
        setTimeout(onClose, 300);
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const colors = {
    success: 'bg-green-500/10 border-green-500 text-green-500',
    error: 'bg-red-500/10 border-red-500 text-red-500',
    warning: 'bg-yellow-500/10 border-yellow-500 text-yellow-500',
    info: 'bg-blue-500/10 border-blue-500 text-blue-500'
  };

  const icon = icons[type] || icons.info;
  const colorClass = colors[type] || colors.info;

  return (
    <div className="fixed top-20 right-4 z-[9999] max-w-sm w-full animate-slideInRight">
      <div className={`p-4 rounded-xl border ${colorClass} backdrop-blur-sm shadow-2xl bg-white/95 dark:bg-gray-800/95`}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-xl">
            {icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{message}</p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false);
              if (onClose) setTimeout(onClose, 300);
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>
        <div className="mt-2 w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-[3000ms]"
            style={{
              width: '100%',
              backgroundColor: type === 'success' ? '#48BB78' : type === 'error' ? '#FC8181' : type === 'warning' ? '#F6AD55' : '#4299E1',
              animation: `shrink ${duration}ms linear forwards`
            }}
          />
        </div>
      </div>
      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(100px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-slideInRight {
          animation: slideInRight 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

// ===== TOAST CONTAINER =====
const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed top-20 right-4 z-[9999] space-y-3 max-w-sm w-full">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          duration={toast.duration || 3000}
          onClose={() => removeToast(toast.id)}
        />
      ))}
    </div>
  );
};

// ===== USE TOAST HOOK =====
const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, duration }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration + 500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const showSuccess = (message, duration) => addToast(message, 'success', duration);
  const showError = (message, duration) => addToast(message, 'error', duration);
  const showWarning = (message, duration) => addToast(message, 'warning', duration);
  const showInfo = (message, duration) => addToast(message, 'info', duration);

  return {
    toasts,
    addToast,
    removeToast,
    showSuccess,
    showError,
    showWarning,
    showInfo
  };
};

// ===== MAIN CONTACT COMPONENT =====
const Contact = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [contactInfo, setContactInfo] = useState({
    address: '123 Library Street, Mogadishu, Somalia',
    phone: '+252 61 234 5678',
    email: 'info@library.com',
    workingHours: 'Mon-Fri: 8:00 AM - 6:00 PM'
  });
  const [loadingInfo, setLoadingInfo] = useState(true);
  
  // Toast hook
  const { toasts, removeToast, showSuccess, showError } = useToast();

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    fetchContactInfo();
  }, []);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const fetchContactInfo = async () => {
    setLoadingInfo(true);
    try {
      const response = await axios.get('http://localhost:5000/api/contact');
      if (response.data.success) {
        setContactInfo(response.data.data);
      }
    } catch (error) {
      console.log('Contact info API not available, using default');
    } finally {
      setLoadingInfo(false);
    }
  };

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.name || !formData.email || !formData.message) {
      showError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/contact', formData);
      
      if (response.data.success) {
        showSuccess('✅ Message sent successfully! We\'ll get back to you soon.');
        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          subject: '',
          message: ''
        });
      } else {
        showError(response.data.message || 'Failed to send message');
      }
    } catch (err) {
      console.error('Error sending message:', err);
      showError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const contactInfoItems = [
    {
      icon: MapPin,
      title: 'Address',
      details: contactInfo.address,
      color: colors.primary
    },
    {
      icon: Phone,
      title: 'Phone',
      details: contactInfo.phone,
      color: '#48BB78'
    },
    {
      icon: Mail,
      title: 'Email',
      details: contactInfo.email,
      color: '#4299E1'
    },
    {
      icon: Clock,
      title: 'Working Hours',
      details: contactInfo.workingHours,
      color: '#F6AD55'
    }
  ];

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ===== HERO SECTION ===== */}
        <div 
          className="relative rounded-3xl overflow-hidden mb-12"
          style={{
            background: colors.primaryGradient
          }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/3"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/4"></div>
          </div>
          
          <div className="relative px-6 py-14 md:py-20 md:px-12">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="text-white">
                <div className="inline-block mb-4 px-5 py-1.5 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
                  <span className="text-sm font-medium tracking-wide">📬 Contact Us</span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
                  Get in
                  <span className="block text-orange-200">Touch</span>
                </h1>
                <p className="text-lg md:text-xl opacity-90 max-w-2xl leading-relaxed">
                  Have questions or feedback? We'd love to hear from you. 
                  Reach out to us and we'll get back to you as soon as possible.
                </p>
              </div>

              <div className="hidden lg:block">
                <div className="w-40 h-40 rounded-full bg-white/10 flex items-center justify-center">
                  <MessageCircle className="w-24 h-24 text-white/30" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== CONTACT INFO ===== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {contactInfoItems.map((info, index) => (
            <div
              key={index}
              className={`p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl group ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              }`}
              style={{
                boxShadow: isDarkMode ? '0 4px 25px rgba(0,0,0,0.2)' : '0 4px 25px rgba(0,0,0,0.08)',
                borderBottom: `3px solid ${info.color}`
              }}
            >
              <div 
                className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                style={{ backgroundColor: info.color + '20' }}
              >
                <info.icon className="w-7 h-7" style={{ color: info.color }} />
              </div>
              <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {info.title}
              </h3>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {loadingInfo ? 'Loading...' : info.details}
              </p>
            </div>
          ))}
        </div>

        {/* ===== CONTACT FORM ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* ===== FORM ===== */}
          <div className={`lg:col-span-3 rounded-2xl p-8 ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}
          style={{
            boxShadow: isDarkMode ? '0 4px 25px rgba(0,0,0,0.2)' : '0 4px 25px rgba(0,0,0,0.08)'
          }}>
            <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Send Us a Message
            </h2>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Fill in the form below and we'll get back to you
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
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
                    Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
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

              <div>
                <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Subject
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What is this about?"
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
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Your message here..."
                  className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 resize-none ${
                    isDarkMode 
                      ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' 
                      : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'
                  }`}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl text-white font-semibold transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  background: colors.primaryGradient,
                  boxShadow: `0 4px 20px ${colors.primary}40`
                }}
              >
                {loading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Send Message
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* ===== SIDE INFO ===== */}
          <div className={`lg:col-span-2 rounded-2xl p-8 ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}
          style={{
            boxShadow: isDarkMode ? '0 4px 25px rgba(0,0,0,0.2)' : '0 4px 25px rgba(0,0,0,0.08)'
          }}>
            
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Quick Response
            </h2>
            <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              We typically respond within 24 hours
            </p>

            <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.primary + '20' }}>
                  <Clock className="w-5 h-5" style={{ color: colors.primary }} />
                </div>
                <div>
                  <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    Working Hours
                  </h4>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Monday - Friday: 8:00 AM - 6:00 PM<br />
                    Saturday: 9:00 AM - 2:00 PM<br />
                    Sunday: Closed
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.primary + '20' }}>
                  <Heart className="w-5 h-5" style={{ color: colors.primary }} />
                </div>
                <div>
                  <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    We're Here to Help
                  </h4>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Our team is dedicated to providing you with the best assistance possible.
                    Don't hesitate to reach out!
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl" style={{ backgroundColor: colors.primary + '10' }}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.primary + '20' }}>
                  <Shield className="w-5 h-5" style={{ color: colors.primary }} />
                </div>
                <div>
                  <h4 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    Your Privacy Matters
                  </h4>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Your information is safe with us. We never share your data with third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== MAP ===== */}
        <div className={`mt-6 rounded-2xl overflow-hidden shadow-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="w-full h-64 md:h-80 bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            <iframe
              src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${encodeURIComponent(contactInfo.address)}`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Library Location"
              className="w-full h-full"
            ></iframe>
          </div>
        </div>

        {/* ===== CTA ===== */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium transition-all duration-200 hover:scale-105"
            style={{ color: colors.primary }}
          >
            <ArrowRight className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>

      {/* ===== TOAST CONTAINER ===== */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Contact;