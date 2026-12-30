import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      className="fixed top-[74px] left-3 right-3 sm:top-auto sm:bottom-5 sm:left-5 sm:right-auto z-[120] flex flex-col gap-2.5 sm:max-w-sm sm:w-[calc(100%-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#c7b7a3]/40 bg-[#561c24] px-4 py-3.5 text-[#E8d8c4] shadow-2xl shadow-[#561c24]/30"
          >
            {toast.variant === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E8d8c4]" />
            ) : toast.variant === 'error' ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c7b7a3]" />
            ) : (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#c7b7a3]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#c7b7a3] leading-snug">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-[#c7b7a3] transition hover:bg-[#6d2932] hover:text-[#E8d8c4]"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
