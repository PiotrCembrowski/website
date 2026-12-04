import type { ReactNode } from "react";
import { PlayerUnavailablePanel } from "./PlayerUnavailablePanel";

/** Player frame for games without a build: server-rendered, no client JS. */
export function StaticPlayer({
  title,
  statusLabel,
  releaseLabel,
  poster,
  aspectRatio = "16/9",
}: {
  title: string;
  statusLabel: string;
  releaseLabel?: string;
  poster: ReactNode;
  aspectRatio?: string;
}) {
  return (
    <div className="-mx-5 sm:mx-0">
      <div className="relative w-full overflow-hidden bg-bg" style={{ aspectRatio: aspectRatio.replace("/", " / ") }}>
        <PlayerUnavailablePanel title={title} statusLabel={statusLabel} releaseLabel={releaseLabel} poster={poster} />
      </div>
      <p role="status" className="label-sm mx-5 mt-4 flex items-center gap-2 text-muted sm:mx-0">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
        Not playable yet
      </p>
    </div>
  );
}
