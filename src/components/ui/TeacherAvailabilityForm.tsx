"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import {
  AGE_GROUPS,
  CLASS_GROUPS,
  NONE_OF_THE_ABOVE,
  REQUIRED_MESSAGE,
  SHORT_TEXT_MAX_LENGTH,
  TERM_DATES_LONG,
  TERM_DATES_SHORT,
  TEXT_MAX_LENGTH,
  type AgeGroup,
} from "@/lib/teacher-availability/constants";

// Teacher availability & preference form (Term 2, Jan–Mar 2027). Same behaviour as /enquete.
// Deliberately imports nothing from analytics: no Meta Lead / conversion event on submit.

type FormState = {
  website: string;
  fullName: string;
  ageGroups: AgeGroup[];
  classes: string[];
  openSlots: string;
  hoursPerWeek: string;
  substitution: string;
  online: boolean | null;
  oneToOne: boolean | null;
  mediaConsent: boolean | null;
  mediaOptoutReason: string;
  canInvoice: boolean | null;
  collabAgreement: boolean | null;
  termCommitment: boolean | null;
  commitmentNotes: string;
};

type Token = { value: string; fetchedAt: number };

const initialForm: FormState = {
  website: "",
  fullName: "",
  ageGroups: [],
  classes: [],
  openSlots: "",
  hoursPerWeek: "",
  substitution: "",
  online: null,
  oneToOne: null,
  mediaConsent: null,
  mediaOptoutReason: "",
  canInvoice: null,
  collabAgreement: null,
  termCommitment: null,
  commitmentNotes: "",
};

const yesNo = [{ value: true, label: "Yes" }, { value: false, label: "No" }];

// Tokens must be at least 4s old server-side; refresh them proactively once they get old.
const minimumTokenAgeMs = 4_500;
const staleTokenMs = 6 * 60 * 60 * 1000;

const fieldOrder = [
  "fullName", "ageGroups", "classes", "hoursPerWeek", "online", "oneToOne",
  "mediaConsent", "mediaOptoutReason", "canInvoice", "collabAgreement", "termCommitment", "commitmentNotes",
];

function fieldId(field: string) {
  return `teacher-availability-${field}`;
}

async function fetchToken(): Promise<Token> {
  const response = await fetch("/api/teacher-availability/session", { cache: "no-store" });
  if (!response.ok) throw new Error("token");
  const result = await response.json();
  if (!result.token) throw new Error("token");
  return { value: result.token as string, fetchedAt: Date.now() };
}

export function TeacherAvailabilityForm() {
  const topRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef<Token | null>(null);
  const submittingRef = useRef(false);
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetchToken().then((token) => { tokenRef.current = token; }).catch(() => { /* Retried at submit. */ });

    function refreshIfStale() {
      if (document.visibilityState !== "visible") return;
      const current = tokenRef.current;
      if (current && Date.now() - current.fetchedAt < staleTokenMs) return;
      fetchToken().then((token) => { tokenRef.current = token; }).catch(() => { /* Retried at submit. */ });
    }
    document.addEventListener("visibilitychange", refreshIfStale);
    return () => document.removeEventListener("visibilitychange", refreshIfStale);
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    clearError(key);
  }

  function clearError(...fields: string[]) {
    setErrors((current) => {
      if (!fields.some((field) => current[field])) return current;
      const next = { ...current };
      for (const field of fields) delete next[field];
      return next;
    });
    setFormError("");
  }

  function toggleAgeGroup(value: AgeGroup) {
    setForm((current) => ({
      ...current,
      ageGroups: current.ageGroups.includes(value) ? current.ageGroups.filter((item) => item !== value) : [...current.ageGroups, value],
    }));
    clearError("ageGroups");
  }

  // "None of the above" is exclusive with the class boxes.
  function toggleClass(value: string) {
    setForm((current) => {
      const selected = current.classes.includes(value);
      let classes: string[];
      if (value === NONE_OF_THE_ABOVE) classes = selected ? [] : [NONE_OF_THE_ABOVE];
      else classes = selected
        ? current.classes.filter((item) => item !== value)
        : [...current.classes.filter((item) => item !== NONE_OF_THE_ABOVE), value];
      return { ...current, classes };
    });
    clearError("classes");
  }

  // Follow-up answers are cleared when their trigger answer changes back.
  function setMediaConsent(value: boolean) {
    setForm((current) => ({ ...current, mediaConsent: value, mediaOptoutReason: value ? "" : current.mediaOptoutReason }));
    clearError("mediaConsent", "mediaOptoutReason");
  }

  function setCanInvoice(value: boolean) {
    setForm((current) => ({ ...current, canInvoice: value, collabAgreement: value ? null : current.collabAgreement }));
    clearError("canInvoice", "collabAgreement");
  }

  function setTermCommitment(value: boolean) {
    setForm((current) => ({ ...current, termCommitment: value, commitmentNotes: value ? "" : current.commitmentNotes }));
    clearError("termCommitment", "commitmentNotes");
  }

  function focusField(field: string) {
    const element = document.getElementById(fieldId(field));
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    const focusable = element.matches("input, textarea") ? element : element.querySelector<HTMLElement>("input, textarea");
    focusable?.focus({ preventScroll: true });
  }

  function validate() {
    const found: Record<string, string> = {};
    if (form.fullName.trim().length < 2) found.fullName = REQUIRED_MESSAGE;
    if (form.ageGroups.length === 0) found.ageGroups = REQUIRED_MESSAGE;
    if (form.classes.length === 0) found.classes = REQUIRED_MESSAGE;
    if (!form.hoursPerWeek.trim()) found.hoursPerWeek = REQUIRED_MESSAGE;
    if (form.online === null) found.online = REQUIRED_MESSAGE;
    if (form.oneToOne === null) found.oneToOne = REQUIRED_MESSAGE;
    if (form.mediaConsent === null) found.mediaConsent = REQUIRED_MESSAGE;
    else if (!form.mediaConsent && !form.mediaOptoutReason.trim()) found.mediaOptoutReason = REQUIRED_MESSAGE;
    if (form.canInvoice === null) found.canInvoice = REQUIRED_MESSAGE;
    else if (!form.canInvoice && form.collabAgreement === null) found.collabAgreement = REQUIRED_MESSAGE;
    if (form.termCommitment === null) found.termCommitment = REQUIRED_MESSAGE;
    else if (!form.termCommitment && !form.commitmentNotes.trim()) found.commitmentNotes = REQUIRED_MESSAGE;
    return found;
  }

  async function freshToken() {
    const token = await fetchToken();
    tokenRef.current = token;
    const wait = token.fetchedAt + minimumTokenAgeMs - Date.now();
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    return token;
  }

  async function send(token: string) {
    const response = await fetch("/api/teacher-availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ formToken: token, ...form }),
    });
    const result = await response.json().catch(() => ({}));
    return { ok: response.ok, ...result } as { ok: boolean; error?: string; code?: string; field?: string };
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (submittingRef.current) return;

    const found = validate();
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError("");
      focusField(fieldOrder.find((field) => found[field]) || "fullName");
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFormError("");
    try {
      const token = tokenRef.current ?? await freshToken();
      let result = await send(token.value);
      if (!result.ok && result.code === "TOKEN") {
        result = await send((await freshToken()).value);
      }

      if (result.ok) {
        setDone(true);
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (result.field && fieldOrder.includes(result.field)) {
        setErrors({ [result.field]: result.error || REQUIRED_MESSAGE });
        focusField(result.field);
      } else {
        setFormError(result.error || "Something went wrong. Please try again.");
      }
    } catch {
      setFormError("Connection failed. Check your internet connection and try again.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div ref={topRef} className="scroll-mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-[0_18px_60px_rgba(13,43,94,0.10)]">
      <div className="h-1.5 bg-[linear-gradient(90deg,#b91c2e_0_26%,#0d2b5e_26%_74%,#2c7a69_74%)]" aria-hidden="true" />
      <div className="px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
        <Image src="/eh-logo-new.png" alt="English Hills" width={677} height={369} className="h-11 w-auto" priority />
        <h1 className="mt-5 text-2xl font-black leading-tight text-navy-deep sm:text-3xl">Teacher Availability &amp; Preference Form – Term 2</h1>
        {!done && (
          <p className="mt-3 text-base leading-7 text-slate-600">
            Please complete this form to confirm your teaching preferences, weekly availability, and administrative details for Term 2 ({TERM_DATES_LONG}). <span className="text-sm font-semibold text-slate-500">Fields marked with <Required /> are mandatory.</span>
          </p>
        )}
      </div>

      {done ? (
        <div role="status" className="border-t border-slate-200 px-5 py-12 text-center sm:px-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#2c7a69]" aria-hidden="true" />
          <p className="mt-4 text-xl font-black text-navy-deep">Thank you! Your availability and preferences for Term 2 have been received.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(event) => update("website", event.target.value)} />

          <Section title="Section 1: Teacher Profile & Age Preferences">
            <TextField field="fullName" label="1. Full Name (First & Last)" value={form.fullName} error={errors.fullName} onChange={(value) => update("fullName", value)} autoComplete="name" maxLength={SHORT_TEXT_MAX_LENGTH} />

            <CheckboxQuestion field="ageGroups" label="2. Preferred Age Group" hint="(Select all that apply)" error={errors.ageGroups}>
              {AGE_GROUPS.map((group) => (
                <CheckboxOption key={group.value} name="ageGroups" label={group.label} checked={form.ageGroups.includes(group.value)} error={!!errors.ageGroups} onChange={() => toggleAgeGroup(group.value)} />
              ))}
            </CheckboxQuestion>
          </Section>

          <Section title="Section 2: Term 2 Schedule & Availability">
            <CheckboxQuestion field="classes" label={`3. I am willing to teach the following classes in Term 2 (${TERM_DATES_SHORT}):`} hint="(Select all that apply)" error={errors.classes}>
              {CLASS_GROUPS.map((group) => (
                <div key={group.heading} className="space-y-2">
                  <p className="pt-2 text-sm font-extrabold text-slate-700">{group.heading}</p>
                  {group.classes.map((item) => (
                    <CheckboxOption key={item.value} name="classes" label={item.label} checked={form.classes.includes(item.value)} error={!!errors.classes} onChange={() => toggleClass(item.value)} />
                  ))}
                </div>
              ))}
              <div className="space-y-2">
                <p className="pt-2 text-sm font-extrabold text-slate-700">Other:</p>
                <CheckboxOption name="classes" label="None of the above" checked={form.classes.includes(NONE_OF_THE_ABOVE)} error={!!errors.classes} onChange={() => toggleClass(NONE_OF_THE_ABOVE)} />
              </div>
            </CheckboxQuestion>

            <TextAreaField
              field="openSlots"
              question="4. I am also open to teaching new classes in these time slots throughout the week:"
              label="Open Availability (Days & Specific Time Slots)"
              placeholder="Please specify days, times, and age groups you are open to take on."
              value={form.openSlots}
              onChange={(value) => update("openSlots", value)}
            />

            <TextField
              field="hoursPerWeek"
              question="5. I would like to work this number of hours per week:"
              label="Desired Hours per Week"
              placeholder="e.g., 4 hours, 8 hours, 12 hours"
              value={form.hoursPerWeek}
              error={errors.hoursPerWeek}
              onChange={(value) => update("hoursPerWeek", value)}
              maxLength={SHORT_TEXT_MAX_LENGTH}
            />

            <TextAreaField
              field="substitution"
              question="6. I am interested in paid class substitution on the following days:"
              label="Available Substitution Days & Times"
              placeholder="e.g., Tuesdays from 17h00, Saturday mornings, on-call notice"
              value={form.substitution}
              onChange={(value) => update("substitution", value)}
            />

            <ChoiceQuestion field="online" label="7. Are you interested in teaching online?" required value={form.online} error={errors.online} onChange={(value) => update("online", value)} options={yesNo} />
            <ChoiceQuestion field="oneToOne" label="8. Are you interested in teaching one-on-one classes?" required value={form.oneToOne} error={errors.oneToOne} onChange={(value) => update("oneToOne", value)} options={yesNo} />
          </Section>

          <Section title="Section 3: Media, Billing & Term Commitment">
            <div className="space-y-4">
              <ChoiceQuestion
                field="mediaConsent"
                label="9. Social Media & Center Marketing Consent"
                required
                description="You may figure in one of our social media videos, either teaching in class or marketing for the center:"
                value={form.mediaConsent}
                error={errors.mediaConsent}
                onChange={setMediaConsent}
                options={[{ value: true, label: "I agree" }, { value: false, label: "I disagree" }]}
              />
              {form.mediaConsent === false && (
                <TextAreaField
                  field="mediaOptoutReason"
                  question={"If you selected “I disagree,” please explain why in the box below:"}
                  label="Opt-out Reason"
                  placeholder="Please share any specific concerns or restrictions regarding video/photo media."
                  required
                  value={form.mediaOptoutReason}
                  error={errors.mediaOptoutReason}
                  onChange={(value) => update("mediaOptoutReason", value)}
                />
              )}
            </div>

            <div className="space-y-4">
              <ChoiceQuestion
                field="canInvoice"
                label="10. Administrative & Invoicing Status"
                required
                description={"I can issue invoices (“Auto-Entrepreneur”) for the center for the hours I get paid for:"}
                value={form.canInvoice}
                error={errors.canInvoice}
                onChange={setCanInvoice}
                options={yesNo}
              />
              {form.canInvoice === false && (
                <ChoiceQuestion
                  field="collabAgreement"
                  label={"If No: Are you willing to sign a Proposition de Collaboration with English Hills and provide a work certificate (“attestation de travail”) from your current full-time employer?"}
                  required
                  value={form.collabAgreement}
                  error={errors.collabAgreement}
                  onChange={(value) => update("collabAgreement", value)}
                  options={yesNo}
                />
              )}
            </div>

            <div className="space-y-4">
              <ChoiceQuestion
                field="termCommitment"
                label="11. Term Commitment"
                required
                description={`I am willing to commit to teaching my classes for the total duration of Term 2 (${TERM_DATES_SHORT}):`}
                value={form.termCommitment}
                error={errors.termCommitment}
                onChange={setTermCommitment}
                options={yesNo}
              />
              {form.termCommitment === false && (
                <TextAreaField
                  field="commitmentNotes"
                  question="If No, please explain why in the box below:"
                  label="Commitment Notes / Planned Absences"
                  placeholder="Specify dates of planned absence or scheduling constraints."
                  required
                  value={form.commitmentNotes}
                  error={errors.commitmentNotes}
                  onChange={(value) => update("commitmentNotes", value)}
                />
              )}
            </div>
          </Section>

          <div className="border-t border-slate-200 px-5 py-6 sm:px-8">
            {formError && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{formError}</div>}
            <button type="submit" disabled={submitting} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-red-accent px-6 py-3 text-base font-extrabold text-white transition hover:bg-[#991b2b] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…</> : <><Send className="h-4 w-4" aria-hidden="true" /> Submit my answers</>}
            </button>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Your answers are used only by English Hills to plan Term 2 classes and are not shared outside the center.
            </p>
          </div>
        </form>
      )}
    </div>
  );
}

function Required() {
  return <span className="text-red-accent" aria-hidden="true">*</span>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-slate-200 px-5 py-7 sm:px-8">
      <h2 className="text-lg font-black text-navy-deep">{title}</h2>
      <div className="mt-5 space-y-8">{children}</div>
    </section>
  );
}

function FieldError({ field, error }: { field: string; error?: string }) {
  if (!error) return null;
  return <p id={`${fieldId(field)}-error`} className="mt-2 text-sm font-semibold text-red-700">{error}</p>;
}

function QuestionLabel({ htmlFor, question, label, required }: { htmlFor: string; question?: string; label: string; required?: boolean }) {
  return (
    <>
      {question && <p className="text-sm font-extrabold leading-6 text-navy-deep">{question}</p>}
      <label htmlFor={htmlFor} className={question ? "mt-2 block text-sm font-semibold text-slate-600" : "text-sm font-extrabold text-navy-deep"}>
        {label} {required && <Required />}
      </label>
    </>
  );
}

function TextField({ field, question, label, value, error, onChange, autoComplete, placeholder, maxLength }: {
  field: string; question?: string; label: string; value: string; error?: string; onChange: (value: string) => void;
  autoComplete?: string; placeholder?: string; maxLength?: number;
}) {
  const id = fieldId(field);
  return (
    <div>
      <QuestionLabel htmlFor={id} question={question} label={label} required />
      <input
        id={id}
        type="text"
        autoComplete={autoComplete}
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-required="true"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 w-full scroll-mt-24 rounded-lg border px-4 py-3 text-base outline-none transition focus:border-navy-primary focus:ring-2 focus:ring-blue-100 ${error ? "border-red-400" : "border-slate-300"}`}
      />
      <FieldError field={field} error={error} />
    </div>
  );
}

function TextAreaField({ field, question, label, placeholder, required, value, error, onChange }: {
  field: string; question?: string; label: string; placeholder?: string; required?: boolean; value: string; error?: string; onChange: (value: string) => void;
}) {
  const id = fieldId(field);
  return (
    <div>
      <QuestionLabel htmlFor={id} question={question} label={label} required={required} />
      <textarea
        id={id}
        rows={4}
        value={value}
        maxLength={TEXT_MAX_LENGTH}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-required={required ? "true" : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`mt-2 w-full scroll-mt-24 rounded-lg border px-4 py-3 text-base leading-7 outline-none transition placeholder:italic placeholder:text-slate-400 focus:border-navy-primary focus:ring-2 focus:ring-blue-100 ${error ? "border-red-400" : "border-slate-300"}`}
      />
      <FieldError field={field} error={error} />
    </div>
  );
}

function CheckboxQuestion({ field, label, hint, error, children }: { field: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  const id = fieldId(field);
  return (
    <fieldset id={id} className="scroll-mt-24" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="text-sm font-extrabold leading-6 text-navy-deep">{label} <Required /></legend>
      {hint && <p className="mt-1 text-sm italic text-slate-500">{hint}</p>}
      <div className="mt-3 space-y-2">{children}</div>
      <FieldError field={field} error={error} />
    </fieldset>
  );
}

function CheckboxOption({ name, label, checked, error, onChange }: { name: string; label: string; checked: boolean; error: boolean; onChange: () => void }) {
  return (
    <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold transition has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-navy-primary/40 ${checked ? "border-navy-primary bg-blue-50 text-navy-deep" : error ? "border-red-300 text-slate-700" : "border-slate-200 text-slate-700"}`}>
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="h-4 w-4 flex-none accent-navy-primary" />
      {label}
    </label>
  );
}

function ChoiceQuestion<T extends string | boolean>({ field, label, description, required, value, error, onChange, options }: {
  field: string; label: string; description?: string; required?: boolean; value: T | null; error?: string;
  onChange: (value: T) => void; options: Array<{ value: T; label: string }>;
}) {
  const id = fieldId(field);
  return (
    <fieldset id={id} className="scroll-mt-24" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="text-sm font-extrabold leading-6 text-navy-deep">{label} {required && <Required />}</legend>
      {description && <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <label key={String(option.value)} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold transition has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-navy-primary/40 ${selected ? "border-navy-primary bg-blue-50 text-navy-deep" : error ? "border-red-300 text-slate-700" : "border-slate-200 text-slate-700"}`}>
              <input type="radio" name={field} checked={selected} onChange={() => onChange(option.value)} className="h-4 w-4 flex-none accent-navy-primary" />
              {option.label}
            </label>
          );
        })}
      </div>
      <FieldError field={field} error={error} />
    </fieldset>
  );
}
