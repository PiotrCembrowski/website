/**
 * PlayerHost: the seam where ads, analytics or a platform SDK could plug into
 * the game player later. NOT implemented: the default host does nothing, and
 * the site shows no ads, and games get no analytics hooks (site-wide page
 * analytics is Vercel Web Analytics, see app/layout.tsx).
 */

/** Messages a game build may send to the page with `parent.postMessage`. */
export type GameMessageType = "ready" | "start" | "pause" | "resume" | "gameover" | "error";

export interface GameMessage {
  source: "obr-game";
  type: GameMessageType;
  score?: number;
  [key: string]: unknown;
}

export interface PlayerContext {
  slug: string;
  title: string;
}

export interface PlayerHost {
  /** Before the iframe is created. Awaited: could gate on consent, preroll, … */
  onBeforeStart?(ctx: PlayerContext): void | Promise<void>;
  /** The game's iframe finished loading. */
  onStart?(ctx: PlayerContext): void;
  /** The game reported the end of a run (`type: "gameover"`). */
  onEnd?(ctx: PlayerContext, message: GameMessage): void;
  /** The build was missing, timed out or reported an error. */
  onError?(ctx: PlayerContext, reason: string): void;
  /** Any valid message from the game. */
  onMessage?(ctx: PlayerContext, message: GameMessage): void;
}

/** Default host: does nothing. */
export const noopPlayerHost: PlayerHost = {};

const MESSAGE_TYPES = new Set<GameMessageType>(["ready", "start", "pause", "resume", "gameover", "error"]);

export function isGameMessage(data: unknown): data is GameMessage {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return d.source === "obr-game" && typeof d.type === "string" && MESSAGE_TYPES.has(d.type as GameMessageType);
}

/**
 * Listens for messages from one game iframe only: the event must come from the
 * expected origin AND from that iframe's window. Returns an unsubscribe fn.
 */
export function listenToGame(
  iframe: HTMLIFrameElement,
  expectedOrigin: string,
  handler: (message: GameMessage) => void,
): () => void {
  const onMessage = (event: MessageEvent) => {
    if (event.origin !== expectedOrigin) return;
    if (event.source !== iframe.contentWindow) return;
    if (!isGameMessage(event.data)) return;
    handler(event.data);
  };
  window.addEventListener("message", onMessage);
  return () => window.removeEventListener("message", onMessage);
}
