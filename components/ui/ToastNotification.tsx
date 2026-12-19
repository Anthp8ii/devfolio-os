import React, { useEffect, useState } from 'react';
import { CloseIcon, InfoIcon } from '../../constants';

interface ToastNotificationProps {
  message: string;
  onDismiss: () => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({ message, onDismiss }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true); // Trigger animation on mount
    const timer = setTimeout(() => {
      handleDismiss();
    }, 8000); // Auto-dismiss after 8 seconds

    return () => clearTimeout(timer);
  }, []);
  
  const handleDismiss = () => {
    setVisible(false);
    setTimeout(onDismiss, 300); // wait for animation to finish
  }

  return (
    <div className={`fixed bottom-6 right-6 z-[200] transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="flex items-start gap-4 max-w-sm bg-slate-800 text-white p-4 rounded-lg shadow-2xl border border-slate-700">
        <InfoIcon className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
        <p className="text-sm flex-grow">{message}</p>
        <button onClick={handleDismiss} className="p-1 rounded-full hover:bg-white/10 flex-shrink-0 -mt-1 -mr-1">
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;