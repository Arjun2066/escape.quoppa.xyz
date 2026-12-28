import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

/** Centered dialog: traps focus, closes on Escape or a click outside, restores focus afterwards. */
export function Modal({ label, onClose, children, className = '', bare, closeOnBackdrop = true }: { label: string; onClose?: () => void; children: ReactNode; className?: string; bare?: boolean; closeOnBackdrop?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close.current?.(); }
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,textarea,select,a[href],[tabindex="0"]')];
      if (!f.length) return;
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge || document.activeElement === ref.current && e.shiftKey) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    };
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('keydown', key, true); before?.focus?.(); };
  }, []);
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-6 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onPointerDown={(e) => closeOnBackdrop && e.target === e.currentTarget && onClose?.()}>
      <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal aria-label={label}
        initial={{ opacity: 0, scale: 0.93, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 8 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className={`relative max-h-full outline-none ${bare ? '' : 'glass rounded-xl'} ${className}`}>
        {onClose && <button className={bare ? 'glass icon-btn absolute top-0 left-full z-10 ml-3 !text-ivory max-md:top-auto max-md:bottom-full max-md:right-0 max-md:left-auto max-md:mb-2' : 'icon-btn absolute top-3 right-3 z-10'} onClick={onClose} aria-label="Close"><X size={18} /></button>}
        {children}
      </motion.div>
    </motion.div>
  );
}
