import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Library,
  Award,
  Heart,
  Target,
  Eye,
  Shield,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  CheckCircle
} from 'lucide-react';

const About = () => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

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
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} -mt-20`}>
      
      {/* ===== HERO SECTION ===== */}
      <div 
        className="relative pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${colors.primaryDark} 0%, ${colors.primary} 50%, ${colors.primaryLight} 100%)`
        }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white rounded-full translate-y-1/2 -translate-x-1/4"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>
        
        <div className="relative container mx-auto px-4 max-w-6xl text-center text-white">
          <div className="inline-block mb-4 px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full border border-white/30">
            <span className="text-sm font-medium">About Us</span>
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 drop-shadow-lg">
            Who We Are
          </h1>
          <p className="text-lg md:text-xl max-w-3xl mx-auto opacity-90">
            We are a modern library management system dedicated to connecting 
            people with knowledge, fostering learning, and building community.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* ===== OUR STORY ===== */}
        <div className={`mt-4 rounded-2xl overflow-hidden shadow-xl ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="grid md:grid-cols-2">
            <div className="p-8 md:p-10">
              <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: colors.primary }}>
                Our Story
              </span>
              <h2 className={`text-2xl md:text-3xl font-bold mt-2 ${
                isDarkMode ? 'text-white' : 'text-gray-800'
              }`}>
                A Journey of Knowledge
              </h2>
              <div className={`mt-4 space-y-3 text-sm leading-relaxed ${
                isDarkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                <p>
                  Our library management system was built to make knowledge accessible 
                  to everyone. We provide a comprehensive platform for managing books, 
                  members, and borrows efficiently.
                </p>
                <p>
                  We serve thousands of members with our extensive collection of 
                  books, digital resources, and innovative services. Our commitment to 
                  excellence has made us a trusted partner in education and research.
                </p>
                <p>
                  We continue to evolve, embracing new technologies while staying true 
                  to our core mission of connecting people with knowledge.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" style={{ color: colors.primary }} />
                  <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Modern Library System
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" style={{ color: colors.primary }} />
                  <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    Trusted by Many
                  </span>
                </div>
              </div>
            </div>
            <div 
              className="min-h-[300px] bg-cover bg-center"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=800&h=500&fit=crop)',
              }}
            ></div>
          </div>
        </div>

        {/* ===== MISSION & VISION ===== */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <div className={`p-8 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02] ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}
          style={{ borderLeft: `4px solid ${colors.primary}` }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: colors.primary + '20' }}>
              <Target className="w-6 h-6" style={{ color: colors.primary }} />
            </div>
            <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Our Mission
            </h3>
            <p className={`mt-2 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              To empower individuals and communities through easy access to knowledge, 
              fostering a love for reading and lifelong learning.
            </p>
          </div>

          <div className={`p-8 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.02] ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}
          style={{ borderLeft: `4px solid ${colors.primary}` }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: colors.primary + '20' }}>
              <Eye className="w-6 h-6" style={{ color: colors.primary }} />
            </div>
            <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Our Vision
            </h3>
            <p className={`mt-2 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              To be the leading library management system, setting the standard for 
              innovation, accessibility, and community engagement.
            </p>
          </div>
        </div>

        {/* ===== VALUES ===== */}
        <div className="mt-8">
          <div className="text-center mb-8">
            <span className="text-sm font-semibold uppercase tracking-wider" style={{ color: colors.primary }}>
              Our Values
            </span>
            <h2 className={`text-2xl md:text-3xl font-bold mt-2 ${
              isDarkMode ? 'text-white' : 'text-gray-800'
            }`}>
              What Drives Us
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, title: 'Knowledge', description: 'We believe in the power of knowledge to transform lives and communities.' },
              { icon: Users, title: 'Community', description: 'We foster a welcoming community where everyone can learn and grow together.' },
              { icon: Heart, title: 'Passion', description: 'We are passionate about reading, learning, and sharing knowledge.' },
              { icon: Shield, title: 'Integrity', description: 'We operate with honesty, transparency, and respect for all users.' }
            ].map((value, index) => (
              <div
                key={index}
                className={`p-6 rounded-2xl text-center transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  isDarkMode ? 'bg-gray-800' : 'bg-white'
                }`}
                style={{
                  boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)'
                }}
              >
                <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: colors.primary + '20' }}>
                  <value.icon className="w-7 h-7" style={{ color: colors.primary }} />
                </div>
                <h4 className={`font-bold mt-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                  {value.title}
                </h4>
                <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ===== CONTACT INFO ===== */}
        <div className={`mt-8 rounded-2xl p-8 shadow-xl ${
          isDarkMode ? 'bg-gray-800' : 'bg-white'
        }`}>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: colors.primary + '20' }}>
                <MapPin className="w-6 h-6" style={{ color: colors.primary }} />
              </div>
              <h4 className={`font-bold mt-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                Location
              </h4>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Mogadishu, Somalia
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: colors.primary + '20' }}>
                <Mail className="w-6 h-6" style={{ color: colors.primary }} />
              </div>
              <h4 className={`font-bold mt-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                Email Us
              </h4>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                info@library.com
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: colors.primary + '20' }}>
                <Phone className="w-6 h-6" style={{ color: colors.primary }} />
              </div>
              <h4 className={`font-bold mt-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                Call Us
              </h4>
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                +252 61 234 5678
              </p>
            </div>
          </div>
        </div>

        {/* ===== CTA ===== */}
        <div className="mt-8 text-center">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-8 py-3 text-white font-semibold rounded-full shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            style={{
              background: `linear-gradient(135deg, ${colors.primaryDark}, ${colors.primary})`
            }}
          >
            Get in Touch
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;