"use client";

import { useSyncExternalStore } from "react";
import type { GameStatus } from "@/data/games";
import { computeIsNew } from "@/lib/game-utils";

const noopSubscribe = () => () => {};

/**
 * NEW is computed, never hand-set: worked out at build time (`builtIsNew`) and
 * checked again against the visitor's clock after hydration, so a long-lived
 * deploy stays accurate without a server/client mismatch.
 */
export function NewBadge({
  status,
  releaseDate,
  builtIsNew,
}: {
  status: GameStatus;
  releaseDate?: string;
  builtIsNew: boolean;
}) {
  const isNew = useSyncExternalStore(
    noopSubscribe,
    () => computeIsNew(status, releaseDate),
    () => builtIsNew,
  );
  if (!isNew) return null;
  return <span className="badge badge-new">New</span>;
}
