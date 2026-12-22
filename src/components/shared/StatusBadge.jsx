import {
  BATCH_STATUS_STYLES,
  ORDER_STATUS_STYLES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_STYLES,
  TRANSACTION_STATUS_STYLES,
  humanizeStatus,
} from "@/lib/dashboard";

const BASE_BADGE =
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap";

const KIND_CONFIG = {
  batch: {
    styles: BATCH_STATUS_STYLES,
    key: (value) => String(value || "open").toLowerCase(),
    label: (key) => humanizeStatus(key),
  },
  order: {
    styles: ORDER_STATUS_STYLES,
    key: (value) => String(value || "pending").toLowerCase(),
    label: (key) => humanizeStatus(key),
  },
  payment: {
    styles: PAYMENT_STATUS_STYLES,
    key: (value) => String(value || "unpaid").toLowerCase(),
    label: (key) => PAYMENT_STATUS_LABELS[key] || humanizeStatus(key),
  },
  transaction: {
    styles: TRANSACTION_STATUS_STYLES,
    key: (value) => String(value || "PENDING").toUpperCase(),
    label: (key) => key || "—",
  },
};

export default function StatusBadge({
  status,
  kind = "batch",
  className = "",
}) {
  const config = KIND_CONFIG[kind] || KIND_CONFIG.batch;
  const key = config.key(status);
  const style =
    config.styles[key] || "border-stone-200 bg-stone-100 text-stone-700";

  return (
    <span className={`${BASE_BADGE} ${style} ${className}`}>
      {config.label(key)}
    </span>
  );
}
