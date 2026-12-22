"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Bot,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/client-auth";

const SAMPLE_PROMPTS = [
  "I need 10 kg of good mango in Dhaka this month",
  "Which fresh vegetables are available under BDT 60 per kg?",
  "Show me honey or dairy batches I can pre-order now",
];

const GREETING = {
  role: "assistant",
  text:
    "Assalamu alaikum! I am your KrishiHaat Harvest Assistant. Tell me the crop, quantity and district you need, and I will recommend open harvest batches from verified cooperatives.",
};

function Bubble({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex max-w-[85%] items-start gap-2 ${
          isUser ? "flex-row-reverse" : ""
        }`}
      >
        <span
          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
            isUser
              ? "bg-emerald-700 text-white"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
          }`}
        >
          {isUser ? (
            <UserRound className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Bot className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <p
          className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-emerald-700 text-white"
              : "border border-stone-200 bg-white text-stone-700"
          }`}
        >
          {message.text}
        </p>
      </div>
    </div>
  );
}

export default function HarvestAssistant() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, isPending } = useSession();

  const user = data?.user;
  const role = String(user?.role || "user").toLowerCase();
  const isUserRole = Boolean(user) && role === "user";

  const aiRequested = searchParams.get("ai") === "1";
  const [manualOpen, setManualOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = manualOpen || (aiRequested && !dismissed);

  const [messages, setMessages] = useState([GREETING]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);

  useEffect(() => {
    if (!open || !listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages, loading, error]);

  const close = () => {
    setManualOpen(false);
    if (aiRequested) {
      setDismissed(true);
      const params = new URLSearchParams(searchParams.toString());
      params.delete("ai");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = prompt.trim();
    if (!value || loading) return;

    if (!user) {
      setError("Please sign in with a User account to chat with the assistant.");
      return;
    }
    if (!isUserRole) {
      setError("The Harvest Assistant is available to User accounts only.");
      return;
    }

    setError("");
    setPrompt("");
    setMessages((previous) => [...previous, { role: "user", text: value }]);
    setLoading(true);

    try {
      const result = await apiRequest("/api/ai/assistant", {
        method: "POST",
        body: { prompt: value },
      });
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text:
            result?.reply ||
            "I could not find a recommendation for that. Please try another crop, district or quantity.",
        },
      ]);
    } catch (requestError) {
      const status = requestError?.status;
      let message = requestError?.message || "Something went wrong. Please try again.";
      if (status === 429) {
        message =
          "The AI free-tier limit has been reached. Please try again in a little while.";
      } else if (status === 503) {
        message =
          "The AI assistant is not configured on the server yet. Please try again later.";
      } else if (status === 401) {
        message = "Your session has expired. Please sign in again.";
      } else if (status === 403) {
        const serverMessage = String(requestError?.message || "");
        if (/user not found/i.test(serverMessage)) {
          message = "Your account could not be found. Please sign in again.";
        } else if (/buyer|user/i.test(serverMessage)) {
          message = "The Harvest Assistant is available to User accounts only.";
        }
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-800 sm:bottom-6 sm:right-6"
          aria-label="Open the AI Harvest Assistant"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Ask Harvest AI</span>
          <span className="sm:hidden">AI</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-stone-950/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="harvest-assistant-title"
            className="flex h-[85vh] w-full flex-col overflow-hidden rounded-t-3xl border border-stone-200 bg-stone-50 shadow-2xl sm:h-[600px] sm:max-w-lg sm:rounded-3xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-stone-200 bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 text-white">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="harvest-assistant-title"
                    className="text-base font-bold text-stone-900"
                  >
                    Harvest Assistant
                  </h2>
                  <p className="text-xs text-stone-500">
                    AI recommendations from open KrishiHaat batches
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close assistant"
                className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div
              ref={listRef}
              className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
            >
              {isPending ? (
                <div className="flex items-center justify-center gap-2 py-10 text-sm text-stone-500">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                  Checking your account...
                </div>
              ) : !user ? (
                <div className="mx-auto max-w-sm rounded-2xl border border-amber-200 bg-amber-50 p-5 text-center">
                  <MessageCircle className="mx-auto h-8 w-8 text-amber-700" />
                  <h3 className="mt-2 text-sm font-bold text-amber-900">
                    Sign in to chat
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-amber-800">
                    The Harvest Assistant uses your account to recommend batches
                    you can pre-order. Please sign in or create a User account.
                  </p>
                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent(
                        "/batches?ai=1"
                      )}`}
                      className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              ) : !isUserRole ? (
                <div className="mx-auto max-w-sm rounded-2xl border border-stone-200 bg-white p-5 text-center">
                  <AlertCircle className="mx-auto h-8 w-8 text-stone-400" />
                  <h3 className="mt-2 text-sm font-bold text-stone-900">
                    User accounts only
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">
                    You are signed in as an{" "}
                    <span className="font-semibold capitalize">{role}</span>.
                    The Harvest Assistant is available to User accounts, which
                    can pre-order harvest batches.
                  </p>
                  <Link
                    href={`/dashboard/${role}`}
                    className="mt-4 inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Go to my dashboard
                  </Link>
                </div>
              ) : (
                <>
                  {messages.map((message, index) => (
                    <Bubble key={`${message.role}-${index}`} message={message} />
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-500">
                        <span className="flex gap-1" aria-hidden="true">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:-0.2s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600 [animation-delay:-0.1s]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-emerald-600" />
                        </span>
                        Checking open batches...
                      </div>
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-800"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  {messages.length === 1 && !loading && (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                        Try asking
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {SAMPLE_PROMPTS.map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => setPrompt(sample)}
                            className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-stone-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                          >
                            {sample}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="border-t border-stone-200 bg-white px-4 py-3 sm:px-5"
            >
              <div className="flex items-end gap-2">
                <label htmlFor="harvest-assistant-prompt" className="sr-only">
                  Ask the Harvest Assistant
                </label>
                <textarea
                  id="harvest-assistant-prompt"
                  rows={1}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSubmit(event);
                    }
                  }}
                  disabled={!isUserRole || loading}
                  placeholder={
                    isUserRole
                      ? "e.g. 10 kg mango in Dhaka this month"
                      : "Sign in as a User to chat"
                  }
                  className="max-h-28 min-h-[42px] flex-1 resize-y rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-stone-100"
                />
                <button
                  type="submit"
                  disabled={!isUserRole || loading || !prompt.trim()}
                  className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-stone-300"
                  aria-label="Send message"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="mt-1.5 text-[10px] text-stone-400">
                Powered by Google Gemini. Answers use live open batch data.
              </p>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
