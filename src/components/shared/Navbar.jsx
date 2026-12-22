"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Leaf,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  User,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import Swal from "sweetalert2";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/batches?ai=1", icon: Sparkles },
  { label: "About", href: "/about" },
];

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    dashboard: "/dashboard/admin",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  operator: {
    label: "Operator",
    dashboard: "/dashboard/operator",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  user: {
    label: "User",
    dashboard: "/dashboard/user",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
  },
};

export default function Navbar() {

  const { data, isPending } = useSession();
  const user = data?.user;

  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const dropdownRef = useRef(null);

  const roleKey = (user?.role || "user").toLowerCase();
  const roleInfo = ROLE_CONFIG[roleKey] || ROLE_CONFIG.user;

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setProfileOpen(false);
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href) => {
    const cleanHref = href.split("?")[0];
    if (cleanHref === "/") return pathname === "/";
    return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
  };

  const handleLogoutClick = async () => {
    setProfileOpen(false);
    setMobileOpen(false);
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
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo & Brand Name (consistent across all pages) */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-stone-900 transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-stone-900">
            Krishi<span className="text-emerald-700">Haat</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {Icon && <Icon className="h-4 w-4 text-emerald-700" />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isPending ? (
            <div className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1 pr-3">
              <span className="h-8 w-8 animate-pulse rounded-full bg-stone-200" />
              <span className="h-3 w-16 animate-pulse rounded bg-stone-200" />
            </div>
          ) : !user ? (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
              >
                Login
              </Link>
              
              <Link
                href="/register"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 py-1 pl-1 pr-2.5 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User avatar"}
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-stone-200"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-xs font-semibold text-white">
                    {(user.name || "U").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 text-stone-500 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-2 shadow-xl"
                >
                  <div className="border-b border-stone-100 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {user.name || "KrishiHaat Member"}
                    </p>
                    <p className="truncate text-xs text-stone-500">
                      {user.email}
                    </p>
                    <span
                      className={`mt-2 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${roleInfo.badgeClass}`}
                    >
                      {roleInfo.label}
                    </span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    <Link
                      href={roleInfo.dashboard}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer / Collapse Menu */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-stone-100 pt-4">
            {!user ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-stone-300 py-2 text-center text-sm font-medium text-stone-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-emerald-700 py-2 text-center text-sm font-medium text-white"
                >
                  Register
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-xl bg-stone-50 p-3">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "Avatar"}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white">
                      {(user.name || "U").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {user.name}
                    </p>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${roleInfo.badgeClass}`}
                    >
                      {roleInfo.label}
                    </span>
                  </div>
                </div>

                <Link
                  href={roleInfo.dashboard}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 py-2.5 text-sm font-medium text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
