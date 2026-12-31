import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-auto bg-[#FFFFFF] border border-[rgba(11,11,11,0.12)] px-4 py-3 flex items-center gap-3"
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#0B0B0B] shrink-0" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-[#0B0B0B] shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-[#0B0B0B] shrink-0" />}
            <span className="text-xs sm:text-sm text-[#0B0B0B] flex-1">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded-none text-[#595959] hover:text-[#0B0B0B] transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
