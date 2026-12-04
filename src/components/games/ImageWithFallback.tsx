"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A plain <img> that swaps to `fallback` (generated placeholder art) if the file
 * fails to load, including failures that happen before hydration.
 */
export function ImageWithFallback({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  fallback,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  fallback: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    // The error event may have fired before React attached its handler.
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return <>{fallback}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-optimized
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className ?? "block h-full w-full object-cover"}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
