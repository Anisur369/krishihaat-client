"use client";

import { useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Leaf,
  Loader2,
  Mail,
} from "lucide-react";
import { requestPasswordReset } from "@/lib/auth-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");

  const fetchDevResetUrl = async (address) => {
    // Only available outside production when no email provider is configured.
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        const res = await fetch(
          `/api/dev/reset-link?email=${encodeURIComponent(address)}`,
          { cache: "no-store" }
        );
        if (!res.ok) return "";
        const data = await res.json().catch(() => ({}));
        if (data?.url) return data.url;
      } catch {
        return "";
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    return "";
  };

  const showError = (message) => {
    setError(message);
    Swal.fire({
      icon: "error",
      title: "Could not send reset link",
      text: message,
      confirmButtonColor: "#047857",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = email.trim();
    if (!trimmed) {
      showError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const { error: resetError } = await requestPasswordReset({
        email: trimmed,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        throw new Error(
          resetError.message || "Could not send the reset link. Please try again."
        );
      }

      const devUrl = await fetchDevResetUrl(trimmed);
      setDevResetUrl(devUrl || "");
      setSubmitted(true);
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: devUrl
          ? "Reset link ready (local dev mode)."
          : "Password reset link sent.",
        showConfirmButton: false,
        timer: 2800,
        timerProgressBar: true,
      });
    } catch (err) {
      showError(
        err?.message || "Something went wrong. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(4,120,87,0.12),transparent_60%)]" />

      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="flex flex-col items-center text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <Leaf className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Krishi<span className="text-emerald-700">Haat</span>
            </span>
          </Link>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-900">
            Forgot your password?
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your account email and we will send you a secure link to set
            a new password.
          </p>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                If an account exists for{" "}
                <span className="font-semibold">{email.trim()}</span>, a
                password reset link is on its way. Please check your inbox and
                spam folder.
              </span>
            </div>
            {devResetUrl && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                <p className="font-semibold">
                  Local development mode — email delivery is not configured.
                </p>
                <p className="mt-1 leading-relaxed">
                  Use the one-time reset link below. In production, set{" "}
                  <code className="rounded bg-white/70 px-1 py-0.5 font-mono">
                    RESEND_API_KEY
                  </code>{" "}
                  to send it by email instead.
                </p>
                <a
                  href={devResetUrl}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
                >
                  <KeyRound className="h-4 w-4" />
                  Open Reset Link
                </a>
              </div>
            )}
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-semibold text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError("");
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending reset link...
                  </>
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    Send Reset Link
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Remembered your password?{" "}
              <Link
                href="/login"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:text-emerald-600 hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Link>
            </p>
          </>
        )}
      </div>
    </section>
  );
}
