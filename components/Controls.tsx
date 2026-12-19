"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { motion } from "framer-motion";
import { useLayoutEffect, useRef } from "react";

export function Arrows({ name, move, first, last }: {
  name: string; move: (step: number) => void; first?: boolean; last?: boolean;
}) {
  return (
    <div className="flex gap-2.5">
      {[-1, 1].map(step => (
        <motion.button key={step} type="button" className="circle" whileTap={{ scale: 0.92 }}
          disabled={step < 0 ? first : last}
          aria-label={(step < 0 ? "Previous " : "Next ") + name}
          onClick={() => move(step)}>
          {step < 0 ? <ArrowLeft size={20} /> : <ArrowRight size={20} />}
        </motion.button>
      ))}
    </div>
  );
}

export function Dialog({ children, label, close, className }: {
  children: React.ReactNode; label: string; close: () => void; className: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);
  return (
    <dialog ref={ref} className={className} data-lenis-prevent aria-label={label}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="dialog-body">
        <button type="button" className="circle close" onClick={close} aria-label="Close dialog"><X size={22} /></button>
        {children}
      </div>
    </dialog>
  );
}
