import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Save,
  X,
  AlertCircle,
  Loader,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  CheckCircle,
  Users,
  BookOpen,
  BarChart3,
  BookMarked,
  FileText,
  Menu,
  LogOut,
  UserPlus,
  UserCheck
} from 'lucide-react';

const AdminMemberEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    memberType: 'Student',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: ''
    },
    gender: '',
    dateOfBirth: '',
    isActive: true
  });

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
  };

  useEffect(() => {
    fetchMember();
  }, [id]);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsDarkMode(localStorage.getItem('theme') === 'dark');
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchMember = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.get(`http://localhost:5000/api/members/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const member = response.data.data;
        setFormData({
          firstName: member.firstName || '',
          lastName: member.lastName || '',
          email: member.email || '',
          phone: member.phone || '',
          memberType: member.memberType || 'Student',
          address: {
            street: member.address?.street || '',
            city: member.address?.city || '',
            state: member.address?.state || '',
            zipCode: member.address?.zipCode || ''
          },
          gender: member.gender || '',
          dateOfBirth: member.dateOfBirth?.split('T')[0] || '',
          isActive: member.isActive !== undefined ? member.isActive : true
        });
      }
    } catch (error) {
      console.error('Error fetching member:', error);
      setError('Failed to load member details.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      setError('Please fill in all required fields');
      setSaving(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.put(`http://localhost:5000/api/members/${id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/dashboard/members');
        }, 1500);
      }
    } catch (error) {
      console.error('Error updating member:', error);
      setError(error.response?.data?.message || 'Failed to update member. Please try again.');
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-[calc(100vh-200px)] ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin mx-auto" style={{ color: colors.primary }} />
          <p className={`mt-4 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Loading member details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-2xl lg:relative lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ background: colors.primaryGradient }}><BookOpen className="w-5 h-5 text-white" /></div>
                <div><h1 className="text-lg font-bold" style={{ color: isDarkMode ? '#fff' : colors.primary }}>Maktabad</h1><p className="text-xs" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>Admin Panel</p></div>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"><X className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
            </div>
          </div>
          <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg" style={{ background: colors.primaryGradient }}>{user?.name?.charAt(0).toUpperCase() || 'A'}</div>
              <div className="flex-1 min-w-0"><p className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{user?.name || 'Admin'}</p><p className="text-xs truncate" style={{ color: isDarkMode ? '#a0aec0' : '#718096' }}>{user?.email || 'admin@library.com'}</p><span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-medium mt-1" style={{ backgroundColor: colors.primary + '20', color: colors.primary }}>{user?.role?.toUpperCase() || 'ADMIN'}</span></div>
            </div>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navItems.map((item, index) => (
              <button key={index} onClick={() => navigate(item.path)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${item.path === '/dashboard/members' ? 'bg-orange-500/10 text-orange-500' : isDarkMode ? 'text-gray-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'}`}>
                <item.icon className="w-4 h-4" style={{ color: item.path === '/dashboard/members' ? colors.primary : undefined }} /><span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
          <div className={`p-3 border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm text-red-500 hover:bg-red-500/10"><LogOut className="w-4 h-4" /> Logout</button>
          </div>
        </div>
      </aside>

      {isSidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={() => setIsSidebarOpen(false)} />}

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        <header className={`sticky top-0 z-30 px-6 py-4 border-b ${isDarkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} backdrop-blur-sm`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-lg lg:hidden hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><Menu className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              <button onClick={() => navigate('/dashboard/members')} className={`p-2 rounded-lg transition-all duration-200 hover:scale-105 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}><ArrowLeft className="w-5 h-5" style={{ color: isDarkMode ? '#fff' : '#4a5568' }} /></button>
              <div><h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Edit Member</h1><p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Update member information</p></div>
            </div>
          </div>
        </header>

        <div className="p-6">
          <div className="max-w-3xl mx-auto">
            <div className={`rounded-2xl p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`} style={{ boxShadow: isDarkMode ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(0,0,0,0.08)' }}>
              {error && <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-xl flex items-start gap-2 text-red-500 text-sm"><AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>{error}</span></div>}
              {success && <div className="mb-4 p-4 bg-green-500/10 border border-green-500 rounded-xl flex items-start gap-2 text-green-500 text-sm"><CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" /><span>Member updated successfully! Redirecting...</span></div>}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>First Name <span className="text-red-500">*</span></label>
                    <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First name" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} required /></div>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Last Name <span className="text-red-500">*</span></label>
                    <div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last name" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} required /></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email <span className="text-red-500">*</span></label>
                    <div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="email@example.com" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} required /></div>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Phone <span className="text-red-500">*</span></label>
                    <div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+252 61 234 5678" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} required /></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Member Type</label>
                    <div className="relative"><Award className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><select name="memberType" value={formData.memberType} onChange={handleChange} className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'}`}><option value="Student">Student</option><option value="Staff">Staff</option><option value="Faculty">Faculty</option><option value="Regular">Regular</option></select></div>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Status</label>
                    <div className="relative"><UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><select name="isActive" value={formData.isActive} onChange={handleChange} className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'}`}><option value={true}>Active</option><option value={false}>Inactive</option></select></div>
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Address</label>
                  <div className="relative"><MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="text" name="address.street" value={formData.address.street} onChange={handleChange} placeholder="Street address" className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} /></div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div><label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>City</label><input type="text" name="address.city" value={formData.address.city} onChange={handleChange} placeholder="City" className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} /></div>
                  <div><label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>State</label><input type="text" name="address.state" value={formData.address.state} onChange={handleChange} placeholder="State" className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} /></div>
                  <div><label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Zip Code</label><input type="text" name="address.zipCode" value={formData.address.zipCode} onChange={handleChange} placeholder="Zip" className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400 border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 placeholder-gray-400 border-gray-300 focus:border-orange-500'}`} /></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Gender</label><select name="gender" value={formData.gender} onChange={handleChange} className={`w-full px-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'}`}><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                  <div><label className={`block text-sm font-medium mb-1.5 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Date of Birth</label><div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" /><input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-white border-gray-600 focus:border-orange-500' : 'bg-white text-gray-900 border-gray-300 focus:border-orange-500'}`} /></div></div>
                </div>

                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? '#4a5568' : '#e2e8f0' }}>
                  <button type="button" onClick={() => navigate('/dashboard/members')} className={`flex-1 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 px-4 py-2.5 rounded-xl text-white font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center gap-2 disabled:opacity-50" style={{ background: colors.primaryGradient }}>
                    {saving ? <><Loader className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Update Member</>}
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

export default AdminMemberEdit;