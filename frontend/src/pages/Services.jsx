import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  BookMarked,
  CheckCircle,
  DollarSign,
  Calendar,
  Clock,
  Users,
  Globe,
  FileText,
  Search,
  ArrowRight,
  Shield,
  Award,
  Coffee,
  Wifi,
  Printer,
  Smartphone,
  Headphones,
  Mail,
  Phone,
  MapPin,
  Star,
  Heart,
  Zap,
  Sparkles,
  Library,
  UserPlus,
  BarChart3,
  Download,
  Share2,
  Lock,
  Eye,
  MessageCircle,
  Gift,
  Package,
  Truck,
  Repeat,
  RefreshCw,
  X,
  Loader
} from 'lucide-react';

const Services = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [activeTab, setActiveTab] = useState('all');
  const [selectedService, setSelectedService] = useState(null);
  const [showModal, setShowModal] = useState(false);
  
  // Stats from backend
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    activeMembers: 0,
    totalBorrows: 0,
    activeBorrows: 0,
    totalFines: 0,
    satisfactionRate: 98
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      
      // 1. FETCH BOOKS - Get all books to count
      const booksRes = await axios.get('http://localhost:5000/api/books', {
        headers
      });
      
      // 2. FETCH MEMBERS - Get all members to count
      let membersRes = null;
      try {
        membersRes = await axios.get('http://localhost:5000/api/members', {
          headers
        });
      } catch (error) {
        console.log('Members fetch failed:', error.message);
      }

      // 3. FETCH BORROWS - Get all borrows
      let borrowsRes = null;
      try {
        borrowsRes = await axios.get('http://localhost:5000/api/borrows', {
          headers
        });
      } catch (error) {
        console.log('Borrows fetch failed:', error.message);
      }

      // Get total books - from pagination.total OR data.length
      let totalBooks = 0;
      if (booksRes.data.success) {
        // Try pagination.total first
        totalBooks = booksRes.data.pagination?.total || 0;
        // If pagination.total is 0, try data.length
        if (totalBooks === 0 && booksRes.data.data) {
          totalBooks = booksRes.data.data.length;
        }
      }

      // Get total members
      let totalMembers = 0;
      let activeMembers = 0;
      if (membersRes && membersRes.data.success) {
        totalMembers = membersRes.data.pagination?.total || 0;
        if (totalMembers === 0 && membersRes.data.data) {
          totalMembers = membersRes.data.data.length;
        }
        // Count active members
        if (membersRes.data.data) {
          activeMembers = membersRes.data.data.filter(m => m.isActive === true).length;
        }
      }

      // Get borrows stats
      let totalBorrows = 0;
      let activeBorrows = 0;
      let totalFines = 0;
      if (borrowsRes && borrowsRes.data.success) {
        const borrows = borrowsRes.data.data || [];
        totalBorrows = borrows.length;
        activeBorrows = borrows.filter(b => b.status === 'Borrowed' || b.status === 'Overdue').length;
        totalFines = borrows.reduce((sum, b) => sum + (b.fine || 0), 0);
      }

      console.log('📊 Stats fetched:', {
        totalBooks,
        totalMembers,
        activeMembers,
        totalBorrows,
        activeBorrows,
        totalFines
      });

      setStats({
        totalBooks,
        totalMembers,
        activeMembers: activeMembers || totalMembers,
        totalBorrows,
        activeBorrows,
        totalFines,
        satisfactionRate: 98
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  // ===== SERVICES DATA =====
  const services = [
    {
      id: 'borrow',
      category: 'Books',
      icon: BookMarked,
      title: 'Amaahda Buugaagta',
      titleEn: 'Book Borrowing',
      description: 'Ka faa\'idayso buugaagta maktabadda muddo 14 maalmood ah. Waxaad qaadan kartaa ilaa 5 buug markiiba.',
      descriptionEn: 'Borrow books from the library for 14 days. You can borrow up to 5 books at a time.',
      color: colors.primary,
      features: ['14 Days Borrow Period', 'Up to 5 Books', 'Easy Return', 'Online Renewal'],
      icon: BookMarked,
      fullDescription: 'Our book borrowing service allows you to take books home for 14 days. You can borrow up to 5 books at a time. Renew online if you need more time. Late returns incur a small fine of $0.50 per day.'
    },
    {
      id: 'return',
      category: 'Books',
      icon: CheckCircle,
      title: 'Soo Celinta Buugaagta',
      titleEn: 'Book Returning',
      description: 'Soo celi buugaagta waqtiga loo qabtay si aad uga fogaato deyn maalmeed ah.',
      descriptionEn: 'Return books on time to avoid daily fines.',
      color: '#48BB78',
      features: ['On-time Returns', 'Flexible Hours', 'Quick Process', 'No Queue'],
      icon: CheckCircle,
      fullDescription: 'Return your borrowed books on time to avoid fines. Our return process is quick and efficient with no queues. You can return books during library hours or use our after-hours return box.'
    },
    {
      id: 'fine',
      category: 'Books',
      icon: DollarSign,
      title: 'Deynta iyo Bixinta',
      titleEn: 'Fine Management',
      description: 'Bixi deynta si aad u soo celiso adeegga buugaagta. $0.50 maalintii haddii aad daahiso.',
      descriptionEn: 'Pay fines to restore borrowing privileges. $0.50 per day if overdue.',
      color: '#FC8181',
      features: ['$0.50/day Overdue', 'Online Payment', 'Clear History', 'Instant Update'],
      icon: DollarSign,
      fullDescription: 'Fines are charged at $0.50 per day for overdue books. You can pay fines online through our payment system. Once paid, your borrowing privileges are instantly restored.'
    },
    {
      id: 'reservation',
      category: 'Books',
      icon: Calendar,
      title: 'Reservation',
      titleEn: 'Book Reservation',
      description: 'Reserve buug aan la heli karin waqti hadda. Waxaa lagugu ogeysiin doonaa marka la helo.',
      descriptionEn: 'Reserve books that are currently unavailable. You will be notified when available.',
      color: '#4299E1',
      features: ['Hold Books', 'Priority Queue', 'Email Notification', '3 Days Hold'],
      icon: Calendar,
      fullDescription: 'Reserve books that are currently checked out. You will be placed in a priority queue and notified via email when the book becomes available. Your hold will last for 3 days.'
    },
    {
      id: 'digital',
      category: 'Digital',
      icon: Globe,
      title: 'Maktabadda Dijitaalka',
      titleEn: 'Digital Library',
      description: 'Hel buugaag dijitaal ah, warbixinno, iyo ilo kale oo khadka ah 24/7.',
      descriptionEn: 'Access digital books, reports, and other online resources 24/7.',
      color: '#9F7AEA',
      features: ['24/7 Access', 'E-books', 'Online Journals', 'Research Tools'],
      icon: Globe,
      fullDescription: 'Our digital library gives you 24/7 access to thousands of e-books, online journals, and research tools. Access from anywhere using your library membership credentials.'
    },
    {
      id: 'reading',
      category: 'Facilities',
      icon: Library,
      title: 'Aqalka Akhrinta',
      titleEn: 'Reading Room',
      description: 'Aqal akhris oo deggan oo leh jawi ku habboon waxbarashada iyo cilmi-baarista.',
      descriptionEn: 'Quiet reading room with a comfortable environment for studying and research.',
      color: '#48BB78',
      features: ['Quiet Space', 'Free Wi-Fi', 'Comfortable Seating', 'Natural Light'],
      icon: Library,
      fullDescription: 'Our reading room provides a quiet and comfortable environment for studying and research. Features include free high-speed Wi-Fi, comfortable seating, and plenty of natural light.'
    },
    {
      id: 'research',
      category: 'Research',
      icon: FileText,
      title: 'Cilmi-baaris iyo Warbixinno',
      titleEn: 'Research & Reports',
      description: 'Hel warbixinno, tirakoob, iyo ilo cilmi-baaris oo ku saabsan dhinacyo kala duwan.',
      descriptionEn: 'Access reports, statistics, and research resources on various topics.',
      color: '#ED8936',
      features: ['Reports', 'Statistics', 'Research Papers', 'Data Analysis'],
      icon: FileText,
      fullDescription: 'Access a wide range of reports, statistics, and research papers on various topics. Our collection includes academic journals, industry reports, and government publications.'
    },
    {
      id: 'membership',
      category: 'Membership',
      icon: UserPlus,
      title: 'Xubinnimada',
      titleEn: 'Membership',
      description: 'Ku biir maktabadda oo hel dhammaan adeegyada. Xubinnimadu waa bilaash.',
      descriptionEn: 'Join the library and access all services. Membership is free.',
      color: '#F6AD55',
      features: ['Free Registration', 'Full Access', 'Yearly Renewal', 'Special Events'],
      icon: UserPlus,
      fullDescription: 'Join our library community for free! Membership gives you full access to all our services including borrowing, digital resources, and special events. Renew your membership annually.'
    },
    {
      id: 'events',
      category: 'Events',
      icon: Users,
      title: 'Dhacdooyinka iyo Barashada',
      titleEn: 'Events & Learning',
      description: 'Ka qayb gal dhacdooyin, aqoon-is-weydaarsiyo, iyo tababaro maktabadda.',
      descriptionEn: 'Participate in events, workshops, and training sessions at the library.',
      color: '#F6AD55',
      features: ['Workshops', 'Seminars', 'Book Clubs', 'Author Talks'],
      icon: Users,
      fullDescription: 'Participate in our regular events including workshops, seminars, book clubs, and author talks. All events are free for library members.'
    },
    {
      id: 'printing',
      category: 'Facilities',
      icon: Printer,
      title: 'Daabacaadda iyo Scan-ka',
      titleEn: 'Printing & Scanning',
      description: 'Adeeg daabacaad iyo scan oo tayo leh oo loogu talagalay ardayda iyo shaqaalaha.',
      descriptionEn: 'High-quality printing and scanning services for students and staff.',
      color: '#E53E3E',
      features: ['Color Printing', 'Scanning', 'Document Copy', 'Affordable Rates'],
      icon: Printer,
      fullDescription: 'High-quality printing and scanning services available for students and staff. Color printing, document scanning, and photocopying at affordable rates.'
    }
  ];

  const categories = ['all', ...new Set(services.map(s => s.category))];
  const filteredServices = activeTab === 'all' 
    ? services 
    : services.filter(s => s.category === activeTab);

  // Open modal with service details
  const openModal = (service) => {
    setSelectedService(service);
    setShowModal(true);
    document.body.style.overflow = 'hidden';
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    document.body.style.overflow = 'auto';
  };

  // Display stats from backend
  const displayStats = [
    { 
      number: loading ? '...' : stats.totalBooks > 0 ? `${stats.totalBooks}+` : '0', 
      label: 'Books Available', 
      icon: BookOpen,
      value: stats.totalBooks
    },
    { 
      number: loading ? '...' : stats.activeMembers > 0 ? `${stats.activeMembers}+` : '0', 
      label: 'Active Members', 
      icon: Users,
      value: stats.activeMembers
    },
    { 
      number: loading ? '...' : stats.totalBorrows > 0 ? `${stats.totalBorrows}+` : '0', 
      label: 'Books Borrowed', 
      icon: BookMarked,
      value: stats.totalBorrows
    },
    { 
      number: loading ? '...' : `${stats.satisfactionRate}%`, 
      label: 'Satisfaction Rate', 
      icon: Star,
      value: stats.satisfactionRate
    }
  ];

  if (loading) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20 flex items-center justify-center`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading services...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20 pt-20`}>
      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* ===== HERO SECTION ===== */}
        <div 
          className="relative rounded-2xl overflow-hidden mb-10"
          style={{
            background: colors.primaryGradient
          }}
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/3"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full translate-y-1/2 -translate-x-1/4"></div>
          </div>
          
          <div className="relative px-6 py-12 md:py-16 md:px-10">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="text-white">
                <div className="inline-block mb-3 px-4 py-1 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
                  <span className="text-sm font-medium">Our Services</span>
                </div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3">
                  Adeegyada Maktabadda
                </h1>
                <p className="text-lg md:text-xl opacity-90 max-w-2xl">
                  Discover all the services we offer to make your library experience
                  better, easier, and more enjoyable.
                </p>
                <div className="flex flex-wrap gap-3 mt-6">
                  <Link
                    to="/members/new"
                    className="px-6 py-2.5 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.9)',
                      color: colors.primaryDark
                    }}
                  >
                    <UserPlus className="w-4 h-4" />
                    Join Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/books"
                    className="px-6 py-2.5 rounded-lg font-medium transition-all duration-300 hover:scale-105 flex items-center gap-2"
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      color: '#fff'
                    }}
                  >
                    <BookOpen className="w-4 h-4" />
                    Browse Books
                  </Link>
                </div>
              </div>

              <div className="hidden lg:block">
                <Library className="w-32 h-32 text-white/20" />
              </div>
            </div>
          </div>
        </div>

        {/* ===== STATS FROM BACKEND ===== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {displayStats.map((stat, index) => (
            <div
              key={index}
              className={`p-6 rounded-xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              }`}
              style={{
                boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
              }}
            >
              <stat.icon className="w-8 h-8 mx-auto mb-2" style={{ color: colors.primary }} />
              <p className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                {stat.number}
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* ===== CATEGORY TABS ===== */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveTab(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === category
                  ? 'text-white'
                  : isDarkMode
                    ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
              style={{
                background: activeTab === category ? colors.primaryGradient : undefined
              }}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* ===== SERVICES GRID ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className={`rounded-2xl overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl cursor-pointer ${
                isDarkMode ? 'bg-gray-800' : 'bg-white'
              }`}
              style={{
                boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                borderTop: `4px solid ${service.color}`
              }}
              onClick={() => openModal(service)}
            >
              <div className="p-6">
                {/* Icon & Category */}
                <div className="flex items-center justify-between mb-4">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: service.color + '20' }}
                  >
                    <service.icon className="w-7 h-7" style={{ color: service.color }} />
                  </div>
                  <span 
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ backgroundColor: service.color + '15', color: service.color }}
                  >
                    {service.category}
                  </span>
                </div>

                {/* Title & Description */}
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {service.title}
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {service.description}
                </p>

                {/* Features */}
                <div className="mt-4 space-y-1.5">
                  {service.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3.5 h-3.5" style={{ color: service.color }} />
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openModal(service);
                  }}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium transition-all duration-200 hover:scale-105"
                  style={{ color: service.color }}
                >
                  Learn More
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ===== WHY CHOOSE US ===== */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: colors.primary }}>
              Why Choose Us
            </span>
            <h2 className={`text-2xl md:text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Why Our Library is the Best Choice
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'Trusted & Reliable',
                description: 'We have been serving our community for over 10 years with excellence.'
              },
              {
                icon: Zap,
                title: 'Fast & Efficient',
                description: 'Quick borrowing and return processes with minimal wait time.'
              },
              {
                icon: Heart,
                title: 'Customer Focused',
                description: 'We put our members first and always strive to exceed expectations.'
              }
            ].map((item, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}
                style={{
                  boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
                }}
              >
                <div 
                  className="w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <item.icon className="w-8 h-8" style={{ color: colors.primary }} />
                </div>
                <h3 className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {item.title}
                </h3>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== CTA SECTION ===== */}
        <div 
          className="mt-12 rounded-2xl p-8 md:p-12 text-center"
          style={{
            background: colors.primaryGradient
          }}
        >
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Ready to Get Started?
            </h2>
            <p className="text-white/90 text-lg mb-6">
              Join our library community today and start exploring all the services we offer.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="px-8 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  color: colors.primaryDark
                }}
              >
                <UserPlus className="w-4 h-4 inline mr-2" />
                Register Now
              </Link>
              <Link
                to="/contact"
                className="px-8 py-3 rounded-lg font-medium transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  color: '#fff'
                }}
              >
                <MessageCircle className="w-4 h-4 inline mr-2" />
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ===== SERVICE DETAIL MODAL ===== */}
      {showModal && selectedService && (
        <div 
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          onClick={closeModal}
        >
          <div 
            className={`relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] ${
              isDarkMode ? 'bg-gray-800' : 'bg-white'
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{
              borderTop: `4px solid ${selectedService.color}`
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
                  className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: selectedService.color + '20' }}
                >
                  <selectedService.icon className="w-8 h-8" style={{ color: selectedService.color }} />
                </div>
                <div>
                  <span 
                    className="text-xs px-2 py-1 rounded-full"
                    style={{ backgroundColor: selectedService.color + '15', color: selectedService.color }}
                  >
                    {selectedService.category}
                  </span>
                  <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {selectedService.title}
                  </h2>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {selectedService.titleEn}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className={`p-4 rounded-xl mb-6 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {selectedService.fullDescription}
                </p>
              </div>

              {/* Features */}
              <div className="mb-6">
                <h4 className={`font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  Key Features
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {selectedService.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: selectedService.color }} />
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-6">
                <Link
                  to="/books"
                  className="px-6 py-2.5 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105"
                  style={{
                    background: colors.primaryGradient
                  }}
                >
                  Browse Books
                </Link>
                <Link
                  to="/register"
                  className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-300 hover:scale-105 ${
                    isDarkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <UserPlus className="w-4 h-4 inline mr-2" />
                  Join Now
                </Link>
                <button
                  onClick={closeModal}
                  className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-300 hover:scale-105 ${
                    isDarkMode 
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Close
                </button>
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

export default Services;