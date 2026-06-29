import React, { useState } from 'react';
import { 
  HelpCircle, Search, MessageCircle, Phone, Mail, 
  BookOpen, Users, Clock, Award, Shield, ChevronDown,
  ChevronUp, CheckCircle, ArrowRight, Headphones,
  FileText, Video, Globe, Smartphone, Printer,
  AlertCircle, Star, ThumbsUp, ExternalLink, Calendar 
} from 'lucide-react';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  const colors = {
    primary: '#E67E22',
    primaryDark: '#D35400',
    primaryLight: '#F39C12',
    primaryGradient: 'linear-gradient(135deg, #E67E22, #D35400)',
    white: '#FFFFFF',
  };

  // FAQ Data
  const faqs = [
    {
      id: 1,
      category: 'Getting Started',
      question: 'How do I create a library account?',
      answer: 'You can create an account by clicking the "Register" button at the top right of the page. Fill in your personal details, create a password, and verify your email address. Once verified, you\'ll have full access to all library services.'
    },
    {
      id: 2,
      category: 'Getting Started',
      question: 'How do I borrow a book?',
      answer: 'Search for the book you want using the search bar. Click on the book title to view details, then click the "Borrow" button. You can borrow up to 5 books at a time for a period of 30 days.'
    },
    {
      id: 3,
      category: 'Getting Started',
      question: 'What are the library opening hours?',
      answer: 'Our physical library is open Monday to Friday from 8:00 AM to 8:00 PM, and Saturday from 9:00 AM to 5:00 PM. The digital library is available 24/7 through our website and mobile app.'
    },
    {
      id: 4,
      category: 'Borrowing & Returns',
      question: 'How do I return a book?',
      answer: 'You can return books at the library counter during opening hours. Alternatively, use the self-service return box located at the entrance. For online returns, contact our support team for assistance.'
    },
    {
      id: 5,
      category: 'Borrowing & Returns',
      question: 'Can I renew a borrowed book?',
      answer: 'Yes, you can renew your borrowed books online through your account dashboard. Each book can be renewed twice for an additional 15 days each, provided no one else has reserved it.'
    },
    {
      id: 6,
      category: 'Borrowing & Returns',
      question: 'What happens if I return a book late?',
      answer: 'Late returns incur a fine of $0.50 per day per book. You will receive reminders via email 3 days before the due date. Fines can be paid online or at the library counter.'
    },
    {
      id: 7,
      category: 'Account Management',
      question: 'How do I reset my password?',
      answer: 'Click on "Forgot Password" on the login page. Enter your registered email address, and we\'ll send you a link to reset your password. Follow the instructions in the email to create a new password.'
    },
    {
      id: 8,
      category: 'Account Management',
      question: 'How do I update my profile information?',
      answer: 'Go to your Profile page by clicking on your name in the top right corner. You can update your personal information, contact details, and preferences there.'
    },
    {
      id: 9,
      category: 'Digital Services',
      question: 'How do I access e-books?',
      answer: 'E-books are available through our digital library. Click on "E-books" in the main menu, browse the collection, and click "Read Online" or "Download" to access your chosen book.'
    },
    {
      id: 10,
      category: 'Digital Services',
      question: 'Is there a mobile app available?',
      answer: 'Yes, we have a mobile app available for both iOS and Android devices. Search for "Maktabad Library" in your app store, download, and log in with your library account credentials.'
    },
    {
      id: 11,
      category: 'Events & Programs',
      question: 'What events do you organize?',
      answer: 'We organize regular events including book readings, author visits, writing workshops, summer reading programs, and cultural exhibitions. Check our Events page for upcoming events.'
    },
    {
      id: 12,
      category: 'Events & Programs',
      question: 'How can I join a book club?',
      answer: 'Visit the Book Club section on our website and sign up for your preferred club. We have clubs for different genres and age groups. New members are always welcome!'
    }
  ];

  // Help Categories
  const helpCategories = [
    { icon: BookOpen, title: 'Getting Started', desc: 'Learn how to use the library' },
    { icon: FileText, title: 'Borrowing & Returns', desc: 'Manage your loans' },
    { icon: Users, title: 'Account Management', desc: 'Update your profile' },
    { icon: Globe, title: 'Digital Services', desc: 'E-books and online resources' },
    { icon: Calendar, title: 'Events & Programs', desc: 'Join library events' },
    { icon: Headphones, title: 'Technical Support', desc: 'Get help with issues' }
  ];

  // Contact Methods
  const contactMethods = [
    { icon: Phone, title: 'Call Us', desc: '+252 61 234 5678', action: 'Call Now' },
    { icon: Mail, title: 'Email Us', desc: 'support@maktabad.so', action: 'Send Email' },
    { icon: MessageCircle, title: 'Live Chat', desc: 'Available 24/7', action: 'Start Chat' },
    { icon: Video, title: 'Video Call', desc: 'Schedule a meeting', action: 'Book Now' }
  ];

  // Quick Tips
  const quickTips = [
    'Always carry your library card for borrowing',
    'Check your email for due date reminders',
    'Join our newsletter for updates on new books',
    'Follow us on social media for events',
    'Renew books online before they expire'
  ];

  // Filter FAQs based on search
  const filteredFaqs = searchQuery
    ? faqs.filter(faq => 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : faqs;

  // Group FAQs by category
  const groupedFaqs = filteredFaqs.reduce((groups, faq) => {
    if (!groups[faq.category]) {
      groups[faq.category] = [];
    }
    groups[faq.category].push(faq);
    return groups;
  }, {});

  return (
    <div className="min-h-screen bg-orange-50 dark:bg-gray-900 transition-colors duration-300">
      
      {/* ===== HERO SECTION ===== */}
      <div className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1200&h=400&fit=crop)',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600/80 to-orange-500/60 dark:from-gray-900/90 dark:to-gray-800/80"></div>
        </div>
        <div className="relative container mx-auto px-4 py-16 md:py-24 max-w-6xl">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
              <HelpCircle className="w-4 h-4 text-white" />
              <span className="text-white text-sm font-medium">Help Center</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-lg">
              How Can We <span className="text-orange-200">Help</span> You?
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto drop-shadow-md">
              Find answers to frequently asked questions and get support from our team
            </p>

            {/* Search Box */}
            <div className="max-w-2xl mx-auto mt-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for help topics, questions, or keywords..."
                  className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/95 dark:bg-gray-800/95 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 border-2 border-orange-400/50 dark:border-orange-500/50 focus:border-orange-500 dark:focus:border-orange-400 focus:outline-none shadow-lg backdrop-blur-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== QUICK HELP CATEGORIES ===== */}
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {helpCategories.map((category, index) => (
            <div 
              key={index}
              className="group bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-orange-200 dark:border-orange-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
            >
              <div 
                className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-300 group-hover:scale-110"
                style={{ backgroundColor: colors.primary + '15' }}
              >
                <category.icon className="w-5 h-5" style={{ color: colors.primary }} />
              </div>
              <h4 className="text-sm font-bold text-gray-800 dark:text-white">
                {category.title}
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {category.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ===== FAQ SECTION ===== */}
      <div className="bg-white dark:bg-gray-800 py-16 border-y border-orange-200 dark:border-orange-800">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Frequently Asked <span style={{ color: colors.primary }}>Questions</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Find quick answers to the most common questions about our library services
            </p>
          </div>

          {Object.keys(groupedFaqs).length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No results found for "{searchQuery}"</p>
            </div>
          ) : (
            <div className="space-y-8">
              {Object.entries(groupedFaqs).map(([category, faqs]) => (
                <div key={category}>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5" style={{ color: colors.primary }} />
                    {category}
                  </h3>
                  <div className="space-y-3">
                    {faqs.map((faq) => (
                      <div 
                        key={faq.id}
                        className="border border-orange-200 dark:border-orange-800 rounded-xl overflow-hidden transition-all duration-300"
                      >
                        <button
                          onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-orange-50 dark:hover:bg-white/5 transition-all duration-200"
                        >
                          <span className="font-medium text-gray-800 dark:text-white">
                            {faq.question}
                          </span>
                          {openFaq === faq.id ? (
                            <ChevronUp className="w-5 h-5 flex-shrink-0" style={{ color: colors.primary }} />
                          ) : (
                            <ChevronDown className="w-5 h-5 flex-shrink-0" style={{ color: colors.primary }} />
                          )}
                        </button>
                        <div 
                          className={`overflow-hidden transition-all duration-300 ${
                            openFaq === faq.id ? 'max-h-96' : 'max-h-0'
                          }`}
                        >
                          <div className="px-6 pb-4 text-gray-600 dark:text-gray-400">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===== QUICK TIPS ===== */}
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="bg-gradient-to-br from-orange-100 to-orange-200 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 border border-orange-200 dark:border-orange-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-orange-500/20 px-3 py-1 rounded-full mb-4">
                <Star className="w-4 h-4" style={{ color: colors.primary }} />
                <span className="text-sm font-medium" style={{ color: colors.primary }}>Quick Tips</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Helpful <span style={{ color: colors.primary }}>Tips</span>
              </h3>
              <ul className="space-y-3">
                {quickTips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: colors.primary }} />
                    <span className="text-gray-600 dark:text-gray-400">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-center">
              <div className="w-48 h-48 rounded-full bg-orange-500/10 flex items-center justify-center">
                <ThumbsUp className="w-24 h-24" style={{ color: colors.primary }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== CONTACT SECTION ===== */}
      <div className="bg-white dark:bg-gray-800 py-16 border-y border-orange-200 dark:border-orange-800">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
              Still Need <span style={{ color: colors.primary }}>Help?</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Our support team is here to assist you. Choose your preferred contact method
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {contactMethods.map((method, index) => (
              <div 
                key={index}
                className="group text-center p-6 rounded-xl border border-orange-200 dark:border-orange-800 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <div 
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-300 group-hover:scale-110"
                  style={{ backgroundColor: colors.primary + '15' }}
                >
                  <method.icon className="w-6 h-6" style={{ color: colors.primary }} />
                </div>
                <h4 className="font-bold text-gray-800 dark:text-white">{method.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{method.desc}</p>
                <button className="mt-3 text-sm font-medium flex items-center justify-center gap-1 transition-all duration-300 group-hover:gap-2" style={{ color: colors.primary }}>
                  {method.action}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center text-gray-600 dark:text-gray-400 border-t border-orange-200 dark:border-orange-800 pt-8">
          <p className="text-sm">
            © 2024 Maktabad Library System. All rights reserved.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Help;