"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "@/components/icons";
import { type Filters, hasFilters } from "@/lib/filters";
import { TRACKS } from "@/lib/rules";

const FIELD =
  "h-10 rounded-lg border text-[15px] outline-none transition-[border-color,box-shadow] focus-visible:border-purple-700 focus-visible:ring-3 focus-visible:ring-purple-700/15";

function MultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly (string | number)[];
  selected: (string | number)[];
  onChange: (next: (string | number)[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const summary = selected.length === 0 ? label : selected.length === 1 ? String(selected[0]) : `${label} · ${selected.length}`;

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={root} className="relative w-full sm:w-auto">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`${label}: ${selected.length ? selected.join(", ") : "all"}`}
        onClick={() => setOpen(!open)}
        className={`${FIELD} flex w-full cursor-pointer items-center justify-between gap-2 pr-3 pl-3.5 sm:w-auto ${selected.length ? "border-purple-900 bg-purple-50 font-medium text-purple-900" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"}`}
      >
        <span className="max-w-56 truncate">{summary}</span>
        <ChevronDownIcon className="size-4 shrink-0 text-slate-500" />
      </button>
      <fieldset
        hidden={!open}
        className="absolute z-10 mt-1 max-h-72 w-full min-w-56 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg shadow-slate-900/5 sm:w-max"
      >
        <legend className="sr-only">{label}</legend>
        {options.map((o) => {
          const on = selected.includes(o);
          return (
            <label
              key={o}
              className="flex cursor-pointer items-center gap-2.5 px-3.5 py-2 text-[15px] text-slate-700 hover:bg-slate-50 has-focus-visible:bg-slate-100"
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => onChange(on ? selected.filter((v) => v !== o) : [...selected, o])}
                className="sr-only"
              />
              <span
                className={`flex size-4 shrink-0 items-center justify-center rounded border ${on ? "border-purple-900 bg-purple-900 text-white" : "border-slate-300 bg-white"}`}
              >
                {on && <CheckIcon className="size-3" />}
              </span>
              {o}
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}

export function AdminFilters({
  filters,
  sort,
  majors,
  years,
}: {
  filters: Filters;
  sort?: string;
  majors: string[];
  years: number[];
}) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState(filters);
  const [synced, setSynced] = useState(JSON.stringify(filters));
  // The URL is the source of truth, so pick up changes from Clear filters or the back button.
  if (JSON.stringify(filters) !== synced) {
    setSynced(JSON.stringify(filters));
    setState(filters);
  }

  function go(next: Filters) {
    setState(next);
    const params = new URLSearchParams();
    for (const t of next.tracks) params.append("track", t);
    for (const m of next.majors) params.append("major", m);
    for (const y of next.years) params.append("year", String(y));
    if (next.q) params.set("q", next.q);
    if (sort) params.set("sort", sort);
    router.replace(params.size ? `/admin?${params}` : "/admin", { scroll: false });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:w-64">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          aria-label="Search by name"
          placeholder="Search by name"
          value={state.q ?? ""}
          onChange={(e) => {
            const next = { ...state, q: e.target.value || undefined };
            setState(next);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => go(next), 300);
          }}
          className={`${FIELD} w-full border-slate-300 bg-white pr-3.5 pl-9 text-slate-900 hover:border-slate-400`}
        />
      </div>
      <MultiSelect
        label="Interest"
        options={TRACKS}
        selected={state.tracks}
        onChange={(v) => go({ ...state, tracks: v as string[] })}
      />
      <MultiSelect
        label="Major"
        options={majors}
        selected={state.majors}
        onChange={(v) => go({ ...state, majors: v as string[] })}
      />
      <MultiSelect
        label="Graduation year"
        options={years}
        selected={state.years}
        onChange={(v) => go({ ...state, years: v as number[] })}
      />
      {hasFilters(state) && (
        <Link
          href={sort ? `/admin?sort=${sort}` : "/admin"}
          className="text-sm font-semibold text-slate-600 hover:text-slate-900 sm:px-2"
        >
          Clear filters
        </Link>
      )}
    </div>
  );
}
