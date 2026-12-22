import { ShieldCheck, Sprout, UserRound } from "lucide-react";

const ROLE_CONFIG = {
  user: {
    label: "User",
    icon: UserRound,
    className: "border-sky-200 bg-sky-50 text-sky-800",
  },
  operator: {
    label: "Operator",
    icon: Sprout,
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  admin: {
    label: "Admin",
    icon: ShieldCheck,
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

export const ROLE_LABELS = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export function getRoleConfig(role) {
  const key = String(role || "user").toLowerCase();
  return ROLE_CONFIG[key] || ROLE_CONFIG.user;
}

export default function RoleBadge({
  role,
  className = "",
  withIcon = false,
}) {
  const config = getRoleConfig(role);
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${config.className} ${className}`}
    >
      {withIcon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
      {config.label}
    </span>
  );
}
