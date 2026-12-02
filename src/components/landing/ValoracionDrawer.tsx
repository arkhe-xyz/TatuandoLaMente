"use client";

import { useEffect, useRef } from "react";
import { ValoracionForm } from "@/components/landing/ValoracionForm";

interface ValoracionDrawerProps {
  open: boolean;
  onClose: () => void;
  minDate: string;
  maxDate: string;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

export function ValoracionDrawer({
  open,
  onClose,
  minDate,
  maxDate,
  returnFocusRef,
}: ValoracionDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const focusTimer = window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 60);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = previousOverflow;
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [open, onClose, returnFocusRef]);

  return (
    <div
      data-open={open ? "true" : "false"}
      data-no-draw="true"
      aria-hidden={!open}
      inert={!open ? true : undefined}
      className="valoracion-drawer-root"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="valoracion-drawer-backdrop"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Agenda tu valoración de tatuaje"
        className="valoracion-drawer-panel surface-light"
      >
        <div className="mb-10 flex items-center justify-between border-b border-[var(--hairline-dark)] pb-5">
          <span className="text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            VALORACIÓN DE TATUAJE
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de valoración"
            className="cta-underline text-[var(--ink-dark)]"
          >
            Cerrar
          </button>
        </div>

        <ValoracionForm minDate={minDate} maxDate={maxDate} />
      </div>
    </div>
  );
}
