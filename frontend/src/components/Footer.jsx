import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Mail,
  Phone,
  MapPin,
  Heart,
  ArrowRight,
  Clock,
  Globe
} from 'lucide-react';

const Footer = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Books', path: '/books' },
    { name: 'Borrows', path: '/borrows' },
    { name: 'About', path: '/about' },
    { name: 'Services', path: '/services' },
    { name: 'Contact', path: '/contact' },
    { name: 'Help', path: '/help' }
  ];

  const serviceLinks = [
    { name: 'Borrow Books', path: '/borrows/new' },
    { name: 'Return Books', path: '/borrows' },
    { name: 'Reserve Books', path: '/services' },
    { name: 'Digital Library', path: '/services' },
    { name: 'Membership', path: '/register' },
    { name: 'Reading Room', path: '/services' }
  ];

  const contactInfo = [
    { icon: MapPin, text: '123 Library Street, Mogadishu, Somalia' },
    { icon: Phone, text: '+252 61 234 5678' },
    { icon: Mail, text: 'info@library.com' },
    { icon: Clock, text: 'Mon-Fri: 8:00 AM - 6:00 PM' }
  ];

  return (
    <footer 
      className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-900'} text-gray-300`}
      style={{
        borderTop: `3px solid ${colors.primary}`
      }}
    >
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

          {/* Column 1 - Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div 
                className="p-2 rounded-lg transition-all duration-300 group-hover:scale-110"
                style={{
                  background: colors.primaryGradient,
                  boxShadow: `0 2px 12px ${colors.primary}40`
                }}
              >
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Maktabad
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Your digital library companion for modern reading experience. 
              Discover, borrow, and manage your favorite books effortlessly.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Heart className="w-4 h-4" style={{ color: colors.primary }} />
              <span>Made with love for readers</span>
            </div>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-all duration-200 flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all duration-200" style={{ color: colors.primary }} />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 - Services */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Services</h3>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-all duration-200 flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all duration-200" style={{ color: colors.primary }} />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 - Contact */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Contact Info</h3>
            <ul className="space-y-3">
              {contactInfo.map((info, index) => (
                <li key={index} className="flex items-start gap-3 text-sm text-gray-400">
                  <info.icon className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.primary }} />
                  <span>{info.text}</span>
                </li>
              ))}
            </ul>

            {/* Connect with us - No Social Icons */}
            <div className="mt-4">
              <h4 className="text-white font-medium text-sm mb-3">Connect With Us</h4>
              <div className="flex flex-col gap-2">
                <Link 
                  to="/contact" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" style={{ color: colors.primary }} />
                  Email Us
                </Link>
                <Link 
                  to="/contact" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2"
                >
                  <Phone className="w-4 h-4" style={{ color: colors.primary }} />
                  Call Us
                </Link>
                <Link 
                  to="/contact" 
                  className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2"
                >
                  <Globe className="w-4 h-4" style={{ color: colors.primary }} />
                  Visit Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className={`border-t ${isDarkMode ? 'border-gray-800' : 'border-gray-800'}`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-sm">
            <p className="text-gray-400">
              &copy; {currentYear} <span className="font-medium text-white">Maktabad</span>. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span className="w-px h-4 bg-gray-700"></span>
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
              <span className="w-px h-4 bg-gray-700"></span>
              <Link to="/help" className="text-gray-400 hover:text-white transition-colors">
                Help Center
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Back to Top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-6 right-6 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-2xl z-40"
        style={{
          background: colors.primaryGradient,
          boxShadow: `0 4px 20px ${colors.primary}40`
        }}
        aria-label="Back to top"
      >
        <ArrowRight className="w-5 h-5 text-white transform -rotate-90" />
      </button>
    </footer>
  );
};

export default Footer;