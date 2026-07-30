"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useUiStore } from "@/store/ui-store";
import { CheckCircle2, Info, XCircle } from "lucide-react";

export function Toaster() {
  const { toasts, removeToast } = useUiStore();

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[999] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onAnimationComplete={() => {
              setTimeout(() => removeToast(toast.id), 2800);
            }}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/10 bg-neutral-900/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-xl"
          >
            {toast.variant === "success" && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {toast.variant === "error" && <XCircle className="h-4 w-4 text-red-400" />}
            {(!toast.variant || toast.variant === "info") && <Info className="h-4 w-4 text-sky-400" />}
            <span>{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
