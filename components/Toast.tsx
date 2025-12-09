import React, { useEffect } from 'react';
import { X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  show: boolean;
  message: string;
  type?: ToastType;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ show, message, type = 'info', onClose }) => {
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [show, onClose]);

  if (!show) return null;

  const styles = {
    success: 'bg-neon-green/10 border-neon-green/40 text-neon-green',
    error: 'bg-neon-pink/10 border-neon-pink/40 text-neon-pink',
    info: 'bg-neon-cyan/10 border-neon-cyan/40 text-neon-cyan',
  }[type];

  return (
    <div className={`fixed top-6 right-6 z-[100] px-4 py-3 rounded-xl border backdrop-blur-md shadow-lg flex items-center gap-3 ${styles}`}>
      <span className="text-sm font-bold">{message}</span>
      <button onClick={onClose} className="p-1 rounded hover:bg-white/10">
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;

