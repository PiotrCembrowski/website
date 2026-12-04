"use client";

import { useId, useState, type FormEvent } from "react";
import { CircleCheck, Clock } from "lucide-react";
import { Field, Honeypot, inputClass } from "./Fields";
import { isEmail, useFormSubmit } from "./useFormSubmit";

export const INQUIRY_TYPES = [
  { value: "general", label: "General" },
  { value: "collaboration", label: "Collaboration" },
  { value: "publishing", label: "Publishing" },
  { value: "press", label: "Press" },
] as const;

type Errors = Partial<Record<"name" | "email" | "type" | "message", string>>;

/**
 * General contact form. Endpoint from NEXT_PUBLIC_CONTACT_ENDPOINT (passed in
 * by the server). Unset → disabled with a "coming soon" note. Never fakes a
 * success message.
 */
export function ContactForm({ endpoint }: { endpoint: string | null }) {
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  const { state, submit, enabled } = useFormSubmit(endpoint);
  const [errors, setErrors] = useState<Errors>({});

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      type: String(data.get("type") ?? ""),
      message: String(data.get("message") ?? "").trim(),
    };
    const next: Errors = {};
    if (!values.name) next.name = "Tell us your name.";
    if (!isEmail(values.email)) next.email = "Enter a valid email address, like name@example.com.";
    if (!INQUIRY_TYPES.some((t) => t.value === values.type)) next.type = "Pick what this is about.";
    if (values.message.length < 10) next.message = "Write a little more (at least 10 characters).";
    setErrors(next);
    const first = (Object.keys(next) as (keyof Errors)[])[0];
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    const ok = await submit(form, { ...values, form: "contact" });
    if (ok) form.reset();
  };

  const aria = (name: keyof Errors, hint = false) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${f(name)}-error` : hint ? `${f(name)}-hint` : undefined,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="relative" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-d3">
        Send a message
      </h2>
      {!enabled && (
        <p className="mt-4 flex items-start gap-2 border-l-4 border-accent-2 bg-bg px-4 py-3 text-[15px] text-text">
          <Clock aria-hidden="true" size={17} className="mt-0.5 shrink-0 text-accent-2" />
          <span>The contact form is coming soon. It switches on once it&apos;s connected to an inbox.</span>
        </p>
      )}
      <fieldset disabled={!enabled || state === "pending"} className="mt-6 grid min-w-0 gap-5 sm:grid-cols-2">
        <legend className="sr-only">Your message</legend>
        <Field id={f("name")} label="Name" error={errors.name}>
          <input id={f("name")} name="name" type="text" autoComplete="name" required className={inputClass} {...aria("name")} />
        </Field>
        <Field id={f("email")} label="Email" error={errors.email}>
          <input id={f("email")} name="email" type="email" inputMode="email" autoComplete="email" required className={inputClass} {...aria("email")} />
        </Field>
        <div className="sm:col-span-2">
          <Field id={f("type")} label="What's it about?" error={errors.type}>
            <select id={f("type")} name="type" required defaultValue="general" className={`${inputClass} appearance-none bg-[length:12px] bg-[right_16px_center] bg-no-repeat`} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23F4F1EA' stroke-width='2'/%3E%3C/svg%3E\")" }} {...aria("type")}>
              {INQUIRY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field id={f("message")} label="Message" error={errors.message} hint="What you have in mind, and how to reach you if not by email.">
            <textarea id={f("message")} name="message" rows={6} required className={`${inputClass} resize-y py-3`} {...aria("message", true)} />
          </Field>
        </div>
        <Honeypot />
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <button type="submit" className="btn btn-primary">
            {state === "pending" ? "Sending…" : "Send message"}
          </button>
          {!enabled && <span className="text-[14px] text-muted">Disabled until the form is connected.</span>}
        </div>
      </fieldset>
      <div role="status" className="mt-4 text-[15px]">
        {state === "success" && (
          <p className="flex items-center gap-2 font-bold text-accent-2">
            <CircleCheck aria-hidden="true" size={17} /> Thanks. Your message is on its way to us.
          </p>
        )}
        {state === "error" && <p className="font-bold text-accent">That didn&apos;t send. Check your connection and try again.</p>}
      </div>
    </form>
  );
}
