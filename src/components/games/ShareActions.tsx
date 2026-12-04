"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Link2, Share2 } from "lucide-react";

const noopSubscribe = () => () => {};

/** Copy link (Clipboard API, visible feedback) + native share where available. */
export function ShareActions({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false,
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    window.setTimeout(() => setCopied("idle"), 2500);
  };

  const share = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={copy} className="btn btn-secondary btn-sm">
        {copied === "copied" ? <Check aria-hidden="true" size={15} strokeWidth={3} /> : <Link2 aria-hidden="true" size={15} strokeWidth={2.5} />}
        {copied === "copied" ? "Copied" : "Copy link"}
      </button>
      {canShare && (
        <button type="button" onClick={share} className="btn btn-secondary btn-sm">
          <Share2 aria-hidden="true" size={15} strokeWidth={2.5} /> Share
        </button>
      )}
      <span role="status" className="sr-only">
        {copied === "copied" ? "Link copied to clipboard" : copied === "failed" ? "Couldn't copy the link" : ""}
      </span>
      {copied === "failed" && <span className="text-[13px] text-muted">Couldn&apos;t copy. Select the address bar instead.</span>}
    </div>
  );
}
