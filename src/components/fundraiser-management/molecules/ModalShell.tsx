"use client";

import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { X } from "lucide-react";

import { TYPOGRAPHY } from "@/constants/styles";

interface ModalShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  closeLabel?: string;
  maxWidthClassName?: string;
  zIndexClassName?: string;
  closeOnBackdropClick?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ModalShell({
  open,
  title,
  subtitle,
  badge,
  closeLabel,
  maxWidthClassName = "max-w-[640px]",
  zIndexClassName = "z-[80]",
  onClose,
  footer,
  children,
  closeOnBackdropClick = true,
}: ModalShellProps) {
  const headingId = useId();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (focusable ?? panel).focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (nodes.length === 0) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (closeOnBackdropClick && event.target === event.currentTarget) {
      onCloseRef.current();
    }
  };

  return (
    <div
      className={`fixed inset-0 ${zIndexClassName} flex items-center justify-center bg-black/55 p-4`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      onClick={handleBackdropClick}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`flex max-h-[calc(100vh-2rem)] w-full ${maxWidthClassName} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline-none`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#ECECEC] px-6 py-5">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                id={headingId}
                className="text-lg font-medium text-[#252525]"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
              >
                {title}
              </h2>
              {badge}
            </div>
            {subtitle && (
              <p className="mt-1 text-[14px] text-[#858585]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label={closeLabel ?? `Close ${title}`}
            onClick={() => onCloseRef.current()}
            className="cursor-pointer rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#ECECEC] px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
