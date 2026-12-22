"use client";

import { useSession } from "@/lib/auth-client";
import { normalizeRole, roleDashboardPath } from "@/lib/client-auth";

export default function useAuth() {
  const { data, isPending } = useSession();
  const user = data?.user || null;
  const role = normalizeRole(user?.role);

  return {
    user,
    role,
    isPending,
    isAuthenticated: Boolean(user),
    dashboardPath: roleDashboardPath(role),
  };
}
