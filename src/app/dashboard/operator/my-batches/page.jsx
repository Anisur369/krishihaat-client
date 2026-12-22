"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  PlusCircle,
  RefreshCw,
  Sprout,
  Trash2,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import Swal from "sweetalert2";
import { BatchStatusBadge } from "@/components/dashboard/Badges";
import BatchImage from "@/components/shared/BatchImage";
import useDashboardData from "@/hooks/useDashboardData";
import { apiRequest } from "@/lib/client-auth";
import {
  formatBdt,
  formatDate,
  formatNumber,
  humanizeStatus,
} from "@/lib/dashboard";
import { DISTRICTS } from "@/lib/districts";

const INPUT_CLASS =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

const MIN_HARVEST_DATE = new Date(Date.now() + 24 * 60 * 60 * 1000)
  .toISOString()
  .slice(0, 10);

function toDateInput(value) {
  if (!value) return "";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

function toastSuccess(title) {
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title,
    showConfirmButton: false,
    timer: 2600,
  });
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
      {message}
    </p>
  );
}

function EditBatchModal({ batch, onClose, onSaved }) {
  const soldKg = Math.max(
    0,
    Number(batch.totalKg || 0) - Number(batch.availableKg || 0)
  );

  const [form, setForm] = useState({
    title: batch.title || "",
    description: batch.description || "",
    image: batch.image || "",
    district: batch.district || "",
    harvestDate: toDateInput(batch.harvestDate),
    totalKg: String(batch.totalKg ?? ""),
    pricePerKg: String(batch.pricePerKg ?? ""),
    minOrderKg: String(batch.minOrderKg ?? ""),
    deliveryCharge: String(batch.deliveryCharge ?? ""),
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const next = {};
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

    if (!next.totalKg && Number(form.totalKg) < soldKg) {
      next.totalKg = `Total kg cannot be less than already sold (${formatNumber(
        soldKg
      )} kg).`;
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

    setSaving(true);
    try {
      const result = await apiRequest(
        `/api/batches/${encodeURIComponent(batch._id)}`,
        {
          method: "PATCH",
          body: {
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
        }
      );
      onSaved(result?.batch || { ...batch, ...form });
    } catch (err) {
      setSubmitError(err?.message || "Could not update the batch.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-stone-950/50 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-batch-modal-title"
        className="my-6 w-full max-w-2xl rounded-3xl border border-stone-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="edit-batch-modal-title"
              className="text-lg font-bold text-stone-900"
            >
              Edit harvest batch
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              {batch.cropName || "Crop"} · {formatNumber(soldKg)} kg already sold
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close edit form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="edit-batch-title-input"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Title *
              </label>
              <input
                id="edit-batch-title-input"
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.title} />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="edit-batch-description"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Description *
              </label>
              <textarea
                id="edit-batch-description"
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.description} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-image"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Image URL
              </label>
              <input
                id="edit-batch-image"
                type="text"
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://example.com/harvest.jpg or /images/crop-fruit.svg"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="edit-batch-district"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                District *
              </label>
              <select
                id="edit-batch-district"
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
              <FieldError message={errors.district} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-harvest-date"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Harvest date *
              </label>
              <input
                id="edit-batch-harvest-date"
                type="date"
                min={MIN_HARVEST_DATE}
                value={form.harvestDate}
                onChange={(e) => updateField("harvestDate", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.harvestDate} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-total-kg"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Total kg *
              </label>
              <input
                id="edit-batch-total-kg"
                type="number"
                min={Math.max(1, soldKg)}
                step="1"
                value={form.totalKg}
                onChange={(e) => updateField("totalKg", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.totalKg} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-price"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Price per kg (BDT) *
              </label>
              <input
                id="edit-batch-price"
                type="number"
                min="1"
                step="0.01"
                value={form.pricePerKg}
                onChange={(e) => updateField("pricePerKg", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.pricePerKg} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-min-order"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Minimum order (kg) *
              </label>
              <input
                id="edit-batch-min-order"
                type="number"
                min="1"
                step="1"
                value={form.minOrderKg}
                onChange={(e) => updateField("minOrderKg", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.minOrderKg} />
            </div>

            <div>
              <label
                htmlFor="edit-batch-delivery"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Delivery charge (BDT) *
              </label>
              <input
                id="edit-batch-delivery"
                type="number"
                min="1"
                step="0.01"
                value={form.deliveryCharge}
                onChange={(e) => updateField("deliveryCharge", e.target.value)}
                className={INPUT_CLASS}
              />
              <FieldError message={errors.deliveryCharge} />
            </div>
          </div>

          {submitError && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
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
                  <CheckCircle2 className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function OperatorMyBatchesPage() {
  const { data, loading, error, refresh, setData } = useDashboardData(
    "/api/operator/batches"
  );
  const batches = Array.isArray(data?.batches) ? data.batches : [];

  const [editingBatch, setEditingBatch] = useState(null);
  const [busyId, setBusyId] = useState("");

  const replaceBatch = (updated) => {
    setData((current) => ({
      ...(current || {}),
      batches: (current?.batches || []).map((batch) =>
        batch._id === updated._id ? { ...batch, ...updated } : batch
      ),
    }));
  };

  const handleSaved = (updated) => {
    setEditingBatch(null);
    replaceBatch(updated);
    toastSuccess("Batch updated successfully.");
  };

  const handleStatusChange = async (batch, nextStatus) => {
    const confirmConfig =
      nextStatus === "cancelled"
        ? {
            icon: "warning",
            title: "Cancel this batch?",
            html: "New pre-orders will stop immediately. Any <b>paid orders</b> in this batch will be marked <b>Refund Pending</b>. This cannot be undone.",
            confirmButtonText: "Yes, cancel batch",
            confirmButtonColor: "#be123c",
          }
        : nextStatus === "dispatched"
        ? {
            icon: "question",
            title: "Mark as dispatched?",
            text: "All confirmed orders in this batch will be marked dispatched.",
            confirmButtonText: "Mark Dispatched",
            confirmButtonColor: "#0369a1",
          }
        : {
            icon: "question",
            title: "Mark as delivered?",
            text: "All dispatched orders in this batch will be marked delivered.",
            confirmButtonText: "Mark Delivered",
            confirmButtonColor: "#047857",
          };

    const result = await Swal.fire({
      ...confirmConfig,
      showCancelButton: true,
      cancelButtonText: "Keep as is",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    setBusyId(batch._id);
    try {
      const response = await apiRequest(
        `/api/batches/${encodeURIComponent(batch._id)}/status`,
        { method: "PATCH", body: { status: nextStatus } }
      );
      replaceBatch({ ...batch, status: response?.status || nextStatus });
      await toastSuccess(
        `Batch marked ${humanizeStatus(response?.status || nextStatus)}.`
      );
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not update status",
        text: err?.message || "Please try again.",
        confirmButtonColor: "#047857",
      });
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (batch) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete this batch?",
      html: `This permanently removes <b>${
        batch.title || batch.cropName || "this batch"
      }</b> from KrishiHaat. This cannot be undone.`,
      showCancelButton: true,
      confirmButtonText: "Delete batch",
      cancelButtonText: "Keep batch",
      confirmButtonColor: "#be123c",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    setBusyId(batch._id);
    try {
      await apiRequest(`/api/batches/${encodeURIComponent(batch._id)}`, {
        method: "DELETE",
      });
      setData((current) => ({
        ...(current || {}),
        batches: (current?.batches || []).filter(
          (item) => item._id !== batch._id
        ),
      }));
      await toastSuccess("Batch deleted.");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not delete batch",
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
            My Batches
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Manage your harvest listings, update delivery status and review
            user orders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
          <Link
            href="/dashboard/operator/add-batch"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4" />
            Add Batch
          </Link>
        </div>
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
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Sprout className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            No harvest batches yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            Once your operator account is verified, publish your first harvest
            batch so users can pre-order.
          </p>
          <Link
            href="/dashboard/operator/add-batch"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4" />
            Add a Batch
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1040px] text-left text-sm">
                <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Batch</th>
                    <th className="px-4 py-3">District</th>
                    <th className="px-4 py-3">Harvest</th>
                    <th className="px-4 py-3">Stock (sold / total)</th>
                    <th className="px-4 py-3">Price / kg</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {batches.map((batch) => {
                    const totalKg = Number(batch.totalKg || 0);
                    const availableKg = Number(batch.availableKg || 0);
                    const soldKg = Math.max(0, totalKg - availableKg);
                    const isOpen = batch.status === "open";
                    const isDispatched = batch.status === "dispatched";
                    const busy = busyId === batch._id;
                    const canDelete = soldKg <= 0;

                    return (
                      <tr key={batch._id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                              {batch.image ? (
                                <BatchImage
                                  src={batch.image}
                                  alt={batch.title || batch.cropName || "Batch"}
                                  category={batch.category}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                                  <Sprout className="h-5 w-5 text-emerald-600/70" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[220px] truncate font-semibold text-stone-900">
                                {batch.title || "Untitled batch"}
                              </p>
                              <p className="mt-0.5 text-xs text-stone-500">
                                {batch.cropName || "Crop"}
                                {batch.category ? ` · ${batch.category}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {batch.district || "—"}
                        </td>
                        <td className="px-4 py-3 text-stone-600">
                          {formatDate(batch.harvestDate)}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-stone-900">
                            {formatNumber(soldKg)} / {formatNumber(totalKg)} kg
                          </p>
                          <p className="mt-0.5 text-xs text-stone-500">
                            {formatNumber(availableKg)} kg available
                          </p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-stone-900">
                          {formatBdt(batch.pricePerKg)}
                        </td>
                        <td className="px-4 py-3">
                          <BatchStatusBadge status={batch.status} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <Link
                              href={`/dashboard/operator/my-batches/${batch._id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Orders
                            </Link>

                            {isOpen && (
                              <button
                                type="button"
                                onClick={() => setEditingBatch(batch)}
                                disabled={busy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </button>
                            )}

                            {isOpen && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(batch, "dispatched")
                                }
                                disabled={busy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <Truck className="h-3.5 w-3.5" />
                                Mark Dispatched
                              </button>
                            )}

                            {isDispatched && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(batch, "delivered")
                                }
                                disabled={busy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark Delivered
                              </button>
                            )}

                            {isOpen && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleStatusChange(batch, "cancelled")
                                }
                                disabled={busy}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel Batch
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDelete(batch)}
                              disabled={busy || !canDelete}
                              title={
                                canDelete
                                  ? "Delete batch"
                                  : "Batches with confirmed paid orders cannot be deleted."
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {busy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / tablet cards */}
          <div className="space-y-3 lg:hidden">
            {batches.map((batch) => {
              const totalKg = Number(batch.totalKg || 0);
              const availableKg = Number(batch.availableKg || 0);
              const soldKg = Math.max(0, totalKg - availableKg);
              const isOpen = batch.status === "open";
              const isDispatched = batch.status === "dispatched";
              const busy = busyId === batch._id;
              const canDelete = soldKg <= 0;

              return (
                <article
                  key={batch._id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                      {batch.image ? (
                        <BatchImage
                          src={batch.image}
                          alt={batch.title || batch.cropName || "Batch"}
                          category={batch.category}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                          <Sprout className="h-6 w-6 text-emerald-600/70" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-stone-900">
                          {batch.title || "Untitled batch"}
                        </p>
                        <BatchStatusBadge status={batch.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {batch.cropName || "Crop"} ·{" "}
                        {batch.district || "Bangladesh"}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-stone-700">
                        {formatBdt(batch.pricePerKg)} / kg
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-stone-50 p-3 text-xs">
                    <div>
                      <p className="text-stone-500">Harvest date</p>
                      <p className="font-semibold text-stone-900">
                        {formatDate(batch.harvestDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-stone-500">Stock</p>
                      <p className="font-semibold text-stone-900">
                        {formatNumber(soldKg)} / {formatNumber(totalKg)} kg sold
                      </p>
                      <p className="text-stone-500">
                        {formatNumber(availableKg)} kg available
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/operator/my-batches/${batch._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Orders
                    </Link>

                    {isOpen && (
                      <button
                        type="button"
                        onClick={() => setEditingBatch(batch)}
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                    )}

                    {isOpen && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(batch, "dispatched")
                        }
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        Mark Dispatched
                      </button>
                    )}

                    {isDispatched && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(batch, "delivered")
                        }
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Delivered
                      </button>
                    )}

                    {isOpen && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusChange(batch, "cancelled")
                        }
                        disabled={busy}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel Batch
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(batch)}
                      disabled={busy || !canDelete}
                      title={
                        canDelete
                          ? "Delete batch"
                          : "Batches with confirmed paid orders cannot be deleted."
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {editingBatch && (
        <EditBatchModal
          batch={editingBatch}
          onClose={() => setEditingBatch(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
