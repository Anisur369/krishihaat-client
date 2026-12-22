"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Pencil,
  PlusCircle,
  RefreshCw,
  Sprout,
  Trash2,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import { ActiveBadge } from "@/components/dashboard/Badges";
import BatchImage from "@/components/shared/BatchImage";
import useDashboardData from "@/hooks/useDashboardData";
import { apiRequest } from "@/lib/client-auth";

const INPUT_CLASS =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20";

const CATEGORY_SUGGESTIONS = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

const SEASON_SUGGESTIONS = [
  "Winter",
  "Summer",
  "Monsoon",
  "Autumn",
  "Year-round",
];

function CropFormModal({ crop, onClose, onSaved }) {
  const isEdit = Boolean(crop?._id);
  const [form, setForm] = useState({
    name: crop?.name || "",
    category: crop?.category || "",
    season: crop?.season || "",
    image: crop?.image || "",
    description: crop?.description || "",
    isActive: crop?.isActive !== false,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Crop name is required.";
    if (!form.category.trim()) nextErrors.category = "Category is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      season: form.season.trim(),
      image: form.image.trim(),
      description: form.description.trim(),
      isActive: Boolean(form.isActive),
    };

    setSaving(true);
    try {
      const result = isEdit
        ? await apiRequest(`/api/crops/${encodeURIComponent(crop._id)}`, {
            method: "PATCH",
            body: payload,
          })
        : await apiRequest("/api/crops", { method: "POST", body: payload });

      const saved = result?.crop || { ...crop, ...payload };
      onSaved(saved, isEdit ? "edit" : "create");
    } catch (err) {
      setSubmitError(err?.message || "Could not save the crop.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-stone-950/50 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-modal-title"
        className="my-6 w-full max-w-xl rounded-3xl border border-stone-200 bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Sprout className="h-5 w-5" />
            </span>
            <div>
              <h2 id="crop-modal-title" className="text-lg font-bold text-stone-900">
                {isEdit ? "Edit crop" : "Add a new crop"}
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Active crops can be selected by operators when creating batches.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="cursor-pointer rounded-lg p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close crop form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="crop-name"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Crop name *
              </label>
              <input
                id="crop-name"
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="e.g. Himsagar Mango"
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
                htmlFor="crop-category"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Category *
              </label>
              <input
                id="crop-category"
                type="text"
                list="crop-category-options"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                placeholder="e.g. Fruit"
                className={INPUT_CLASS}
              />
              <datalist id="crop-category-options">
                {CATEGORY_SUGGESTIONS.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
              {errors.category && (
                <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="crop-season"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Season
              </label>
              <input
                id="crop-season"
                type="text"
                list="crop-season-options"
                value={form.season}
                onChange={(e) => updateField("season", e.target.value)}
                placeholder="e.g. Summer"
                className={INPUT_CLASS}
              />
              <datalist id="crop-season-options">
                {SEASON_SUGGESTIONS.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="crop-image"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Image URL
              </label>
              <input
                id="crop-image"
                type="text"
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://example.com/crop.jpg or /images/crop-fruit.svg"
                className={INPUT_CLASS}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="crop-description"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500"
              >
                Description
              </label>
              <textarea
                id="crop-description"
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Short note about this crop."
                className={INPUT_CLASS}
              />
            </div>
          </div>

          <label
            htmlFor="crop-active"
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-3.5"
          >
            <input
              id="crop-active"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField("isActive", e.target.checked)}
              className="mt-0.5 h-4 w-4 cursor-pointer accent-emerald-700"
            />
            <span>
              <span className="block text-sm font-semibold text-stone-900">
                Active crop
              </span>
              <span className="mt-0.5 block text-xs text-stone-500">
                Inactive crops stay in existing batches but cannot be chosen for
                new ones.
              </span>
            </span>
          </label>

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
                  {isEdit ? "Save Changes" : "Add Crop"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminCropsPage() {
  const { data, loading, error, refresh, setData } = useDashboardData(
    "/api/crops?all=true"
  );
  const crops = Array.isArray(data?.crops) ? data.crops : [];

  const [modal, setModal] = useState({ open: false, crop: null });
  const [busyId, setBusyId] = useState("");

  const activeCount = crops.filter((crop) => crop.isActive !== false).length;

  const handleSaved = (savedCrop, mode) => {
    setModal({ open: false, crop: null });
    setData((current) => {
      const list = Array.isArray(current?.crops) ? current.crops : [];
      const exists = list.some((crop) => crop._id === savedCrop._id);
      const nextList = exists
        ? list.map((crop) =>
            crop._id === savedCrop._id ? { ...crop, ...savedCrop } : crop
          )
        : [...list, savedCrop];
      nextList.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""))
      );
      return { ...(current || {}), crops: nextList };
    });
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: mode === "edit" ? "Crop updated." : "Crop added.",
      showConfirmButton: false,
      timer: 2400,
    });
  };

  const handleDelete = async (crop) => {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete this crop?",
      html: `This permanently removes <b>${
        crop.name || "this crop"
      }</b>. Crops already used by batches cannot be deleted — mark them inactive instead.`,
      showCancelButton: true,
      confirmButtonText: "Delete crop",
      cancelButtonText: "Keep crop",
      confirmButtonColor: "#be123c",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    setBusyId(crop._id);
    try {
      await apiRequest(`/api/crops/${encodeURIComponent(crop._id)}`, {
        method: "DELETE",
      });
      setData((current) => ({
        ...(current || {}),
        crops: (current?.crops || []).filter((item) => item._id !== crop._id),
      }));
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Crop deleted.",
        showConfirmButton: false,
        timer: 2400,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could not delete crop",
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
            Manage Crops
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {crops.length > 0
              ? `${activeCount} active of ${crops.length} crop${
                  crops.length === 1 ? "" : "s"
                } available to operators.`
              : "Create the crop catalogue operators choose from when adding batches."}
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
          <button
            type="button"
            onClick={() => setModal({ open: true, crop: null })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4" />
            Add Crop
          </button>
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
              className="h-20 animate-pulse rounded-2xl border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : crops.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Sprout className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-stone-900">
            No crops in the catalogue
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-stone-600">
            Add crops such as rice, mango or vegetables so operators can create
            harvest batches.
          </p>
          <button
            type="button"
            onClick={() => setModal({ open: true, crop: null })}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            <PlusCircle className="h-4 w-4" />
            Add Crop
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Crop</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Season</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {crops.map((crop) => {
                  const busy = busyId === crop._id;
                  return (
                    <tr key={crop._id} className="hover:bg-stone-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                            {crop.image ? (
                              <BatchImage
                                src={crop.image}
                                alt={crop.name || "Crop"}
                                category={crop.category}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-100 to-stone-100">
                                <Sprout className="h-5 w-5 text-emerald-600/70" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-stone-900">
                              {crop.name || "Unnamed crop"}
                            </p>
                            {crop.description && (
                              <p className="mt-0.5 max-w-[280px] truncate text-xs text-stone-500">
                                {crop.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {crop.category || "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {crop.season || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <ActiveBadge active={crop.isActive !== false} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setModal({ open: true, crop })}
                            disabled={busy}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(crop)}
                            disabled={busy}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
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
      )}

      {modal.open && (
        <CropFormModal
          crop={modal.crop}
          onClose={() => setModal({ open: false, crop: null })}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
