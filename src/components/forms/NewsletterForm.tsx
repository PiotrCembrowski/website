"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { CircleCheck, Clock } from "lucide-react";
import { Honeypot, inputClass } from "./Fields";
import { isEmail, useFormSubmit } from "./useFormSubmit";

/**
 * Newsletter sign-up. Endpoint from NEXT_PUBLIC_NEWSLETTER_ENDPOINT (passed in
 * by the server). Unset → the form renders disabled with a "coming soon" note.
 */
export function NewsletterForm({ endpoint }: { endpoint: string | null }) {
  const id = useId();
  const emailId = `${id}-email`;
  const { state, submit, enabled } = useFormSubmit(endpoint);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (inputRef.current?.value ?? "").trim();
    if (!isEmail(email)) {
      setError("Enter a valid email address, like name@example.com.");
      inputRef.current?.focus();
      return;
    }
    setError(undefined);
    const ok = await submit(form, { email, form: "newsletter" });
    if (ok) form.reset();
  };

  const describedBy = [error ? `${emailId}-error` : null, `${id}-note`].filter(Boolean).join(" ");

  return (
    <form onSubmit={onSubmit} noValidate className="relative w-full" aria-label="Newsletter sign-up">
      <fieldset disabled={!enabled || state === "pending"} className="min-w-0">
        <legend className="sr-only">Newsletter sign-up</legend>
        <label htmlFor={emailId} className="label-sm mb-2 block text-text">
          Email address
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            ref={inputRef}
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={inputClass}
          />
          <button type="submit" className="btn btn-primary shrink-0">
            {state === "pending" ? "Subscribing…" : "Subscribe"}
          </button>
        </div>
        <Honeypot />
      </fieldset>
      {error && (
        <p id={`${emailId}-error`} className="mt-2 text-[14px] font-bold text-accent">
          {error}
        </p>
      )}
      <div id={`${id}-note`} role="status" className="mt-3 text-[14px]">
        {!enabled && (
          <p className="flex items-center gap-2 text-muted">
            <Clock aria-hidden="true" size={15} className="text-accent-2" />
            Newsletter coming soon. Sign-ups open once it&apos;s set up.
          </p>
        )}
        {state === "success" && (
          <p className="flex items-center gap-2 font-bold text-accent-2">
            <CircleCheck aria-hidden="true" size={16} /> You&apos;re on the list. Check your inbox to confirm.
          </p>
        )}
        {state === "error" && <p className="font-bold text-accent">That didn&apos;t go through. Check your connection and try again.</p>}
      </div>
    </form>
  );
}
