"use client";

import { useState } from "react";

export type SubmitState = "idle" | "pending" | "success" | "error";

/** Name of the hidden honeypot field. Humans never fill it in. */
export const HONEYPOT = "company_website";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

/**
 * POSTs form data as JSON to a third-party endpoint (e.g. Formspree) with
 * client-side fetch: static export has no server and no Server Actions.
 * Never reports success unless the endpoint answered with a 2xx.
 */
export function useFormSubmit(endpoint: string | null) {
  const [state, setState] = useState<SubmitState>("idle");

  async function submit(form: HTMLFormElement, data: Record<string, string>): Promise<boolean> {
    if (!endpoint) return false;
    // Honeypot: bots fill every field. Pretend nothing happened and send nothing.
    const trap = (form.elements.namedItem(HONEYPOT) as HTMLInputElement | null)?.value;
    if (trap) {
      setState("idle");
      return false;
    }
    setState("pending");
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState("success");
      return true;
    } catch {
      setState("error");
      return false;
    }
  }

  return { state, setState, submit, enabled: Boolean(endpoint) };
}
