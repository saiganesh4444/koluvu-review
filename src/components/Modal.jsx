import React, { useEffect, useRef, useId } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, description, children, variant = 'center', isDirty = false, wide = false }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const titleId = useId();
  const requestClose = () => { if (isDirty && !window.confirm('You have unsaved changes. Discard them and close?')) return; onClose(); };

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => { if (e.key === 'Escape') { e.preventDefault(); requestClose(); } };
    window.addEventListener('keydown', onKeyDown);
    window.setTimeout(() => closeBtnRef.current?.focus(), 0);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKeyDown); previousFocusRef.current?.focus?.(); };
  }, [open, isDirty]);

  if (!open) return null;
  const isDrawer = variant === 'drawer';
  return (
    <div className="fixed inset-0 z-50 flex" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) requestClose(); }}>
      <div className="fixed inset-0 bg-obsidian/50 backdrop-blur-[2px]" aria-hidden="true" onClick={requestClose} />
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={isDrawer ? `relative z-10 ml-auto h-full w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} bg-surface border-l border-line shadow-drawer flex flex-col pb-safe` : `relative z-10 m-auto w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-xl'} max-h-[92dvh] bg-surface border border-line rounded-xl shadow-sheet flex flex-col`}>
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-line">
          <div className="min-w-0">
            <h2 id={titleId} className="font-editorial text-xl sm:text-2xl text-ink leading-tight break-words">{title}</h2>
            {description && <p className="mt-1 text-xs sm:text-sm text-ink-secondary">{description}</p>}
          </div>
          <button ref={closeBtnRef} type="button" onClick={requestClose} aria-label={`Close ${title}`} className="w-11 h-11 -mr-2 -mt-1 rounded-md flex items-center justify-center text-ink-secondary hover:bg-muted hover:text-ink shrink-0"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 pb-safe">{children}</div>
      </div>
    </div>
  );
}
