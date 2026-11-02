"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { ChevronDownIcon, SearchIcon } from "@/components/icons";
import type { Filters } from "@/lib/filters";
import { TRACKS } from "@/lib/rules";

const FIELD =
  "h-10 rounded-lg border text-[15px] outline-none transition-[border-color,box-shadow] focus:border-purple-700 focus:ring-3 focus:ring-purple-700/15";

function Select({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string;
  label: string;
  value?: string | number;
  options: readonly (string | number)[];
  onChange: () => void;
}) {
  return (
    <div className="relative w-full sm:w-auto">
      <select
        name={name}
        aria-label={label}
        defaultValue={value ?? ""}
        onChange={onChange}
        className={`${FIELD} w-full cursor-pointer appearance-none pr-9 pl-3.5 ${value ? "border-purple-900 bg-purple-50 font-medium text-purple-900" : "border-slate-300 bg-white text-slate-700 hover:border-slate-400"}`}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate-500" />
    </div>
  );
}

export function AdminFilters({ filters, majors, years }: { filters: Filters; majors: string[]; years: number[] }) {
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const router = useRouter();
  const submit = () => {
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form.current!)) if (value) params.set(key, String(value));
    router.replace(params.size ? `/admin?${params}` : "/admin");
  };
  const active = Boolean(filters.track || filters.major || filters.year || filters.q);

  return (
    <form
      ref={form}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <div className="relative w-full sm:w-64">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
        <input
          name="q"
          type="search"
          aria-label="Search by name"
          placeholder="Search by name"
          defaultValue={filters.q ?? ""}
          onChange={() => {
            clearTimeout(timer.current);
            timer.current = setTimeout(submit, 300);
          }}
          className={`${FIELD} w-full border-slate-300 bg-white pr-3.5 pl-9 text-slate-900 hover:border-slate-400`}
        />
      </div>
      <Select name="track" label="Interest" value={filters.track} options={TRACKS} onChange={submit} />
      <Select name="major" label="Major" value={filters.major} options={majors} onChange={submit} />
      <Select name="year" label="Graduation year" value={filters.year} options={years} onChange={submit} />
      {active && (
        <Link href="/admin" className="px-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
          Clear filters
        </Link>
      )}
    </form>
  );
}
