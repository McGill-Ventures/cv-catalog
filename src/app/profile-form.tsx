"use client";

import { useRef, useState, useTransition } from "react";
import { CheckIcon, ChevronDownIcon, FileIcon } from "@/components/icons";
import { MajorPicker } from "@/components/major-picker";
import { ui } from "@/components/ui";
import type { CheckResult } from "@/lib/cv-check/types";
import type { FieldErrors } from "@/lib/profile";
import { CV_BUCKET, CV_MAX_BYTES, CV_MAX_PAGES, NAME_MAX, TRACKS, gradYearOptions, pendingCvPath } from "@/lib/rules";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "./member";
import { saveProfile } from "./actions";
import { CvReport, reportStatus } from "./cv-report";

function cvFileError(file: File) {
  if (file.type !== "application/pdf") return "CV must be a PDF.";
  if (file.size > CV_MAX_BYTES) return "CV must be 5 MB or less.";
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className={ui.error}>
      {message}
    </p>
  ) : null;
}

export function ProfileForm({
  userId,
  profile,
  onDone,
}: {
  userId: string;
  profile: Profile | null;
  onDone?: () => void;
}) {
  const [name, setName] = useState(profile?.name ?? "");
  const [majors, setMajors] = useState<string[]>(profile?.majors ?? []);
  const [gradYear, setGradYear] = useState(profile?.gradYear ? String(profile.gradYear) : "");
  const [tracks, setTracks] = useState<string[]>(profile?.tracks ?? []);
  const [consent, setConsent] = useState(false);
  const [fileName, setFileName] = useState<string>();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [report, setReport] = useState<CheckResult | "loading">();
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const checkId = useRef(0);
  const hasCv = profile !== null;
  const years = gradYearOptions();
  if (profile?.gradYear && !years.includes(profile.gradYear)) years.unshift(profile.gradYear);

  function setCvError(cv?: string) {
    setErrors((e) => ({ ...e, cv }));
  }

  async function pickCv(file?: File) {
    setFileName(file?.name);
    const id = ++checkId.current;
    const invalid = file && cvFileError(file);
    setCvError(invalid);
    setReport(file && !invalid ? "loading" : undefined);
    if (!file || invalid) return;
    try {
      // Next folds typeof window at build time, so the server bundle drops pdf.js.
      const { checkCv } = await (typeof window === "object" ? import("@/lib/cv-check") : Promise.reject());
      const result = await checkCv(new Uint8Array(await file.arrayBuffer()));
      if (id !== checkId.current) return;
      setReport(result);
      if (result.pages > CV_MAX_PAGES) setCvError(`CV must be ${CV_MAX_PAGES} pages or less.`);
    } catch {
      // Unreadable PDFs get a real error from the server on save.
      if (id === checkId.current) setReport(undefined);
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      const file = fileRef.current?.files?.[0];
      if (file) {
        const invalid = cvFileError(file);
        if (invalid) return setErrors({ cv: invalid });
        const { error } = await createClient()
          .storage.from(CV_BUCKET)
          .upload(pendingCvPath(userId), file, { upsert: true, contentType: "application/pdf" });
        if (error) return setErrors({ cv: "Upload failed. Try again." });
      }
      const result = await saveProfile({ name, majors, gradYear: Number(gradYear), tracks, consent, newCv: Boolean(file) });
      setErrors(result.errors ?? {});
      if (result.ok) onDone?.();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-7">
      <h1 className={ui.title}>{hasCv ? "Edit profile" : "Your profile"}</h1>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className={ui.label}>
          Name
        </label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={NAME_MAX}
          autoComplete="name"
          className={ui.input}
        />
        <FieldError message={errors.name} />
      </div>

      <div className="grid gap-7 sm:grid-cols-[1fr_11rem] sm:gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="majors" className={ui.label}>
            Major
          </label>
          <MajorPicker id="majors" value={majors} onChange={setMajors} invalid={Boolean(errors.majors)} />
          <FieldError message={errors.majors} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="gradYear" className={ui.label}>
            Graduation year
          </label>
          <div className="relative">
            <select
              id="gradYear"
              value={gradYear}
              onChange={(e) => setGradYear(e.target.value)}
              required
              className={`${ui.input} cursor-pointer appearance-none pr-10`}
            >
              <option value="" disabled />
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-slate-500" />
          </div>
          <FieldError message={errors.gradYear} />
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${ui.label} mb-1.5`}>Interests</legend>
        <div className="flex flex-wrap gap-2">
          {TRACKS.map((track) => {
            const on = tracks.includes(track);
            return (
              <label
                key={track}
                className={`inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 text-[15px] font-medium transition-colors select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple-700 ${on ? "border-purple-900 bg-purple-50 text-purple-900" : "border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50"}`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) =>
                    setTracks(e.target.checked ? [...tracks, track] : tracks.filter((t) => t !== track))
                  }
                  className="sr-only"
                />
                {on && <CheckIcon className="-ml-0.5 size-4" />}
                {track}
              </label>
            );
          })}
        </div>
        <FieldError message={errors.tracks} />
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <span className={ui.label}>CV</span>
        <label
          htmlFor="cv"
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-slate-300 hover:bg-slate-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-purple-700"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <FileIcon className="size-5" />
          </span>
          <span className={`min-w-0 flex-1 truncate text-[15px] ${fileName || hasCv ? "font-semibold" : "text-slate-500"}`}>
            {fileName ?? (hasCv ? "Current CV" : "No file chosen")}
          </span>
          <span className={`${ui.secondarySmall} pointer-events-none`}>
            {fileName ? "Change" : hasCv ? "Replace" : "Choose file"}
          </span>
          <input
            id="cv"
            ref={fileRef}
            type="file"
            accept="application/pdf"
            required={!hasCv}
            onChange={(e) => pickCv(e.target.files?.[0])}
            className="sr-only"
          />
        </label>
        <FieldError message={errors.cv} />
        <p role="status" className="sr-only">
          {reportStatus(report)}
        </p>
        {report && (
          <div className="mt-1.5">
            <CvReport result={report} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="flex cursor-pointer items-start gap-3 text-[15px] text-slate-700">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            required
            className="mt-0.5 size-4 shrink-0 cursor-pointer accent-purple-900"
          />
          <span>
            I agree that McGill Ventures shares my profile and CV with recruiters, some of whom pay the club for
            access.{" "}
            <a
              href="https://www.mcgillvc.ca/cv-catalogue/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-slate-900 underline underline-offset-2 hover:text-purple-900"
            >
              Privacy policy
            </a>
          </span>
        </label>
        <FieldError message={errors.consent} />
      </div>

      <FieldError message={errors.form} />

      <div className="flex gap-2 border-t border-slate-200 pt-5">
        <button type="submit" disabled={pending} className={ui.primary}>
          {pending ? "Saving…" : "Save"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} disabled={pending} className={ui.secondary}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
