export { API_BASE } from "@/lib/api";

export function formatBdt(value) {
  return `BDT ${Number(value || 0).toLocaleString("en-US")}`;
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-US");
}

export function formatDate(value, fallback = "—") {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value, fallback = "—") {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return parsed.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const ORDER_STATUS_STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  dispatched: "border-sky-200 bg-sky-50 text-sky-800",
  delivered: "border-stone-300 bg-stone-100 text-stone-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-800",
  failed: "border-rose-200 bg-rose-50 text-rose-800",
};

export const PAYMENT_STATUS_STYLES = {
  unpaid: "border-stone-200 bg-stone-100 text-stone-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  refund_pending: "border-amber-200 bg-amber-50 text-amber-800",
};

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund Pending",
};

export const BATCH_STATUS_STYLES = {
  open: "border-emerald-200 bg-emerald-50 text-emerald-800",
  dispatched: "border-sky-200 bg-sky-50 text-sky-800",
  delivered: "border-stone-300 bg-stone-100 text-stone-700",
  cancelled: "border-rose-200 bg-rose-50 text-rose-800",
};

export const TRANSACTION_STATUS_STYLES = {
  VALID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  FAILED: "border-rose-200 bg-rose-50 text-rose-800",
  CANCELLED: "border-amber-200 bg-amber-50 text-amber-800",
};

export function humanizeStatus(value) {
  if (!value) return "—";
  return String(value)
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
