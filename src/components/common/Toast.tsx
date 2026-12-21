import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../../store/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-[340px] pointer-events-none">
      {toasts.map((toast) => {
        const style =
          toast.tone === 'lime'
            ? 'bg-[#C8F135] text-[#111315] border-[#B2DB20]'
            : toast.tone === 'error'
            ? 'bg-red-600 text-white border-red-700'
            : 'bg-[#111315] text-white border-[#2A2E35]';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border shadow-lg text-[13px] font-medium animate-slide-up ${style}`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : toast.tone === 'lime' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-[#C8F135]" />
            )}
            <span>{toast.text}</span>
          </div>
        );
      })}
    </div>
  );
};
