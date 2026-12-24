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
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="pointer-events-auto glass-panel-bright rounded-xl px-4 py-3 flex items-center gap-3 shadow-2xl"
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#B6FF00] shrink-0" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-[#FF5500] shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
            <span className="text-xs sm:text-sm text-zinc-100 flex-1">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-zinc-500 hover:text-white transition-colors"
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
