import React from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ open, title, description, confirmText = 'CONFIRMAR', cancelText = 'CANCELAR', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-obsidian border border-glass-border rounded-2xl p-6 w-full max-w-sm">
        <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
        {description && <p className="text-xs text-slate-400 mb-6">{description}</p>}
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-lg border border-white/10 text-slate-400 hover:bg-white/5 transition-colors font-bold text-xs">{cancelText}</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-lg bg-neon-cyan text-black hover:bg-neon-cyan/90 transition-colors font-bold text-xs">{confirmText}</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;

