import { Sprout } from "lucide-react";

export default function EmptyState({
  icon: Icon = Sprout,
  title = "Nothing here yet",
  description = "New items will appear here as soon as they are available.",
  action = null,
  className = "",
}) {
  return (
    <div
      className={`rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center ${className}`}
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-stone-900">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-stone-500">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
