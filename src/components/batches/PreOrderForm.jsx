"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, ShoppingBasket } from "lucide-react";
import Swal from "sweetalert2";
import { useSession } from "@/lib/auth-client";
import { API_BASE } from "@/lib/api";
import { DISTRICTS } from "@/lib/districts";
import { getAccessToken } from "@/lib/client-auth";

export default function PreOrderForm({ batch }) {
  const { data, isPending } = useSession();
  const user = data?.user;
  const pathname = usePathname();
  const router = useRouter();

  const [formOpen, setFormOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const availableKg = Number(batch.availableKg ?? 0);
  const minOrderKg = Number(batch.minOrderKg ?? 1);
  const pricePerKg = Number(batch.pricePerKg ?? batch.pricePerkg ?? 0);
  const deliveryCharge = Number(batch.deliveryCharge ?? 0);
  const status = batch.status || "open";
  const harvestPassed = Boolean(batch.harvestPassed);
  const isSoldOut = availableKg <= 0;
  const canOrder = status === "open" && !isSoldOut && !harvestPassed;

  const role = (user?.role || "user").toLowerCase();
  const quantityNumber = Number(quantity);
  const total =
    Number.isFinite(quantityNumber) && quantityNumber > 0
      ? quantityNumber * pricePerKg + deliveryCharge
      : 0;

  const showError = (message) => {
    setError(message);
    Swal.fire({
      icon: "error",
      title: "Could not place pre-order",
      text: message,
      confirmButtonColor: "#047857",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      showError("Quantity must be a whole number of kg.");
      return;
    }
    if (qty < minOrderKg) {
      showError(`Minimum order for this batch is ${minOrderKg} kg.`);
      return;
    }
    if (qty > availableKg) {
      showError(`Only ${availableKg} kg is available in this batch.`);
      return;
    }
    if (!phone.trim()) {
      showError("Please enter your phone number.");
      return;
    }
    if (!district) {
      showError("Please select your delivery district.");
      return;
    }
    if (!address.trim()) {
      showError("Please enter your delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batchId: batch._id || batch.id,
          buyerPhone: phone.trim(),
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
          quantityKg: qty,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.message || "Failed to place your pre-order.");
      }
      const orderId = payload?.orderId;
      if (!orderId) {
        throw new Error("Order was saved but no order id was returned.");
      }

      await Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Order confirmed — proceeding to payment...",
        showConfirmButton: false,
        timer: 1200,
        timerProgressBar: true,
      });

      router.push(`/payment/${orderId}`);
      router.refresh();
    } catch (err) {
      showError(err?.message || "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <button
        type="button"
        disabled
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-500"
      >
        <Loader2 className="h-4 w-4 animate-spin" />
        Checking account...
      </button>
    );
  }

  if (!user) {
    return (
      <div className="mt-6">
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          <ShoppingBasket className="h-4 w-4" />
          Sign in to Pre-order
        </Link>
        <p className="mt-2 text-center text-xs text-stone-500">
          Only users can place pre-orders.
        </p>
      </div>
    );
  }

  if (role !== "user") {
    return (
      <p className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm font-medium text-stone-600">
        Only users can place orders.
      </p>
    );
  }

  if (!canOrder) {
    const reason = isSoldOut
      ? "This batch is sold out."
      : status !== "open"
      ? "This batch is no longer accepting pre-orders."
      : "The harvest date for this batch has passed.";
    return (
      <div className="mt-6">
        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-500"
        >
          Pre-order unavailable
        </button>
        <p className="mt-2 text-center text-xs text-stone-500">{reason}</p>
      </div>
    );
  }

  if (!formOpen) {
    return (
      <button
        type="button"
        onClick={() => setFormOpen(true)}
        className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
      >
        <ShoppingBasket className="h-4 w-4" />
        Pre-order Now
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Name
          </label>
          <input
            type="text"
            readOnly
            value={user.name || ""}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
            Email
          </label>
          <input
            type="email"
            readOnly
            value={user.email || ""}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Phone
        </label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="01XXXXXXXXX"
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Delivery District
        </label>
        <select
          required
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        >
          <option value="">Select a district</option>
          {DISTRICTS.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Delivery Address
        </label>
        <textarea
          required
          rows={3}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="House, road, area"
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-500">
          Quantity (kg)
        </label>
        <input
          type="number"
          required
          min={minOrderKg}
          max={availableKg}
          step={1}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder={`${minOrderKg} - ${availableKg} kg`}
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        <p className="mt-1.5 text-xs text-stone-500">
          Minimum {minOrderKg} kg, maximum {availableKg} kg.
        </p>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-emerald-900">
            {quantityNumber > 0 ? quantityNumber : 0} kg × BDT{" "}
            {pricePerKg.toLocaleString("en-US")}
          </span>
          <span className="font-semibold text-emerald-900">
            BDT{" "}
            {(quantityNumber > 0 ? quantityNumber * pricePerKg : 0).toLocaleString(
              "en-US"
            )}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-3 text-emerald-800">
          <span>Delivery charge</span>
          <span>BDT {deliveryCharge.toLocaleString("en-US")}</span>
        </div>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-emerald-200 pt-2 font-bold text-emerald-900">
          <span>Total</span>
          <span>BDT {total.toLocaleString("en-US")}</span>
        </div>
      </div>

      {error && (
        <p className="flex items-start gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming order...
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Confirm Order
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => setFormOpen(false)}
          disabled={submitting}
          className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
