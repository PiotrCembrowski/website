import type { ReactNode } from "react";

/** Not-playable state (no build yet, or the build is missing). Server-safe. */
export function PlayerUnavailablePanel({
  title,
  statusLabel,
  releaseLabel,
  poster,
  heading = "Not playable yet",
  note,
}: {
  title: string;
  statusLabel: string;
  releaseLabel?: string;
  poster: ReactNode;
  heading?: string;
  note?: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden border-2 border-dashed border-accent bg-[#2a1810]">
      <div className="absolute inset-0 opacity-25">{poster}</div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-bg px-6 py-5 text-center shadow-[8px_8px_0_rgb(0_0_0/0.5)] sm:px-10 sm:py-7">
          <p className="label-sm text-accent">{statusLabel}</p>
          <p className="mt-2 font-display text-d3 font-black uppercase">{heading}</p>
          {releaseLabel && <p className="mt-2 text-[15px] text-muted">Release: {releaseLabel}</p>}
          {note && <p className="mx-auto mt-2 max-w-[36ch] text-[14px] text-muted">{note}</p>}
          <span className="sr-only">{title}</span>
        </div>
      </div>
    </div>
  );
}
