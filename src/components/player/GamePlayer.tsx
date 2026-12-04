"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Maximize, Minimize, Play, RotateCcw, Smartphone } from "lucide-react";
import { listenToGame, noopPlayerHost, type PlayerContext, type PlayerHost } from "@/lib/player-host";
import { PlayerUnavailablePanel } from "./PlayerUnavailablePanel";

/**
 * Default iframe sandbox for game builds.
 *
 * NOTE: `allow-scripts` + `allow-same-origin` on SAME-ORIGIN content gives
 * little isolation: the game could reach into the parent page. That's
 * acceptable for the studio's own builds. Games from anyone else should be
 * served from a separate play origin (see `playOrigin` in src/config/site.ts),
 * where the same sandbox does isolate them.
 */
export const DEFAULT_SANDBOX = "allow-scripts allow-same-origin allow-pointer-lock allow-popups";

/** Give up waiting for the iframe `load` event after this long. */
const LOAD_TIMEOUT_MS = 20_000;

type State = "idle" | "checking" | "loading" | "playing" | "error" | "unavailable";
type Fullscreen = "none" | "native" | "pseudo";

const STATUS_TEXT: Record<State, string> = {
  idle: "Ready to play",
  checking: "Checking the build…",
  loading: "Loading game…",
  playing: "Playing",
  error: "The game didn't load",
  unavailable: "Not available right now",
};

export interface GamePlayerProps {
  slug: string;
  title: string;
  /** Resolved build URL (play origin applied). */
  src: string;
  /** "self" = same origin as the page; otherwise the play origin. */
  origin: string;
  aspectRatio?: string;
  orientation?: "landscape" | "portrait";
  autoload?: boolean;
  sandbox?: string;
  /** Cover or placeholder art, rendered on the server. */
  poster: ReactNode;
  /** Shown in the unavailable state, e.g. "In development". */
  statusLabel: string;
  releaseLabel?: string;
  host?: PlayerHost;
}

type FsDocument = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void; webkitFullscreenEnabled?: boolean };
type FsElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

function fullscreenElement(): Element | null {
  const d = document as FsDocument;
  return d.fullscreenElement ?? d.webkitFullscreenElement ?? null;
}

/** HEAD-check the build. A static host serves its 404 page for a missing
 *  build and the iframe's `load` still fires, so this is the only reliable
 *  way to tell. Falls back to a 1-byte GET for hosts that reject HEAD. */
async function checkBuild(url: string): Promise<"ok" | "missing" | "failed"> {
  try {
    let res = await fetch(url, { method: "HEAD", cache: "no-store" });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, { method: "GET", cache: "no-store", headers: { Range: "bytes=0-0" } });
    }
    if (res.ok) return "ok";
    return res.status === 404 || res.status === 410 ? "missing" : "failed";
  } catch {
    return "failed";
  }
}

export function GamePlayer({
  slug,
  title,
  src,
  origin,
  aspectRatio = "16/9",
  orientation = "landscape",
  autoload = false,
  sandbox = DEFAULT_SANDBOX,
  poster,
  statusLabel,
  releaseLabel,
  host = noopPlayerHost,
}: GamePlayerProps) {
  const [state, setState] = useState<State>(autoload ? "checking" : "idle");
  const [mountKey, setMountKey] = useState(0);
  const [fs, setFs] = useState<Fullscreen>("none");

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const fsButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const timeoutRef = useRef<number | undefined>(undefined);
  const runRef = useRef(0);

  const ctxRef = useRef<PlayerContext>({ slug, title });
  const hostRef = useRef(host);
  const fsRef = useRef<Fullscreen>("none");
  useEffect(() => {
    ctxRef.current = { slug, title };
    hostRef.current = host;
  }, [slug, title, host]);
  useEffect(() => {
    fsRef.current = fs;
  }, [fs]);

  const clearLoadTimeout = () => {
    if (timeoutRef.current !== undefined) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = undefined;
  };

  const fail = useCallback((next: "error" | "unavailable", reason: string) => {
    clearLoadTimeout();
    setState(next);
    hostRef.current.onError?.(ctxRef.current, reason);
  }, []);

  const mountIframe = useCallback(() => {
    clearLoadTimeout();
    setState("loading");
    setMountKey((k) => k + 1);
    const run = runRef.current;
    timeoutRef.current = window.setTimeout(() => {
      if (run === runRef.current) fail("error", "timeout");
    }, LOAD_TIMEOUT_MS);
  }, [fail]);

  /** Check the build, then mount the iframe. Only sets state after awaiting. */
  const run = useCallback(
    async (id: number) => {
      const result = await checkBuild(src);
      if (id !== runRef.current) return;
      if (result === "missing") return fail("unavailable", "missing-build");
      if (result === "failed") return fail("error", "check-failed");
      await hostRef.current.onBeforeStart?.(ctxRef.current);
      if (id !== runRef.current) return;
      mountIframe();
    },
    [src, fail, mountIframe],
  );

  const start = () => {
    const id = ++runRef.current;
    setState("checking");
    // Keep focus inside the player while the PLAY button is replaced.
    stageRef.current?.focus({ preventScroll: true });
    void run(id);
  };

  const restart = () => {
    runRef.current++;
    mountIframe();
  };

  const onIframeLoad = () => {
    if (state !== "loading") return;
    clearLoadTimeout();
    setState("playing");
    hostRef.current.onStart?.(ctxRef.current);
    const frame = iframeRef.current;
    frame?.focus();
    try {
      frame?.contentWindow?.focus();
    } catch {
      /* cross-origin: ignore */
    }
  };

  // Autoload (opt-in per game): state starts at "checking".
  useEffect(() => {
    if (autoload) void run(++runRef.current);
  }, [autoload, run]);

  // Cancel pending work on unmount.
  useEffect(() => {
    const runs = runRef;
    return () => {
      runs.current++;
      clearLoadTimeout();
    };
  }, []);

  // Typed postMessage bridge (origin + source checked).
  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame || (state !== "loading" && state !== "playing")) return;
    const sandboxed = !sandbox.split(/\s+/).includes("allow-same-origin");
    const expected = sandboxed ? "null" : origin === "self" ? window.location.origin : origin;
    return listenToGame(frame, expected, (message) => {
      hostRef.current.onMessage?.(ctxRef.current, message);
      if (message.type === "gameover") hostRef.current.onEnd?.(ctxRef.current, message);
      if (message.type === "error") hostRef.current.onError?.(ctxRef.current, "game-reported-error");
    });
  }, [state, mountKey, origin, sandbox]);

  // ---------------- Fullscreen ----------------
  const restoreFocus = () => {
    const target = openerRef.current ?? fsButtonRef.current;
    openerRef.current = null;
    requestAnimationFrame(() => target?.focus({ preventScroll: true }));
  };

  const enterFullscreen = async () => {
    const el = wrapperRef.current as FsElement | null;
    if (!el) return;
    openerRef.current = (document.activeElement as HTMLElement | null) ?? fsButtonRef.current;
    const d = document as FsDocument;
    const enabled = d.fullscreenEnabled ?? d.webkitFullscreenEnabled ?? false;
    try {
      if (enabled && el.requestFullscreen) {
        await el.requestFullscreen({ navigationUI: "hide" });
        return;
      }
      if (enabled && el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        return;
      }
    } catch {
      /* fall through to the overlay */
    }
    // iPhone Safari has no element fullscreen: use a fixed full-viewport overlay.
    setFs("pseudo");
  };

  const exitFullscreen = useCallback(() => {
    if (fs === "native") {
      const d = document as FsDocument;
      if (d.exitFullscreen) void d.exitFullscreen().catch(() => {});
      else void d.webkitExitFullscreen?.();
    } else if (fs === "pseudo") {
      setFs("none");
      restoreFocus();
    }
  }, [fs]);

  useEffect(() => {
    const onChange = () => {
      if (fullscreenElement() === wrapperRef.current && wrapperRef.current) {
        setFs("native");
      } else {
        if (fsRef.current === "native") {
          setFs("none");
          restoreFocus();
        }
      }
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // Overlay mode: Esc exits (also when focus is inside a same-origin game) and
  // the page behind doesn't scroll.
  useEffect(() => {
    if (fs !== "pseudo") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setFs("none");
        restoreFocus();
      }
    };
    document.addEventListener("keydown", onKey);
    let frameWin: Window | null = null;
    try {
      frameWin = iframeRef.current?.contentWindow ?? null;
      frameWin?.addEventListener("keydown", onKey);
    } catch {
      frameWin = null;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      try {
        frameWin?.removeEventListener("keydown", onKey);
      } catch {
        /* ignore */
      }
      document.body.style.overflow = prev;
    };
  }, [fs, mountKey, state]);

  // ---------------- Render ----------------
  const [rw, rh] = aspectRatio.split("/").map(Number);
  const ratio = rw && rh ? `${rw} / ${rh}` : "16 / 9";
  const isFs = fs !== "none";
  const portrait = orientation === "portrait";
  const stageStyle: CSSProperties = isFs
    ? {}
    : {
        aspectRatio: ratio,
        ...(portrait && rw && rh ? { maxWidth: `calc(80vh * ${rw} / ${rh})`, marginInline: "auto" } : {}),
      };
  const showIframe = state === "loading" || state === "playing";

  return (
    <div
      ref={wrapperRef}
      data-fullscreen={isFs ? fs : undefined}
      className={
        isFs
          ? "fixed inset-0 z-[200] flex flex-col bg-bg"
          : "-mx-5 sm:mx-0"
      }
    >
      <div
        ref={stageRef}
        tabIndex={-1}
        style={stageStyle}
        className={`relative w-full overflow-hidden bg-bg outline-none ${
          isFs ? "min-h-0 flex-1" : "border-y-2 border-text sm:border-2 sm:shadow-[12px_12px_0_var(--color-accent)]"
        }`}
      >
        {showIframe && (
          <iframe
            key={mountKey}
            ref={iframeRef}
            src={src}
            title={`${title} game`}
            allow="fullscreen; autoplay; gamepad"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox={sandbox}
            onLoad={onIframeLoad}
            className={`absolute inset-0 h-full w-full border-0 bg-bg ${state === "playing" ? "" : "invisible"}`}
          />
        )}

        {state === "idle" && (
          <div className="absolute inset-0">
            <div className="absolute inset-0 opacity-70">{poster}</div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-bg/35 p-4 text-center">
              <button
                type="button"
                onClick={start}
                aria-label={`Play ${title}`}
                className="btn btn-primary min-h-[72px] gap-4 px-9 font-display text-[clamp(32px,5vw,52px)] font-black tracking-[0.02em] [--notch:16px]"
              >
                <Play aria-hidden="true" size={30} fill="currentColor" strokeWidth={0} />
                Play
              </button>
              <p className="label-sm bg-bg/80 px-2 py-1 text-text">Loads on click · Keyboard or touch</p>
            </div>
          </div>
        )}

        {(state === "checking" || state === "loading") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-bg">
            <div className="loader-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <p className="label text-text">Loading game…</p>
          </div>
        )}

        {state === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 border-2 border-accent bg-bg p-6 text-center">
            <p className="font-display text-d3 font-black uppercase">The game didn&apos;t load.</p>
            <p className="text-[15px] text-muted">It may be your connection, or ours.</p>
            <button type="button" onClick={start} className="btn btn-primary btn-sm">
              Retry
            </button>
          </div>
        )}

        {state === "unavailable" && (
          <PlayerUnavailablePanel title={title} statusLabel={statusLabel} releaseLabel={releaseLabel} poster={poster} heading="Not playable right now" note="This game's build isn't available at the moment. Check back soon." />
        )}
      </div>

      {orientation === "landscape" && !isFs && (
        <p className="label-sm mx-5 mt-3 hidden items-center gap-2 text-accent-2 max-sm:portrait:flex sm:mx-0">
          <Smartphone aria-hidden="true" size={16} className="rotate-90" /> Rotate your phone for the best view
        </p>
      )}

      <div className={`flex flex-wrap items-center justify-between gap-3 ${isFs ? "border-t-2 border-line-strong px-4 py-3" : "mx-5 mt-4 sm:mx-0"}`}>
        <p role="status" className="label-sm flex items-center gap-2 text-muted">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${state === "playing" ? "bg-accent-2" : state === "error" || state === "unavailable" ? "bg-accent" : "bg-muted"}`}
          />
          {STATUS_TEXT[state]}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={restart}
            disabled={state !== "playing" && state !== "error"}
            className="btn btn-ghost btn-sm"
          >
            <RotateCcw aria-hidden="true" size={15} strokeWidth={2.5} />
            Restart
          </button>
          <button
            ref={fsButtonRef}
            type="button"
            onClick={() => (isFs ? exitFullscreen() : void enterFullscreen())}
            className="btn btn-secondary btn-sm"
          >
            {isFs ? <Minimize aria-hidden="true" size={15} strokeWidth={2.5} /> : <Maximize aria-hidden="true" size={15} strokeWidth={2.5} />}
            {isFs ? "Exit fullscreen" : "Fullscreen"}
          </button>
        </div>
      </div>
    </div>
  );
}
