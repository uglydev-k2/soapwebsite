"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { isHolidayThemeActive } from "@/lib/holiday";

const FLAKE_COUNT = 22;

export function HolidayAtmosphere() {
  const reduced = useReducedMotion();
  const active = isHolidayThemeActive();

  if (!active) return null;

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden
      >
        <div className="holiday-vignette absolute inset-0" />
        {!reduced &&
          Array.from({ length: FLAKE_COUNT }, (_, i) => (
            <span
              key={i}
              className="holiday-snowflake"
              style={{
                left: `${(i * 4.6 + 2) % 100}%`,
                animationDelay: `${(i * 0.65) % 9}s`,
                animationDuration: `${12 + (i % 6) * 1.6}s`,
                width: `${2 + (i % 4)}px`,
                height: `${2 + (i % 4)}px`,
                opacity: 0.28 + (i % 5) * 0.08,
              }}
            />
          ))}
      </div>
      {!reduced && <HolidayCursor />}
    </>
  );
}

export function HolidayLights({ className = "" }: { className?: string }) {
  if (!isHolidayThemeActive()) return null;

  return (
    <div className={`holiday-lights ${className}`} aria-hidden>
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} style={{ animationDelay: `${(i % 5) * 0.35}s` }} />
      ))}
    </div>
  );
}

function HolidayCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let alive = 0;
    let last = 0;
    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - last < 48 || alive >= 12) return;
      last = now;
      alive += 1;
      const spark = document.createElement("span");
      spark.className = "holiday-spark";
      spark.style.left = `${event.clientX}px`;
      spark.style.top = `${event.clientY}px`;
      root.appendChild(spark);
      window.setTimeout(() => {
        spark.remove();
        alive -= 1;
      }, 650);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      root.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-0 z-[45] hidden md:block"
      aria-hidden
    />
  );
}

export function HolidayHolly({ className = "" }: { className?: string }) {
  if (!isHolidayThemeActive()) return null;

  return (
    <svg
      className={className}
      viewBox="0 0 80 64"
      width="80"
      height="64"
      fill="none"
      aria-hidden
    >
      <path
        d="M18 28c-8-2-14 4-16 12 8 1 14-2 18-8-2 8 2 16 10 18 2-8-1-16-8-20 6 4 14 2 18-4-8-3-16-1-22 2z"
        fill="#173B32"
      />
      <path
        d="M62 22c8-4 16 2 18 10-8 2-14 0-18-6 1 8-4 16-12 20-1-8 3-16 10-20-6 3-14 0-18-6 8-2 15 0 20 2z"
        fill="#102A25"
      />
      <circle cx="38" cy="40" r="4.5" fill="#8E343B" />
      <circle cx="47" cy="44" r="4" fill="#6f2428" />
      <circle cx="42" cy="48" r="3.5" fill="#8E343B" />
    </svg>
  );
}
