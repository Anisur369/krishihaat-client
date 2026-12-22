import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  HandCoins,
  Leaf,
  MapPin,
  Scale,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Sprout,
  Store,
  Truck,
  Users,
} from "lucide-react";

export const metadata = {
  title: "About & How It Works",
  description:
    "Learn how KrishiHaat connects verified farmer cooperatives with users across Bangladesh for transparent, farm-fresh harvest pre-orders.",
};

const STATS = [
  { label: "Districts covered", value: "64" },
  { label: "Middlemen in the chain", value: "0" },
  { label: "Account roles", value: "3" },
  { label: "Payment gateway", value: "SSLCommerz" },
];

const STEPS = [
  {
    step: "01",
    title: "Browse open harvests",
    description:
      "Explore open harvest batches from admin-verified farmer cooperatives, with crop, district, farm name, price per kg and the expected harvest date shown up front.",
    icon: SearchCheck,
  },
  {
    step: "02",
    title: "Pre-order in kilograms",
    description:
      "Choose a whole-kilogram quantity that meets the batch minimum. The live total is calculated before you commit, so there are no surprises at checkout.",
    icon: Scale,
  },
  {
    step: "03",
    title: "Pay securely",
    description:
      "Complete your BDT payment through SSLCommerz. KrishiHaat verifies the transaction on the server before deducting inventory, which prevents overselling.",
    icon: ShieldCheck,
  },
  {
    step: "04",
    title: "Track to delivery",
    description:
      "Follow your order from Pending to Confirmed, Dispatched and Delivered inside your dashboard, with refund protection if a harvest cannot be fulfilled.",
    icon: Truck,
  },
];

const ROLES = [
  {
    title: "User",
    subtitle: "Pre-order farm-fresh harvests",
    icon: Users,
    accent: "border-sky-200 bg-sky-50 text-sky-800",
    points: [
      "Browse and filter open harvest batches",
      "Pre-order in kilograms with transparent pricing",
      "Pay online and track every order status",
      "Ask the AI Harvest Assistant for recommendations",
    ],
  },
  {
    title: "Operator",
    subtitle: "Sell harvests as a cooperative",
    icon: Sprout,
    accent: "border-emerald-200 bg-emerald-50 text-emerald-800",
    points: [
      "Publish harvest batches after admin verification",
      "Set quantities, minimums and delivery charges",
      "See incoming pre-orders for each batch",
      "Update batch and order statuses as harvest moves",
    ],
  },
  {
    title: "Admin",
    subtitle: "Keep the marketplace trustworthy",
    icon: ShieldCheck,
    accent: "border-amber-200 bg-amber-50 text-amber-800",
    points: [
      "Manage the crop catalogue and categories",
      "Verify or unverify operator accounts",
      "Monitor all batches and platform payments",
      "Watch revenue and platform activity",
    ],
  },
];

const PROMISES = [
  "Only admin-verified cooperatives can publish harvest batches.",
  "Prices, delivery charges and totals are calculated on the server.",
  "Inventory is locked only after a payment is validated.",
  "Operators see only their own batches and the orders on them.",
  "Users see only their own orders and payment history.",
];

export default function AboutPage() {
  return (
    <main className="bg-stone-50">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-stone-200/80 bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
              <Leaf className="h-3.5 w-3.5" />
              About KrishiHaat
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
              From the field to your kitchen,
              <span className="block text-emerald-700">without the middlemen.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg">
              KrishiHaat is a harvest pre-order marketplace for Bangladesh.
              Farmer cooperatives publish upcoming harvests, users reserve the
              quantity they need in kilograms, and payment is protected online
              — so growers earn fairly and households receive traceable,
              farm-fresh produce.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/batches"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Browse Harvest Batches
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                Join KrishiHaat
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-sm backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white">
                  <Sprout className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-stone-900">
                    Our mission
                  </p>
                  <p className="text-xs text-stone-500">
                    Fair prices, real traceability
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                Small and mid-sized cooperatives often lose a large share of
                their harvest value to layers of middlemen. KrishiHaat removes
                those layers: operators list directly, users pre-order directly,
                and every payment is recorded transparently.
              </p>
              <ul className="mt-5 space-y-2.5">
                {PROMISES.slice(0, 3).map((promise) => (
                  <li key={promise} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-xs leading-relaxed text-stone-600">
                      {promise}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-emerald-100/80 bg-white/70">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center sm:text-left">
                <dt className="text-xs font-medium uppercase tracking-wide text-stone-500">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-2xl font-bold text-stone-900">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              How it works
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              Four simple steps from harvest to home
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              Every step is designed to be clear for users, practical for
              operators and accountable for admins.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <article
                  key={step.step}
                  className="relative flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
                >
                  <span className="absolute right-5 top-5 text-3xl font-bold text-stone-100">
                    {step.step}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-stone-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    {step.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="border-y border-stone-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              Built for three roles
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              One platform, three clear experiences
            </h2>
            <p className="text-sm leading-relaxed text-stone-600 sm:text-base">
              Each account role gets its own dashboard and permissions, so
              everyone sees exactly what they need.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <article
                  key={role.title}
                  className="flex h-full flex-col rounded-2xl border border-stone-200 bg-stone-50 p-6"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${role.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-stone-900">
                        {role.title}
                      </h3>
                      <p className="text-xs text-stone-500">{role.subtitle}</p>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {role.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span className="text-sm leading-relaxed text-stone-600">
                          {point}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI assistant */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-700 via-emerald-800 to-stone-900 p-8 text-white sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-50">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Harvest Assistant
                </span>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Tell us what you need. We will find the harvest.
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
                  Ask in plain language — for example, “I need 10 kg of good
                  mango in Dhaka this month” — and the assistant recommends
                  matching open batches using live data from the KrishiHaat
                  database. It runs on Google Gemini through our own secure
                  server, so the API key never reaches the browser.
                </p>
                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <Link
                    href="/batches?ai=1"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    <Bot className="h-4 w-4" />
                    Try the Assistant
                  </Link>
                  <Link
                    href="/batches"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Browse batches manually
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-100/80">
                    Example questions
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm text-emerald-50/90">
                    <li className="rounded-xl bg-white/10 px-3 py-2">
                      “10 kg of good mango in Dhaka this month”
                    </li>
                    <li className="rounded-xl bg-white/10 px-3 py-2">
                      “Fresh vegetables under BDT 60 per kg”
                    </li>
                    <li className="rounded-xl bg-white/10 px-3 py-2">
                      “Honey or dairy batches I can pre-order”
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust + CTA */}
      <section className="border-t border-stone-200/80 bg-stone-50 pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <HandCoins className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-bold text-stone-900">
                    Fair, direct pricing
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    Operators set their own price per kg, minimum order and
                    delivery charge. No hidden commissions are added by the
                    platform.
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <MapPin className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-bold text-stone-900">
                    District-level traceability
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    Every batch shows the cooperative, farm name and district,
                    so you know where your produce is grown.
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <Store className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-bold text-stone-900">
                    Verified operators
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    Admins review operator accounts before verification, and
                    unverified operators cannot publish batches.
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <ShieldCheck className="h-5 w-5 text-emerald-700" />
                  <h3 className="mt-3 text-sm font-bold text-stone-900">
                    Protected payments
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    SSLCommerz handles the transaction, while KrishiHaat
                    validates it server-side before confirming your order.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex h-full flex-col justify-between rounded-3xl border border-emerald-200 bg-emerald-50/70 p-7">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                    Ready to pre-order your next harvest?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">
                    Create a free account, browse open batches and reserve the
                    exact quantity you need. Operators can apply to sell their
                    cooperative&apos;s harvest.
                  </p>
                </div>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
                  >
                    Create an account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
                  >
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
