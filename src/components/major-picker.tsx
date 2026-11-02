"use client";

import { useEffect, useId, useRef, useState } from "react";
import { searchMajors } from "@/lib/major-search";
import { MAJORS } from "@/lib/majors";
import { MAJORS_MAX } from "@/lib/rules";
import { XIcon } from "./icons";

export function MajorPicker({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string[];
  onChange: (majors: string[]) => void;
  invalid?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const refocus = useRef(false);
  const listId = useId();
  const full = value.length >= MAJORS_MAX;
  const options = searchMajors(query, MAJORS).filter((m) => !value.includes(m));

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // The input is hidden while the list is full, so focus it once a removal brings it back.
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    inputRef.current?.focus();
  }, [value]);

  function pick(major: string) {
    onChange([...value, major]);
    setQuery("");
    setActive(0);
    if (value.length + 1 >= MAJORS_MAX) setOpen(false);
  }

  function remove(major: string) {
    refocus.current = true;
    onChange(value.filter((m) => m !== major));
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (options.length ? (i + step + options.length) % options.length : 0));
    } else if (e.key === "Enter" && (open || query)) {
      e.preventDefault();
      if (options[active]) pick(options[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && !query && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="relative">
      <div
        onClick={() => inputRef.current?.focus()}
        className={`flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-lg border bg-white px-1.5 py-1.5 transition-[border-color,box-shadow] has-focus:border-purple-700 has-focus:ring-3 has-focus:ring-purple-700/15 ${invalid ? "border-red-500" : "border-slate-300 hover:border-slate-400"}`}
      >
        {value.map((m) => (
          <span key={m} className="inline-flex h-7 items-center gap-1 rounded-md bg-slate-100 pr-1 pl-2 text-sm font-medium text-slate-800">
            {m}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                remove(m);
              }}
              aria-label={`Remove ${m}`}
              className="flex size-5 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-200 hover:text-slate-900"
            >
              <XIcon className="size-3.5" />
            </button>
          </span>
        ))}
        {!full && (
          <input
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && options[active] ? `${listId}-${active}` : undefined}
            aria-invalid={invalid || undefined}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            className="h-7 min-w-32 flex-1 bg-transparent px-2 text-[15px] text-slate-900 outline-none"
          />
        )}
      </div>
      {open && !full && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg shadow-slate-900/5"
        >
          {options.length === 0 && <li className="px-3.5 py-2 text-[15px] text-slate-500">No match</li>}
          {options.map((m, i) => (
            <li
              key={m}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(m);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3.5 py-2 text-[15px] ${i === active ? "bg-slate-100 text-slate-900" : "text-slate-700"}`}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
