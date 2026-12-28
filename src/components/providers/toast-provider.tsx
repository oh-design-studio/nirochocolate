"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, Check, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastOptions {
  duration?: number;
}

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (
    message: string,
    variant?: ToastVariant,
    options?: ToastOptions
  ) => void;
  success: (message: string, options?: ToastOptions) => void;
  error: (message: string, options?: ToastOptions) => void;
  info: (message: string, options?: ToastOptions) => void;
}

const DEFAULT_DURATION_MS = 4500;
const ERROR_DURATION_MS = 5500;
const MAX_VISIBLE_TOASTS = 4;

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    border: string;
    iconWrap: string;
    accentBar: string;
  }
> = {
  success: {
    border: "border-[#C9A96E]/45",
    iconWrap: "bg-[#C9A96E]/15 text-[#D8B97E]",
    accentBar: "bg-[#C9A96E]/75",
  },
  error: {
    border: "border-red-400/45",
    iconWrap: "bg-red-500/15 text-red-300",
    accentBar: "bg-red-400/80",
  },
  info: {
    border: "border-white/20",
    iconWrap: "bg-white/10 text-[#F6F4EF]",
    accentBar: "bg-white/40",
  },
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return <Check className="w-3.5 h-3.5" strokeWidth={2.5} />;
  }
  if (variant === "error") {
    return <AlertCircle className="w-3.5 h-3.5" strokeWidth={2.2} />;
  }
  return <Info className="w-3.5 h-3.5" strokeWidth={2.2} />;
}

/** Global themed toast notification provider matching the dark espresso & champagne palette. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map()
  );

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      message: string,
      variant: ToastVariant = "success",
      options?: ToastOptions
    ) => {
      const trimmed = message.trim();
      if (!trimmed) return;

      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

      const duration =
        options?.duration ??
        (variant === "error" ? ERROR_DURATION_MS : DEFAULT_DURATION_MS);

      setToasts((prev) => {
        const next = [...prev, { id, message: trimmed, variant }];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const evicted = next.slice(0, next.length - MAX_VISIBLE_TOASTS);
          for (const item of evicted) {
            const oldTimer = timersRef.current.get(item.id);
            if (oldTimer) {
              clearTimeout(oldTimer);
              timersRef.current.delete(item.id);
            }
          }
          return next.slice(next.length - MAX_VISIBLE_TOASTS);
        }
        return next;
      });

      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const success = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast(message, "success", options),
    [showToast]
  );

  const error = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast(message, "error", options),
    [showToast]
  );

  const info = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast(message, "info", options),
    [showToast]
  );

  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({ showToast, success, error, info }),
    [showToast, success, error, info]
  );

  return (
    <ToastContext value={value}>
      {children}

      {/* Top-right toast stack below the navbar — clear of the centered logo and bottom-right chat button */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          aria-relevant="additions"
          className="fixed top-[98px] sm:top-[104px] right-4 sm:right-6 z-[140] w-[calc(100%-2rem)] max-w-[380px] flex flex-col gap-2.5 pointer-events-none"
        >
          {toasts.map((toast) => {
            const styles = VARIANT_STYLES[toast.variant];
            return (
              <div
                key={toast.id}
                role={toast.variant === "error" ? "alert" : "status"}
                className={`relative overflow-hidden pointer-events-auto bg-[#181818]/95 backdrop-blur-md border ${styles.border} text-[#F6F4EF] px-4 py-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.42)] flex items-start gap-3 animate-in fade-in slide-in-from-right-4 duration-200`}
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-full shrink-0 flex items-center justify-center ${styles.iconWrap}`}
                >
                  <ToastIcon variant={toast.variant} />
                </span>

                <p className="flex-1 min-w-0 font-mulish text-[13px] leading-snug text-[#F6F4EF] pt-0.5">
                  {toast.message}
                </p>

                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 p-0.5 -mr-1 text-[#F6F4EF]/55 hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.75} />
                </button>

                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 right-0 h-[2px] ${styles.accentBar}`}
                />
              </div>
            );
          })}
        </div>
      )}
    </ToastContext>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
