import { useEffect } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

type SnackbarVariant = "error" | "success";

type SnackbarProps = {
  message: string;
  variant?: SnackbarVariant;
  onClose: () => void;
  durationMs?: number;
};

export function Snackbar({ message, variant = "error", onClose, durationMs = 4500 }: SnackbarProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(timer);
  }, [durationMs, onClose]);

  const isError = variant === "error";

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm" role="status" aria-live="polite">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur ${
          isError ? "border-rose-400/30 bg-rose-950/90 text-rose-100" : "border-emerald-400/30 bg-emerald-950/90 text-emerald-100"
        }`}
      >
        {isError ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
        <p className="text-sm leading-snug">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md p-1 text-current/80 transition hover:bg-white/10 hover:text-current"
          aria-label="Закрыть уведомление"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
