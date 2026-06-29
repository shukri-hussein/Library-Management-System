import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Library,
  BookMarked,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Search,
  Star,
  Calendar,
  UserPlus,
  BarChart3,
  Book,
  Award,
  Shield,
  Zap,
  Heart,
  Sparkles,
  Phone,
  Info
} from 'lucide-react';
import Footer from '../components/Footer';
import Contact from './Contact';
import About from './About';


const Home = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
  };

  return (
    <div>

    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-500 -mt-20">
      
      {/* ===== DARK MODE TOGGLE ===== */}


      {/* ===== MAIN CONTENT ===== */}
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        
        {/* ===== HERO SECTION ===== */}
        <div className="relative mb-16 rounded-3xl overflow-hidden shadow-2xl h-[500px] group">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
            style={{
              backgroundImage: 'url(https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=500&fit=crop)',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-700/80 via-orange-600/70 to-orange-500/60 dark:from-gray-900/90 dark:via-gray-800/85 dark:to-gray-900/90"></div>
          </div>

          <div className="relative flex items-center justify-center h-full px-6">
            <div className="text-center max-w-4xl">
              <div className="inline-block mb-4 px-5 py-1.5 bg-white/20 backdrop-blur-sm rounded-full border border-white/30 animate-pulse">
                <span className="text-white/90 text-sm font-medium tracking-wide">
                  📚 Library Management System
                </span>
              </div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 drop-shadow-2xl leading-tight">
                Welcome to
                <span className="block text-orange-200 dark:text-orange-300 drop-shadow-lg">
                  Library
                </span>
              </h1>
              
              <p className="text-lg md:text-xl lg:text-2xl text-white/90 max-w-2xl mx-auto drop-shadow-lg mb-8 leading-relaxed">
                Discover, borrow, and manage your favorite books effortlessly.
                Your digital library companion for modern reading experience.
              </p>

              {/* ===== SEARCH BAR ===== */}
              <div className="max-w-2xl mx-auto mb-8 px-2">
                <div className="relative group">
                  <input
                    type="text"
                    placeholder="Search for books, authors, or genres..."
                    className="w-full px-6 py-4 pl-14 rounded-full bg-white/95 dark:bg-gray-800/95 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 border-2 border-white/30 dark:border-gray-600/50 focus:border-orange-500 dark:focus:border-orange-400 focus:outline-none shadow-xl backdrop-blur-sm transition-all duration-300 group-hover:shadow-2xl group-hover:scale-[1.01]"
                  />
                  <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-orange-500 dark:text-orange-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                  <button className="absolute right-2 top-1/2 transform -translate-y-1/2 px-5 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg">
                    Search
                  </button>
                </div>
              </div>

              {/* ===== BUTTONS ===== */}
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/books"
                  className="group px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-full shadow-lg transform hover:scale-105 hover:shadow-2xl transition-all duration-300 flex items-center gap-2"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/books"
                  className="px-8 py-3 bg-white/20 hover:bg-white/30 dark:bg-gray-700/50 dark:hover:bg-gray-700/70 backdrop-blur-sm text-white font-semibold rounded-full border-2 border-white/50 hover:border-white shadow-lg transform hover:scale-105 hover:shadow-2xl transition-all duration-300"
                >
                  Browse Library
                </Link>
              </div>

              {/* ===== DECORATIVE DOTS ===== */}
              <div className="flex justify-center gap-2 mt-6">
                <span className="w-2 h-2 rounded-full bg-white/40"></span>
                <span className="w-2 h-2 rounded-full bg-white/60"></span>
                <span className="w-2 h-2 rounded-full bg-white/80"></span>
                <span className="w-2 h-2 rounded-full bg-white/60"></span>
                <span className="w-2 h-2 rounded-full bg-white/40"></span>
              </div>
            </div>
          </div>
        </div>

        {/* ===== STATS SECTION ===== */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Library, label: 'Books', value: '12,500+', color: colors.primary },
            { icon: Users, label: 'Members', value: '8,900+', color: '#4299E1' },
            { icon: BookMarked, label: 'Borrowed', value: '45,000+', color: '#48BB78' },
            { icon: Star, label: 'Rating', value: '4.8⭐', color: '#F6AD55' }
          ].map((stat, index) => (
            <div
              key={index}
              className={`p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                darkMode ? 'bg-gray-800' : 'bg-white'
              }`}
              style={{
                boxShadow: darkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                borderBottom: `3px solid ${stat.color}`
              }}
            >
              <stat.icon className="w-8 h-8 mx-auto mb-2" style={{ color: stat.color }} />
              <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {stat.value}
              </p>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* ===== FEATURES SECTION ===== */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: colors.primary }}>
              Features
            </span>
            <h2 className={`text-2xl md:text-3xl font-bold mt-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Why Choose Our Library
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BookOpen,
                title: 'Vast Collection',
                description: 'Access thousands of books across various genres and categories.'
              },
              {
                icon: Shield,
                title: 'Easy Management',
                description: 'Borrow, return, and manage books with just a few clicks.'
              },
              {
                icon: Zap,
                title: 'Smart Tracking',
                description: 'Track borrowed books, due dates, and manage fines efficiently.'
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                }`}
                style={{
                  boxShadow: darkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)',
                  borderTop: `3px solid ${colors.primary}`
                }}
              >
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: colors.primary + '20' }}
                >
                  <feature.icon className="w-7 h-7" style={{ color: colors.primary }} />
                </div>
                <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                  {feature.title}
                </h3>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== QUICK LINKS ===== */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { icon: BookOpen, label: 'Books', path: '/books', color: colors.primary },
            { icon: Users, label: 'Members', path: '/members', color: '#4299E1' },
            { icon: BookMarked, label: 'Borrows', path: '/borrows', color: '#48BB78' },
            { icon: Info, label: 'About', path: '/about', color: '#9F7AEA' },
            { icon: Shield, label: 'Services', path: '/services', color: '#F6AD55' },
            { icon: Phone, label: 'Contact', path: '/contact', color: '#FC8181' }
          ].map((link, index) => (
            <Link
              key={index}
              to={link.path}
              className={`group p-4 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                darkMode ? 'bg-gray-800' : 'bg-white'
              }`}
              style={{
                boxShadow: darkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
              }}
            >
              <div 
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center transition-all duration-300 group-hover:scale-110"
                style={{ backgroundColor: link.color + '20' }}
              >
                <link.icon className="w-6 h-6" style={{ color: link.color }} />
              </div>
              <p className={`text-xs font-medium mt-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {link.label}
              </p>
            </Link>
          ))}
        </div>

        {/* ===== CTA SECTION ===== */}
{/* ===== CTA SECTION - MODERN GLASS ===== */}
<div 
  className="mt-12 rounded-3xl p-10 md:p-14 text-center relative overflow-hidden"
  style={{
    background: darkMode 
      ? 'rgba(26, 26, 46, 0.8)' 
      : 'rgba(255, 255, 255, 0.8)',
    backdropFilter: 'blur(20px)',
    border: `1px solid ${colors.primary}30`,
    boxShadow: `0 8px 32px ${darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.1)'}`
  }}
>
  <div className="absolute top-0 right-0 w-64 h-64 rounded-full" style={{ 
    background: `radial-gradient(circle, ${colors.primary}10, transparent 70%)`,
    transform: 'translate(30%, -30%)'
  }}></div>
  <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full" style={{ 
    background: `radial-gradient(circle, ${colors.primaryLight}10, transparent 70%)`,
    transform: 'translate(-30%, 30%)'
  }}></div>

  <div className="relative max-w-2xl mx-auto">
    <div className="flex justify-center gap-3 mb-4">
      <span className="w-12 h-1 rounded-full" style={{ backgroundColor: colors.primary }}></span>
      <span className="w-12 h-1 rounded-full" style={{ backgroundColor: colors.primaryLight }}></span>
      <span className="w-12 h-1 rounded-full" style={{ backgroundColor: colors.primaryDark }}></span>
    </div>
    <h2 className={`text-2xl md:text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
      Begin Your Adventure
    </h2>
    <p className={`text-base mt-3 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
      Join our library community and unlock a world of knowledge.
    </p>
    <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
      <Link
        to="/register"
        className="group px-8 py-3 rounded-xl text-white font-semibold transition-all duration-300 hover:scale-105 hover:shadow-xl flex items-center gap-2"
        style={{
          background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`,
          boxShadow: `0 4px 20px ${colors.primary}40`
        }}
      >
        <UserPlus className="w-5 h-5" />
        Get Started
        <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
      <Link
        to="/books"
        className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 flex items-center gap-2 ${
          darkMode 
            ? 'text-gray-300 hover:text-white hover:bg-white/5' 
            : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
        }`}
        style={{
          border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}`
        }}
      >
        <BookOpen className="w-5 h-5" />
        Explore
      </Link>
    </div>
  </div>
</div>
        {/* ===== FOOTER SPACER ===== */}
        <div className="mt-8 text-center text-xs" style={{ color: darkMode ? '#4a5568' : '#cbd5e0' }}>
          <p>© {new Date().getFullYear()} Maktabad. All rights reserved.</p>
        </div>
      </div>
    </div>
    <About />
    <Contact />
    <Footer />
    </div>

  );
};

export default Home;