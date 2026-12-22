import { API_BASE } from "@/lib/api";

export const ROLE_DASHBOARD = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function roleDashboardPath(role) {
  return ROLE_DASHBOARD[String(role || "user").toLowerCase()] || ROLE_DASHBOARD.user;
}

export function normalizeRole(role) {
  const value = String(role || "user").toLowerCase();
  return ROLE_DASHBOARD[value] ? value : "user";
}

export async function getAccessToken() {
  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    return data?.token || null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, { method = "GET", body, headers = {} } = {}) {
  const token = await getAccessToken();
  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
