"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  PlusCircle,
  Sprout,
} from "lucide-react";
import Swal from "sweetalert2";
import useAuth from "@/hooks/useAuth";
import useDashboardData from "@/hooks/useDashboardData";
import { apiRequest } from "@/lib/client-auth";
import { DISTRICTS } from "@/lib/districts";

const TOMORROW = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);

const INPUT_CLASS =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

export default function AddBatchPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { data: profileData, loading: profileLoading } = useDashboardData(
    "/api/profile"
  );
  const {
    data: cropsData,
    loading: cropsLoading,
    error: cropsError,
  } = useDashboardData("/api/crops");

  const crops = (Array.isArray(cropsData?.crops) ? cropsData.crops : []).filter(
    (crop) => crop.isActive !== false
  );
  const profile = profileData?.user || user || {};

  const [form, setForm] = useState({
    cropId: "",
    title: "",
    description: "",
    image: "",
    district: user?.district || "",
    harvestDate: "",
    totalKg: "",
    pricePerKg: "",
    minOrderKg: "",
    deliveryCharge: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const next = {};
    if (!form.cropId) next.cropId = "Please choose a crop.";
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    if (!form.district) next.district = "Please choose a district.";
    if (!form.harvestDate) {
      next.harvestDate = "Harvest date is required.";
    } else {
      const chosen = new Date(`${form.harvestDate}T23:59:59`);
      if (Number.isNaN(chosen.getTime()) || chosen <= new Date()) {
        next.harvestDate = "Harvest date must be in the future.";
      }
    }

    const numericFields = [
      ["totalKg", "Total kg"],
      ["pricePerKg", "Price per kg"],
      ["minOrderKg", "Minimum order kg"],
      ["deliveryCharge", "Delivery charge"],
    ];
    for (const [key, label] of numericFields) {
      const value = Number(form[key]);
      if (form[key] === "" || !Number.isFinite(value) || value <= 0) {
        next[key] = `${label} must be a positive number.`;
      }
    }
    if (
      !next.totalKg &&
      !next.minOrderKg &&
      Number(form.minOrderKg) > Number(form.totalKg)
    ) {
      next.minOrderKg = "Minimum order cannot exceed total kg.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await apiRequest("/api/batches", {
        method: "POST",
        body: {
          cropId: form.cropId,
          title: form.title.trim(),
          description: form.description.trim(),
          image: form.image.trim(),
          district: form.district,
          harvestDate: form.harvestDate,
          totalKg: Number(form.totalKg),
          pricePerKg: Number(form.pricePerKg),
          minOrderKg: Number(form.minOrderKg),
          deliveryCharge: Number(form.deliveryCharge),
        },
      });

      await Swal.fire({
        icon: "success",
        title: "Harvest batch published!",
        text: "Your new batch is now open for pre-orders.",
        confirmButtonColor: "#047857",
      });
      router.push("/dashboard/operator/my-batches");
    } catch (err) {
      const message = err?.message || "Could not create the batch.";
      setSubmitError(message);
      Swal.fire({
        icon: "error",
        title: "Could not add batch",
        text: message,
        confirmButtonColor: "#047857",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!user?.isVerified) {
    return (
      <div className="space-y-5">
        <Link
          href="/dashboard/operator"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Overview
        </Link>

        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-stone-900">
            Add Batch is locked
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-amber-900">
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/dashboard/operator"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Overview
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
          Add a Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Publish an upcoming harvest so users can pre-order it in kilograms.
        </p>
      </div>

      {cropsError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {cropsError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-stone-900">
            Operator details
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            These details come from your verified account.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Operator name
              </p>
              <input
                type="text"
                readOnly
                value={profile.name || ""}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600"
              />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Operator email
              </p>
              <input
                type="email"
                readOnly
                value={profile.email || ""}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600"
              />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                Farm / Group name
              </p>
              <input
                type="text"
                readOnly
                value={profile.farmName || ""}
                placeholder={profileLoading ? "Loading..." : "No farm name"}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-stone-900">Harvest details</h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Crop *
              </label>
              <select
                value={form.cropId}
                onChange={(e) => updateField("cropId", e.target.value)}
                disabled={cropsLoading}
                className={INPUT_CLASS}
              >
                <option value="">
                  {cropsLoading ? "Loading crops..." : "Select an active crop"}
                </option>
                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name} · {crop.category}
                  </option>
                ))}
              </select>
              {errors.cropId && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.cropId}
                </p>
              )}
              {!cropsLoading && crops.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-700">
                  No active crops are available yet. Ask an admin to add crops
                  first.
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Rajshahi Himsagar Mango"
                className={INPUT_CLASS}
              />
              {errors.title && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.title}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Description *
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Explain the variety, quality and expected harvest."
                className={INPUT_CLASS}
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Image URL
              </label>
              <input
                type="text"
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://example.com/harvest.jpg or /images/crop-fruit.svg"
                className={INPUT_CLASS}
              />
              <p className="mt-1.5 text-xs text-stone-500">
                Optional. Defaults to the crop image when left empty.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                District *
              </label>
              <select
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
              {errors.district && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.district}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Harvest date *
              </label>
              <input
                type="date"
                min={TOMORROW}
                value={form.harvestDate}
                onChange={(e) => updateField("harvestDate", e.target.value)}
                className={INPUT_CLASS}
              />
              {errors.harvestDate && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.harvestDate}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Total kg *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.totalKg}
                onChange={(e) => updateField("totalKg", e.target.value)}
                placeholder="e.g. 2000"
                className={INPUT_CLASS}
              />
              {errors.totalKg && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.totalKg}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-bold text-stone-900">Pricing & limits</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Price per kg (BDT) *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.pricePerKg}
                onChange={(e) => updateField("pricePerKg", e.target.value)}
                placeholder="e.g. 120"
                className={INPUT_CLASS}
              />
              {errors.pricePerKg && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.pricePerKg}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Minimum order (kg) *
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={form.minOrderKg}
                onChange={(e) => updateField("minOrderKg", e.target.value)}
                placeholder="e.g. 5"
                className={INPUT_CLASS}
              />
              {errors.minOrderKg && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.minOrderKg}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
                Delivery charge (BDT) *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.deliveryCharge}
                onChange={(e) => updateField("deliveryCharge", e.target.value)}
                placeholder="e.g. 100"
                className={INPUT_CLASS}
              />
              {errors.deliveryCharge && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.deliveryCharge}
                </p>
              )}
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
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                Publish Batch
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
