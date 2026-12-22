"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Leaf,
  Package,
  PlusCircle,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import useAuth from "@/hooks/useAuth";

const MENUS = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
    {
      label: "Payment History",
      href: "/dashboard/user/payments",
      icon: CreditCard,
    },
    { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  ],
  operator: [
    { label: "Overview", href: "/dashboard/operator", icon: LayoutDashboard },
    {
      label: "Add a Batch",
      href: "/dashboard/operator/add-batch",
      icon: PlusCircle,
    },
    {
      label: "My Batches",
      href: "/dashboard/operator/my-batches",
      icon: Package,
    },
    { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Crops", href: "/dashboard/admin/crops", icon: Sprout },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    { label: "All Batches", href: "/dashboard/admin/batches", icon: Package },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: Receipt,
    },
    { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  ],
};

const ROLE_LABELS = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export default function Sidebar({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) {
  const pathname = usePathname();
  const { role } = useAuth();
  const items = MENUS[role] || MENUS.user;

  const isActive = (href) => {
    if (href === "/dashboard/profile") return pathname === href;
    if (href === `/dashboard/${role}`) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          className="fixed inset-x-0 bottom-0 top-0 z-40 bg-stone-900/40 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-72 flex-col border-r border-stone-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-30 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-20" : "lg:w-72"}`}
      >
        <div
          className={`flex items-center border-b border-stone-100 px-4 py-4 ${
            collapsed ? "lg:justify-center" : "justify-between"
          }`}
        >
          <div className={`flex items-center gap-2.5 ${collapsed ? "lg:hidden" : ""}`}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-stone-900">KrishiHaat</p>
              <p className="text-[11px] font-medium text-stone-500">
                {ROLE_LABELS[role] || "Member"} Dashboard
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden rounded-lg p-2 text-stone-500 hover:bg-stone-100 lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  collapsed ? "lg:justify-center lg:px-2" : ""
                } ${
                  active
                    ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className={`border-t border-stone-100 p-4 ${collapsed ? "lg:hidden" : ""}`}>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
            <div className="flex items-center gap-2 text-emerald-800">
              {role === "admin" ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <Sprout className="h-4 w-4" />
              )}
              <p className="text-xs font-bold uppercase tracking-wider">
                {ROLE_LABELS[role] || "Member"} account
              </p>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/80">
              {role === "admin"
                ? "Manage crops, users, batches and platform payments."
                : role === "operator"
                ? "List your harvests and fulfill user pre-orders."
                : "Track your pre-orders and payments in one place."}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
