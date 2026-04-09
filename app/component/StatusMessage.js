import { CheckCircle2, AlertTriangle } from "lucide-react";

export default function StatusMessage({ type, message, className = "" }) {
  if (!message) {
    return null;
  }

  const isSuccess = type === "success";
  const Icon = isSuccess ? CheckCircle2 : AlertTriangle;
  const colorClass = isSuccess
    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
    : "bg-rose-500/10 border-rose-500/30 text-rose-500";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`toast-in rounded-xl border px-3 py-2 text-sm font-medium inline-flex items-center gap-2 ${colorClass} ${className}`.trim()}
    >
      <Icon size={16} />
      <span>{message}</span>
    </div>
  );
}

