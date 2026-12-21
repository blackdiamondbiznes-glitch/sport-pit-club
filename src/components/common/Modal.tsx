import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  drawer?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  drawer = false,
}) => {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  if (drawer) {
    return (
      <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
        <div
          className="fixed inset-0 bg-[#111315]/55 backdrop-blur-[2px] animate-fade-in"
          onClick={onClose}
        />
        <div className="relative z-10 w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col animate-slide-right border-l border-[#E5E4DF]">
          {(title || subtitle) && (
            <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E5E4DF] shrink-0">
              <div className="min-w-0">
                {title && <h2 className="font-display text-lg font-bold text-[#111315] leading-tight">{title}</h2>}
                {subtitle && <p className="text-xs text-[#5A5D63] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md text-[#5A5D63] hover:text-[#111315] hover:bg-[#F2F1EC] transition-colors shrink-0 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
          <div className="flex-1 overflow-y-auto thin-scroll">{children}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-[#111315]/60 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${SIZE_CLASSES[size]} bg-white rounded-t-2xl sm:rounded-xl border border-[#E5E4DF] shadow-2xl max-h-[92vh] flex flex-col animate-slide-up overflow-hidden`}
      >
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E5E4DF] shrink-0 bg-white">
            <div className="min-w-0">
              {title && <h2 className="font-display text-lg sm:text-xl font-bold text-[#111315] leading-tight">{title}</h2>}
              {subtitle && <p className="text-xs text-[#5A5D63] mt-0.5">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-[#5A5D63] hover:text-[#111315] hover:bg-[#F2F1EC] transition-colors shrink-0 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto thin-scroll">{children}</div>
      </div>
    </div>
  );
};
