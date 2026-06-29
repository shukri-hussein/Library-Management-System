import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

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
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info
  };

  const Icon = icons[type] || Info;

  const colors = {
    success: { bg: 'bg-green-500/10', border: 'border-green-500', text: 'text-green-500', icon: '#48BB78' },
    error: { bg: 'bg-red-500/10', border: 'border-red-500', text: 'text-red-500', icon: '#FC8181' },
    warning: { bg: 'bg-yellow-500/10', border: 'border-yellow-500', text: 'text-yellow-500', icon: '#F6AD55' },
    info: { bg: 'bg-blue-500/10', border: 'border-blue-500', text: 'text-blue-500', icon: '#4299E1' }
  };

  const style = colors[type] || colors.info;

  return (
    <div className="fixed top-24 right-4 z-[9999] max-w-sm w-full animate-slideInRight">
      <div className={`p-4 rounded-xl border ${style.bg} ${style.border} backdrop-blur-sm shadow-2xl`} style={{ backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <Icon className="w-5 h-5" style={{ color: style.icon }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium ${style.text}`}>{message}</p>
          </div>
          <button onClick={() => { setIsVisible(false); if (onClose) setTimeout(onClose, 300); }} className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 w-full h-1 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-300" style={{ width: '100%', backgroundColor: style.icon, animation: `shrink ${duration}ms linear forwards` }} />
        </div>
      </div>
      <style>{`
        @keyframes slideInRight { from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes shrink { from { width: 100%; } to { width: 0%; } }
        .animate-slideInRight { animation: slideInRight 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default Toast;