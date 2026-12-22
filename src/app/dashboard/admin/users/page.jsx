"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { RoleBadge } from "@/components/dashboard/Badges";
import useDashboardData from "@/hooks/useDashboardData";
import { apiRequest } from "@/lib/client-auth";
import { formatDate } from "@/lib/dashboard";

const ROLE_FILTERS = [
  { value: "all", label: "All Users" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

function UserAvatar({ user }) {
  const name = user.name || user.email || "User";
  return (
    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-stone-200 bg-stone-100">
      {user.image ? (
        <img
          src={user.image}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100 text-sm font-extrabold text-emerald-800">
          {name.slice(0, 1).toUpperCase()}
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage() {
  const { data, loading, error, refresh, setData } = useDashboardData(
    "/api/admin/users"
  );
  const users = Array.isArray(data?.users) ? data.users : [];

  const [roleFilter, setRoleFilter] = useState("all");
  const [busyId, setBusyId] = useState("");

  const counts = {
    all: users.length,
    user: users.filter((u) => (u.role || "user") === "user").length,
    operator: users.filter((u) => u.role === "operator").length,
    admin: users.filter((u) => u.role === "admin").length,
  };

  const filteredUsers =
    roleFilter === "all"
      ? users
      : users.filter((u) => (u.role || "user") === roleFilter);

  const pendingOperators = users.filter(
    (u) => u.role === "operator" && !u.isVerified
  ).length;

  const handleVerify = async (operator, nextVerified) => {
    if (!nextVerified) {
      const confirm = await Swal.fire({
        icon: "warning",
        title: "Remove operator verification?",
        html: `<b>${
          operator.name || operator.email || "This operator"
        }</b> will no longer be able to create new harvest batches.`,
        showCancelButton: true,
        confirmButtonText: "Unverify operator",
        cancelButtonText: "Keep verified",
        confirmButtonColor: "#be123c",
        reverseButtons: true,
      });
      if (!confirm.isConfirmed) return;
    }

    setBusyId(operator._id);
    try {
      const result = await apiRequest(
        `/api/admin/users/${encodeURIComponent(operator._id)}/verify`,
        { method: "PATCH", body: { isVerified: nextVerified } }
      );
      const updated = result?.user || { ...operator, isVerified: nextVerified };
      setData((current) => ({
        ...(current || {}),
        users: (current?.users || []).map((u) =>
          u._id === operator._id ? { ...u, ...updated } : u
        ),
      }));
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: nextVerified
          ? "Operator verified successfully."
          : "Operator verification removed.",
        showConfirmButton: false,
        timer: 2500,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not update verification",
        text: err?.message || "Please try again.",
        confirmButtonColor: "#047857",
      });
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Manage Users
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {users.length > 0
              ? `${counts.user} user${counts.user === 1 ? "" : "s"}, ${
                  counts.operator
                } operator${counts.operator === 1 ? "" : "s"} (${
                  pendingOperators
                } pending) and ${counts.admin} admin${
                  counts.admin === 1 ? "" : "s"
                }.`
              : "Review registered accounts and verify operator access."}
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {ROLE_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setRoleFilter(filter.value)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              roleFilter === filter.value
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-300 bg-white text-stone-600 hover:bg-stone-50"
            }`}
          >
            {filter.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                roleFilter === filter.value
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-600"
              }`}
            >
              {counts[filter.value]}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{error}</span>
          <button
            type="button"
            onClick={refresh}
            className="cursor-pointer rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Try again
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
            <Users className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            No {roleFilter === "all" ? "users" : ROLE_FILTERS.find((f) => f.value === roleFilter)?.label.toLowerCase()} found
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            {roleFilter === "all"
              ? "Registered accounts will appear here."
              : "Try another role filter to see other accounts."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Operator Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredUsers.map((user) => {
                  const isOperator = user.role === "operator";
                  const verified = Boolean(user.isVerified);
                  const busy = busyId === user._id;

                  return (
                    <tr key={user._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-semibold text-stone-900">
                              {user.name || "Unnamed user"}
                            </p>
                            <p className="max-w-[240px] truncate text-xs text-stone-500">
                              {user.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-stone-600">
                          <MapPin className="h-3.5 w-3.5 text-stone-400" />
                          {user.district || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-stone-600">
                          <Calendar className="h-3.5 w-3.5 text-stone-400" />
                          {formatDate(user.createdAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {isOperator ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                                verified
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                  : "border-amber-200 bg-amber-50 text-amber-800"
                              }`}
                            >
                              {verified ? (
                                <BadgeCheck className="h-3.5 w-3.5" />
                              ) : (
                                <ShieldCheck className="h-3.5 w-3.5" />
                              )}
                              {verified ? "Verified" : "Pending verification"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleVerify(user, !verified)}
                              disabled={busy}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                                verified
                                  ? "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                                  : "border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800"
                              }`}
                            >
                              {busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : verified ? (
                                <XCircle className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )}
                              {verified ? "Unverify" : "Verify Operator"}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400">Not applicable</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
