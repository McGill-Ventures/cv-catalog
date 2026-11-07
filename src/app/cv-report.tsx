"use client";

import { useRef, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { ui } from "@/components/ui";
import { allFixesPrompt, fixable, promptFor } from "@/lib/cv-check/prompts";
import type { Check, CheckResult, Status } from "@/lib/cv-check/types";

const BADGE: Record<Status, [string, string]> = {
  fail: ["Issue", "bg-red-50 text-red-700"],
  warn: ["Warning", "bg-amber-50 text-amber-800"],
  info: ["Note", "bg-slate-100 text-slate-700"],
  pass: ["OK", "bg-green-50 text-green-700"],
};

function verdict(score: number) {
  if (score >= 80) return ["Looking great", "text-green-700"];
  if (score >= 60) return ["Good, with some fixes", "text-amber-700"];
  return ["Needs work", "text-red-700"];
}

export function reportStatus(result?: CheckResult | "loading") {
  if (!result) return "";
  if (result === "loading") return "Checking your CV…";
  const count = (n = 0, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return `CV check: ${result.score} out of 100, ${count(result.counts.fail, "issue")}, ${count(result.counts.warn, "warning")}.`;
}

function CopyButton({ label, text }: { label: string; text: () => string }) {
  const [state, setState] = useState<"copied" | "failed">();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <button
      type="button"
      className={ui.secondarySmall}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
          setState("copied");
        } catch {
          setState("failed");
        }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setState(undefined), 2000);
      }}
    >
      {state === "copied" && <CheckIcon className="-ml-0.5 size-4" />}
      {state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : label}
    </button>
  );
}

function Row({ check, open }: { check: Check; open: boolean }) {
  const [label, color] = BADGE[check.status];
  return (
    <li className="flex items-start gap-3 px-4 py-3.5">
      <span className={`mt-0.5 w-17 shrink-0 rounded-md px-2 py-0.5 text-center text-[13px] font-semibold ${color}`}>
        {label}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-[15px] font-semibold text-slate-900">{check.title}</p>
        <p className="text-sm text-slate-600">{check.message}</p>
        {open && check.details.length > 0 && (
          <ul className="list-disc pl-4 text-sm break-words text-slate-500">
            {check.details.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        )}
        {open && check.fix && (
          <div className="mt-1.5">
            <CopyButton label="Copy AI prompt" text={() => promptFor(check)} />
          </div>
        )}
      </div>
    </li>
  );
}

export function CvReport({ result }: { result: CheckResult | "loading" }) {
  if (result === "loading") {
    return <p className="text-sm text-slate-500">Checking your CV…</p>;
  }
  const { score, counts, checks } = result;
  const [text, color] = verdict(score);
  const attention = checks.filter((c) => c.status !== "pass");
  const passed = checks.filter((c) => c.status === "pass");
  const fixes = fixable(result).length;

  return (
    <section aria-label="CV check" className="overflow-hidden rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 bg-slate-50 px-4 py-3.5">
        <p className="font-display text-3xl font-bold text-slate-900">
          {score}
          <span className="text-base font-semibold text-slate-500">/100</span>
        </p>
        <div className="min-w-0 flex-1 basis-40">
          <p className={`text-[15px] font-semibold ${color}`}>{text}</p>
          <p className="text-sm text-slate-500">Only you see this</p>
        </div>
        {fixes > 1 && <CopyButton label={`Copy all ${fixes} AI prompts`} text={() => allFixesPrompt(result)} />}
      </div>
      {attention.length > 0 && (
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {attention.map((c) => (
            <Row key={c.id} check={c} open />
          ))}
        </ul>
      )}
      {passed.length > 0 && (
        <details className="group border-t border-slate-200">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
            {counts.pass} passed
            <ChevronDownIcon className="size-4 text-slate-500 transition-transform group-open:rotate-180" />
          </summary>
          <ul className="divide-y divide-slate-200 border-t border-slate-200">
            {passed.map((c) => (
              <Row key={c.id} check={c} open={false} />
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
