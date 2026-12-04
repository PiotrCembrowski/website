import type { ReactNode } from "react";
import { HONEYPOT } from "./useFormSubmit";

export const inputClass =
  "min-h-12 w-full border-2 border-line-strong bg-bg px-4 py-2 text-[16px] text-text placeholder:text-muted hover:border-muted focus-visible:border-text aria-[invalid=true]:border-accent disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted disabled:hover:border-line-strong";

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-sm mb-2 block text-text">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[14px] font-bold text-accent">
          {error}
        </p>
      )}
    </div>
  );
}

/** Visually hidden, unfocusable spam trap. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
