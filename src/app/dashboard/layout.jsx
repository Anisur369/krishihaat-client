"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import useAuth from "@/hooks/useAuth";
import { DashboardAccessContext } from "@/hooks/useDashboardAccess";

const ROLE_PREFIXES = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export default function DashboardLayout({ children }) {
  const { user, isPending, dashboardPath } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const isRoleRoute = Object.values(ROLE_PREFIXES).some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const hasAccess =
    !isRoleRoute ||
    pathname === dashboardPath ||
    pathname.startsWith(`${dashboardPath}/`);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!hasAccess) {
      router.replace(dashboardPath);
    }
  }, [isPending, user, hasAccess, dashboardPath, pathname, router]);

  const blocked = isPending || !user || !hasAccess;
  const allowed = !blocked;

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((value) => !value)}
        />

        <div className="min-w-0 flex-1">
          <Topbar onOpenMobile={() => setMobileOpen(true)} />
          <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div
              className={`mx-auto max-w-6xl ${
                blocked ? "pointer-events-none select-none blur-sm" : ""
              }`}
              aria-hidden={blocked || undefined}
            >
              <DashboardAccessContext.Provider value={{ allowed }}>
                {children}
              </DashboardAccessContext.Provider>
            </div>
          </div>
        </div>
      </div>

      {blocked && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-stone-50/80 px-4 backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 py-3.5 text-sm font-medium text-stone-600 shadow-sm">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
            {isPending
              ? "Checking your account..."
              : !user
              ? "Redirecting to sign in..."
              : "Opening your dashboard..."}
          </div>
        </div>
      )}
    </div>
  );
}
