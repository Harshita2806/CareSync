import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
      />

      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-soft)'
        }}
        className={`relative w-full ${maxWidth} rounded-[28px] border shadow-2xl z-10 overflow-hidden transform transition-all duration-300 my-8`}
      >
        <div
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-soft)'
          }}
          className="flex items-center justify-between px-6 py-4 border-b"
        >
          <div>
            <h3 className="text-lg font-serif font-bold" style={{ color: 'var(--text-main)' }}>
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ color: 'var(--text-muted)' }}
            className="p-1.5 rounded-full hover:opacity-75 transition-opacity"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
