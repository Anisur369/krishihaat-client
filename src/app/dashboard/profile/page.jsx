"use client";

import { useState } from "react";
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sprout,
  UserCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { RoleBadge } from "@/components/dashboard/Badges";
import useDashboardData from "@/hooks/useDashboardData";
import { updateUser } from "@/lib/auth-client";
import { apiRequest } from "@/lib/client-auth";
import { formatDate } from "@/lib/dashboard";
import { DISTRICTS } from "@/lib/districts";

const INPUT_CLASS =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500";

const READONLY_CLASS =
  "w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600";

function ProfileForm({ user }) {
  const [saved, setSaved] = useState(user);
  const [form, setForm] = useState({
    name: user.name || "",
    image: user.image || "",
    phone: user.phone || "",
    district: user.district || "",
    address: user.address || "",
    farmName: user.farmName || "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  const isOperator =
    String(saved.role || user.role || "user").toLowerCase() === "operator";
  const previewImage = form.image.trim();
  const displayName = form.name.trim() || saved.name || "Member";

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      image: form.image.trim(),
      phone: form.phone.trim(),
      district: form.district,
      address: form.address.trim(),
    };
    console.log(payload);
    if (isOperator) payload.farmName = form.farmName.trim();

    setSaving(true);
    try {
      const result = await apiRequest("/api/profile", {
        method: "PATCH",
        body: payload,
      });
      const updated = result?.user || { ...saved, ...payload };

      // Keep the Better Auth session (navbar / topbar) in sync immediately.
      try {
        await updateUser({
          name: updated.name || payload.name,
          image: updated.image || "",
        });
      } catch {
        // Profile is already saved on the API; session refresh is best-effort.
      }

      setSaved(updated);
      setForm({
        name: updated.name || "",
        image: updated.image || "",
        phone: updated.phone || "",
        district: updated.district || "",
        address: updated.address || "",
        farmName: updated.farmName || "",
      });

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Profile updated successfully.",
        showConfirmButton: false,
        timer: 2600,
      });
    } catch (err) {
      const message = err?.message || "Could not update your profile.";
      setSubmitError(message);
      Swal.fire({
        icon: "error",
        title: "Update failed",
        text: message,
        confirmButtonColor: "#047857",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm({
      name: saved.name || "",
      image: saved.image || "",
      phone: saved.phone || "",
      district: saved.district || "",
      address: saved.address || "",
      farmName: saved.farmName || "",
    });
    setErrors({});
    setSubmitError("");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Update your personal details, photo and delivery location. Changes
          appear across the app right away.
        </p>
      </div>

      <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
            {previewImage ? (
              <img
                src={previewImage}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100 text-2xl font-extrabold text-emerald-800">
                {(displayName || "U").slice(0, 1).toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-bold text-stone-900">
                {displayName}
              </h2>
              <RoleBadge role={saved.role || user.role} />
              {isOperator && (
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    saved.isVerified
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  {saved.isVerified ? "Verified operator" : "Awaiting verification"}
                </span>
              )}
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-600">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{saved.email}</span>
            </p>
            {saved.createdAt && (
              <p className="mt-0.5 text-xs text-stone-500">
                Member since {formatDate(saved.createdAt)}
              </p>
            )}
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-stone-900">
              Account information
            </h2>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Your email and role are managed by KrishiHaat and cannot be changed
            here.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                readOnly
                value={saved.email || ""}
                className={READONLY_CLASS}
              />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Role
              </p>
              <div className={`${READONLY_CLASS} flex items-center gap-2`}>
                <RoleBadge role={saved.role || user.role} />
                <span className="text-xs capitalize text-stone-500">
                  {saved.role || user.role || "user"}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2">
            <UserCircle className="h-4 w-4 text-emerald-700" />
            <h2 className="text-base font-bold text-stone-900">
              Personal information
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Full name *
              </label>
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Your full name"
                className={INPUT_CLASS}
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-image"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Photo URL
              </label>
              <input
                id="profile-image"
                type="url"
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-xs text-stone-500">
                Paste a direct image link to update your profile photo.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                <Phone className="h-3.5 w-3.5" />
                Phone
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="e.g. 01712345678"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="profile-district"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                <MapPin className="h-3.5 w-3.5" />
                District
              </label>
              <select
                id="profile-district"
                value={form.district}
                onChange={(e) => updateField("district", e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Select district</option>
                {DISTRICTS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {isOperator && (
              <div className="sm:col-span-2">
                <label
                  htmlFor="profile-farm-name"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500"
                >
                  <Sprout className="h-3.5 w-3.5" />
                  Farm / Group name
                </label>
                <input
                  id="profile-farm-name"
                  type="text"
                  value={form.farmName}
                  onChange={(e) => updateField("farmName", e.target.value)}
                  placeholder="e.g. Green Valley Agro Farm"
                  className={INPUT_CLASS}
                />
                <p className="mt-1.5 text-xs text-stone-500">
                  Shown to users on your harvest batches.
                </p>
              </div>
            )}

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-address"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Address
              </label>
              <textarea
                id="profile-address"
                rows={3}
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
                placeholder="House, road, village / area, upazila"
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-xs text-stone-500">
                Used to pre-fill your delivery details when placing pre-orders.
              </p>
            </div>
          </div>
        </section>

        {submitError && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  const { data, loading, error, refresh } = useDashboardData("/api/profile");
  const profile = data?.user || null;

  return (
    <div className="space-y-5">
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

      {loading && !data && !error ? (
        <div className="space-y-4">
          <div className="h-9 w-48 animate-pulse rounded-lg bg-stone-200" />
          <div className="h-32 animate-pulse rounded-3xl border border-stone-200 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        </div>
      ) : profile ? (
        <ProfileForm key={profile._id || profile.email} user={profile} />
      ) : !error ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-500">
            <UserCircle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-stone-900">
            Profile unavailable
          </h1>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            We could not load your profile details. Please try refreshing.
          </p>
          <button
            type="button"
            onClick={refresh}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      ) : null}
    </div>
  );
}
