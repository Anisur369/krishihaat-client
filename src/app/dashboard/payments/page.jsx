"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import useAuth from "@/hooks/useAuth";

export default function DashboardPaymentsRedirectPage() {
  const { user, role, isPending, dashboardPath } = useAuth();
  const router = useRouter();
  console.log(role);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login?callbackUrl=%2Fdashboard");
      return;
    }
    if (role === "user") {
      router.replace("/dashboard/user/payments");
      return;
    }
    if (role === "admin") {
      router.replace("/dashboard/admin/transactions");
      return;
    }
    router.replace(dashboardPath);
  }, [isPending, user, role, dashboardPath, router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-5 py-3.5 text-sm font-medium text-stone-600 shadow-xs">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
        Opening your payments...
      </div>
    </div>
  );
}
