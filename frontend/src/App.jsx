import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import { useToast } from './hooks/useToast';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import About from './pages/About';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Borrows from './pages/Borrows';
import BorrowDetail from './pages/BorrowDetail';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Help from './pages/Help';
import Dashboard from './pages/Dashboard/Dashboard';
import AdminBooks from './pages/Dashboard/AdminBooks';
import AdminBookAdd from './pages/Dashboard/AdminBookAdd';
import AdminBookEdit from './pages/Dashboard/AdminBookEdit';
import AdminBookCategories from './pages/Dashboard/AdminBookCategories';
import AdminBookPopular from './pages/Dashboard/AdminBookPopular';
import AdminMembers from './pages/Dashboard/AdminMembers';
import AdminMemberAdd from './pages/Dashboard/AdminMemberAdd';
import AdminMemberActive from './pages/Dashboard/AdminMemberActive';
import AdminBorrows from './pages/Dashboard/AdminBorrows';
import AdminBorrowsActive from './pages/Dashboard/AdminBorrowsActive';
import AdminBorrowsOverdue from './pages/Dashboard/AdminBorrowsOverdue';
import AdminBorrowsFines from './pages/Dashboard/AdminBorrowsFines';
import AdminMemberEdit from './pages/Dashboard/AdminMemberEdit';
import AdminContact from './pages/Dashboard/AdminContact';
import AdminReportsBooks from './pages/Dashboard/AdminReportsBooks';
import AdminReportsMembers from './pages/Dashboard/AdminReportsMembers';
import AdminReportsBorrows from './pages/Dashboard/AdminReportsBorrows';
import AdminReportsFines from './pages/Dashboard/AdminReportsFines';
import AdminAnalytics from './pages/Dashboard/AdminAnalytics';
import AdminSettings from './pages/Dashboard/AdminSettings';




function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { toasts, removeToast, showSuccess, showError } = useToast();

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setIsSidebarOpen(false);
    showSuccess('Logged out successfully! 👋');
  };

  const isAdmin = user?.role === 'admin' || user?.role === 'librarian';

  const ProtectedRoute = ({ children, adminOnly = false }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (adminOnly && !isAdmin) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  return (
    <BrowserRouter>
      <div className={`min-h-screen flex flex-col ${isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
        <Header 
          toggleDarkMode={toggleDarkMode}
          isDarkMode={isDarkMode}
          user={user}
          onLogout={handleLogout}
        />
        
        <main className="flex-1 pt-20 md:pt-24">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/help" element={<Help />} />
            <Route path="/books" element={<Books showError={showError} showSuccess={showSuccess} />} />
            <Route path="/books/:id" element={<BookDetail showError={showError} showSuccess={showSuccess} />} />
            
            <Route path="/login" element={
              user ? <Navigate to={isAdmin ? "/dashboard" : "/"} replace /> : 
              <Login setUser={setUser} showSuccess={showSuccess} showError={showError} />
            } />
            <Route path="/register" element={
              user ? <Navigate to="/" replace /> : 
              <Register setUser={setUser} showSuccess={showSuccess} showError={showError} />
            } />

            <Route path="/borrows" element={
              <ProtectedRoute>
                <Borrows showSuccess={showSuccess} showError={showError} />
              </ProtectedRoute>
            } />
            <Route path="/borrows/:id" element={
              <ProtectedRoute>
                <BorrowDetail showSuccess={showSuccess} showError={showError} />
              </ProtectedRoute>
            } />

            <Route path="/dashboard" element={
              <ProtectedRoute adminOnly>
                <Dashboard user={user} onLogout={handleLogout} />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/books" element={
              <ProtectedRoute adminOnly>
                <AdminBooks />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/books/add" element={
              <ProtectedRoute adminOnly>
                <AdminBookAdd />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/books/edit/:id" element={
              <ProtectedRoute adminOnly>
                <AdminBookEdit />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/books/categories" element={
              <ProtectedRoute adminOnly>
                <AdminBookCategories />
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/dashboard/books/popular" element={<AdminBookPopular />} />


            <Route path="/dashboard/members" element={<AdminMembers />} />
            <Route path="/dashboard/members/add" element={<AdminMemberAdd />} />
            <Route path="/dashboard/members/active" element={<AdminMemberActive />} />

            <Route path="/dashboard/borrows" element={<AdminBorrows />} />
            <Route path="/dashboard/borrows/active" element={<AdminBorrowsActive />} />
            <Route path="/dashboard/borrows/overdue" element={<AdminBorrowsOverdue />} />
            <Route path="/dashboard/borrows/fines" element={<AdminBorrowsFines />} />
            <Route path="/dashboard/members/edit/:id" element={<AdminMemberEdit />} />
           <Route path="/dashboard/reports/books" element={<AdminReportsBooks />} />
           <Route path="/dashboard/reports/members" element={<AdminReportsMembers />} />
           <Route path="/dashboard/reports/borrows" element={<AdminReportsBorrows />} />
           <Route path="/dashboard/reports/fines" element={<AdminReportsFines />} />
            <Route path="/dashboard/contact" element={<AdminContact /> } / >
            <Route path="/dashboard/analytics" element={<AdminAnalytics /> } / >
            <Route path="/dashboard/settings" element={<AdminSettings /> } / >




          </Routes>
        </main>

        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </div>
    </BrowserRouter>
  );
}

export default App;