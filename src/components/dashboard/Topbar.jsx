"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, LogOut, Menu } from "lucide-react";
import Swal from "sweetalert2";
import { signOut } from "@/lib/auth-client";
import useAuth from "@/hooks/useAuth";

const ROLE_BADGES = {
  user: { label: "User", className: "border-sky-200 bg-sky-50 text-sky-800" },
  operator: {
    label: "Operator",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  admin: { label: "Admin", className: "border-amber-200 bg-amber-50 text-amber-800" },
};

export default function Topbar({ onOpenMobile }) {
  const { user, role } = useAuth();
  const router = useRouter();
  const badge = ROLE_BADGES[role] || ROLE_BADGES.user;

  const handleSignOut = async () => {
    try {
      await signOut();
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Signed out successfully",
        showConfirmButton: false,
        timer: 1800,
        timerProgressBar: true,
      });
    } catch {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "error",
        title: "Could not sign out. Please try again.",
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
      });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            className="inline-flex rounded-lg p-2 text-stone-600 hover:bg-stone-100 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="text-sm font-bold text-stone-900">Dashboard</p>
            <p className="text-xs text-stone-500">
              Welcome back, {user?.name || "Member"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="hidden items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 sm:inline-flex"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/"
            className="inline-flex rounded-xl border border-stone-300 bg-white p-2 text-stone-700 transition hover:bg-stone-50 sm:hidden"
            aria-label="Back to Home"
          >
            <Home className="h-4 w-4" />
          </Link>

          <div className="flex items-center gap-2.5 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1 pr-3">
            {user?.image ? (
              <img
                src={user.image}
                alt={user.name || "User avatar"}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-stone-200"
              />
            ) : (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                {(user?.name || "U").slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[140px] truncate text-xs font-semibold text-stone-900">
                {user?.name || "Member"}
              </p>
              <p className="max-w-[140px] truncate text-[11px] text-stone-500">
                {user?.email}
              </p>
            </div>
            <span
              className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide md:inline-flex ${badge.className}`}
            >
              {badge.label}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white p-2 text-stone-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
