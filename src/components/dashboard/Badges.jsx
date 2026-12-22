import StatusBadge from "@/components/shared/StatusBadge";
import RoleBadge from "@/components/shared/RoleBadge";

const BASE_BADGE =
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap";

export function BatchStatusBadge({ status }) {
  return <StatusBadge status={status} kind="batch" />;
}

export function OrderStatusBadge({ status }) {
  return <StatusBadge status={status} kind="order" />;
}

export function PaymentStatusBadge({ status }) {
  return <StatusBadge status={status} kind="payment" />;
}

export function TransactionStatusBadge({ status }) {
  return <StatusBadge status={status} kind="transaction" />;
}

export { RoleBadge };

export function ActiveBadge({ active }) {
  return (
    <span
      className={`${BASE_BADGE} ${
        active
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-stone-200 bg-stone-100 text-stone-600"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}
