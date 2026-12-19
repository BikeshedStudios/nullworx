"use client";

import { useEffect, useRef } from "react";
import styles from "./aquatic.module.css";
import {
  AquaticMaterial,
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  extractPoints,
  loadWordmarkMask,
  settingsFromControls,
  type AquaticControls,
  type AquaticSettings,
  type AquaticTreatment,
  type WordmarkMask,
} from "./aquatic-material";

type NumberRef = { current: number };

type Props = {
  /** Base64 data URL derived byte-for-byte from assets/phosphor/brand/wordmark-paper.svg. */
  maskUrl: string;
  treatment: Exclude<AquaticTreatment, "A">;
  controls: AquaticControls;
  /** Hero scroll progress 0…1, shared with the fish hero. */
  progressRef: NumberRef;
  /** Material clock, shared across mounts so A/B/C comparisons stay matched. */
  timeRef: NumberRef;
  /** Increment to replay the arrival. */
  replayToken: number;
  /** True once arrival has completed at least once; remounts then rest in place. */
  startArrived: boolean;
  /** Deterministic capture mode; no animation loop. */
  still: boolean;
  stillTime: number | null;
  stillArrival: number | null;
  onArrived: () => void;
  onError: (message: string) => void;
};

const ARRIVAL_MS = 2600;
const FRAME_INTERVAL_MS = 40;
const MAX_DT = 0.075;
const MAX_CANVAS_WIDTH = 2400;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(edge0: number, edge1: number, value: number) {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Scroll exit mapped from hero progress; direct mapping, so reverse scroll reverses cleanly. */
export function exitFromProgress(progress: number) {
  return smoothstep(0.02, 0.72, progress);
}

export function AquaticWordmark({
  maskUrl,
  treatment,
  controls,
  progressRef,
  timeRef,
  replayToken,
  startArrived,
  still,
  stillTime,
  stillArrival,
  onArrived,
  onError,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const materialRef = useRef<AquaticMaterial | null>(null);
  const maskRef = useRef<WordmarkMask | null>(null);
  const maskLoadedRef = useRef(false);
  const pointsCacheRef = useRef(new Map<number, ReturnType<typeof extractPoints>>());
  const wakeRef = useRef<(() => void) | null>(null);
  const settingsRef = useRef<AquaticSettings>(settingsFromControls(treatment, controls));
  const treatmentRef = useRef<Exclude<AquaticTreatment, "A">>(treatment);
  const startArrivedRef = useRef(startArrived);
  const callbacksRef = useRef({ onArrived, onError });

  // Keep the loop's latest props in refs without restarting it on every
  // control change. This effect runs before the mask / lifecycle effects.
  useEffect(() => {
    settingsRef.current = settingsFromControls(treatment, controls);
    treatmentRef.current = treatment;
    startArrivedRef.current = startArrived;
    callbacksRef.current = { onArrived, onError };
  });

  // Load the exact wordmark mask once per mount.
  useEffect(() => {
    let active = true;
    maskLoadedRef.current = false;
    loadWordmarkMask(maskUrl)
      .then(mask => {
        if (!active) return;
        maskRef.current = mask;
        maskLoadedRef.current = true;
        // Trigger the point-extraction effect by nudging a synthetic wake after it runs.
        pointsCacheRef.current.clear();
        // The extraction effect below runs after this paint; if the canvas is
        // already mounted, it will call wakeRef. A rAF covers the case where the
        // mask resolves before that effect has registered points.
        requestAnimationFrame(() => {
          if (active) wakeRef.current?.();
        });
      })
      .catch(error => {
        if (!active) return;
        callbacksRef.current.onError(
          error instanceof Error ? error.message : "The approved wordmark mask could not be loaded.",
        );
      });
    return () => {
      active = false;
    };
  }, [maskUrl]);

  // Extract or reuse deterministic point positions whenever density changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const material = materialRef.current ?? new AquaticMaterial();
    materialRef.current = material;
    const apply = () => {
      const mask = maskRef.current;
      if (!mask || !maskLoadedRef.current) return;
      const densityKey = Math.round(controls.density);
      let points = pointsCacheRef.current.get(densityKey);
      if (!points) {
        points = extractPoints(mask, controls.density);
        pointsCacheRef.current.set(densityKey, points);
      }
      material.setPoints(points);
      canvas.dataset.aquaticPoints = String(points.length);
      wakeRef.current?.();
    };
    apply();
    // Loading is async; poll for the mask only for this cheap extraction setup.
    let frame = 0;
    const wait = () => {
      if (maskLoadedRef.current) {
        apply();
        return;
      }
      frame = requestAnimationFrame(wait);
    };
    if (!maskLoadedRef.current) frame = requestAnimationFrame(wait);
    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [controls.density]);

  // Main animation / scheduling lifecycle.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) {
      callbacksRef.current.onError("The aquatic material requires a 2D canvas context.");
      return;
    }
    const material = materialRef.current ?? new AquaticMaterial();
    materialRef.current = material;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;
    let inView = true;
    let frame = 0;
    let last = 0;
    let resumeTimer = 0;
    let arrived = false;
    let arrivalStart = 0;
    let arrivalValue = 1;
    let arrivalActive = false;
    let scaleX = 1;
    let scaleY = 1;
    let minRadius = 0;
    let disposed = false;

    if (still) {
      arrived = true;
      arrivalValue = stillArrival ?? 1;
      arrivalActive = false;
      if (stillTime !== null) timeRef.current = stillTime;
    } else if (startArrivedRef.current || reduced) {
      arrived = true;
      arrivalValue = 1;
      arrivalActive = false;
    } else {
      arrivalValue = 0;
      arrivalActive = true;
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssWidth = Math.max(1, rect.width);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const targetWidth = Math.min(MAX_CANVAS_WIDTH, Math.max(1, Math.round(cssWidth * dpr)));
      const targetHeight = Math.max(1, Math.round(targetWidth * (DESIGN_HEIGHT / DESIGN_WIDTH)));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      scaleX = targetWidth / DESIGN_WIDTH;
      scaleY = targetHeight / DESIGN_HEIGHT;
      // Keep point detail legible at 390 px without changing the desktop material.
      minRadius = cssWidth < 560 ? 0.62 * (targetWidth / cssWidth) : 0;
    };

    const drawFrame = (now: number, overrideArrival?: number, overrideExit?: number) => {
      const settings = settingsRef.current;
      const arrival = overrideArrival ?? (arrivalActive ? arrivalValue : 1);
      const exit = overrideExit ?? exitFromProgress(progressRef.current);
      material.draw(context, {
        time: timeRef.current,
        arrival,
        exit,
        settings,
        scaleX,
        scaleY,
        minRadius,
        dpr: Math.min(2, window.devicePixelRatio || 1),
      });
      canvas.dataset.aquaticReady = "true";
      canvas.dataset.aquaticTreatment = treatmentRef.current;
      canvas.dataset.aquaticTime = timeRef.current.toFixed(3);
      canvas.dataset.aquaticArrival = arrival.toFixed(3);
      canvas.dataset.aquaticExit = exit.toFixed(3);
    };

    // The hero updates its scroll progress from its own rAF, so a scroll event
    // can arrive while progressRef still holds the previous (covered) value.
    // The loop therefore stops while covered but keeps a cheap one-shot wake
    // timer; reverse scroll or a programmatic jump resumes as soon as the hero
    // reports a visible progress. No scroll event is required for recovery.
    const canRun = () => !still && !reduced && inView && !document.hidden;

    const scheduleResume = () => {
      if (resumeTimer || disposed || still || reduced) return;
      resumeTimer = window.setTimeout(() => {
        resumeTimer = 0;
        if (disposed || still || reduced || !inView || document.hidden) return;
        if (progressRef.current < 0.985) wake();
        else scheduleResume();
      }, 120);
    };

    const tick = (now: number) => {
      frame = 0;
      if (disposed || !canRun()) return;
      if (progressRef.current >= 0.985) {
        scheduleResume();
        return;
      }
      if (!last) last = now;
      if (now - last > FRAME_INTERVAL_MS) {
        const dt = Math.min(MAX_DT, (now - last) / 1000);
        last = now;
        if (arrivalActive) {
          if (!arrivalStart) arrivalStart = now;
          arrivalValue = clamp((now - arrivalStart) / ARRIVAL_MS, 0, 1);
          if (arrivalValue >= 1) {
            arrivalActive = false;
            if (!arrived) {
              arrived = true;
              callbacksRef.current.onArrived();
            }
          }
        }
        timeRef.current += dt;
        drawFrame(now);
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (disposed) return;
      if (still) {
        resize();
        drawFrame(performance.now(), stillArrival ?? 1);
        return;
      }
      if (reduced) {
        resize();
        drawFrame(performance.now(), 1, 0);
        return;
      }
      if (!canRun()) return;
      if (progressRef.current >= 0.985) {
        scheduleResume();
        return;
      }
      if (!frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    resize();
    if (still) {
      drawFrame(performance.now(), stillArrival ?? 1);
    } else if (reduced) {
      drawFrame(performance.now(), 1, 0);
    } else {
      drawFrame(performance.now());
      if (canRun()) {
        if (progressRef.current < 0.985) {
          last = 0;
          frame = requestAnimationFrame(tick);
        } else {
          scheduleResume();
        }
      }
    }
    wakeRef.current = wake;

    const onScroll = () => {
      if (still) {
        // Still captures must follow scroll progress without advancing the material clock.
        requestAnimationFrame(() => requestAnimationFrame(() => wake()));
      } else {
        wake();
      }
    };
    const onVisibility = () => {
      if (document.hidden) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        if (resumeTimer) {
          window.clearTimeout(resumeTimer);
          resumeTimer = 0;
        }
      } else {
        wake();
      }
    };
    const onMotion = () => {
      reduced = motion.matches;
      if (reduced) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        arrivalActive = false;
        arrivalValue = 1;
        arrived = true;
        wake();
      } else {
        wake();
      }
    };
    const onContextLost = (event: Event) => {
      event.preventDefault();
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      callbacksRef.current.onError("The aquatic material canvas context was lost. Reload to restart the mark.");
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            resize();
            wake();
          })
        : null;
    resizeObserver?.observe(canvas);
    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            entries => {
              const entry = entries[0];
              inView = entry?.isIntersecting ?? true;
              if (inView) wake();
              else if (frame) {
                cancelAnimationFrame(frame);
                frame = 0;
              }
            },
            { rootMargin: "120px 0px" },
          )
        : null;
    intersectionObserver?.observe(canvas);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);
    canvas.addEventListener("contextlost", onContextLost as EventListener);

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      if (resumeTimer) {
        window.clearTimeout(resumeTimer);
        resumeTimer = 0;
      }
      if (wakeRef.current === wake) wakeRef.current = null;
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      canvas.removeEventListener("contextlost", onContextLost as EventListener);
    };
    // The lifecycle is intentionally rebuilt for deterministic captures and
    // arrival replay; controls and progress are read through refs without
    // restarting the loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maskUrl, still, stillTime, stillArrival, replayToken]);

  // Redraw immediately when material parameters or treatment change while a
  // loop is not running (reduced motion, offscreen, still capture).
  useEffect(() => {
    wakeRef.current?.();
  }, [treatment, controls.water, controls.brightness, controls.caustic, controls.density]);

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      aria-hidden="true"
      data-aquatic-canvas
      data-wordmark-source="wordmark-paper.svg"
      data-material="phosphor-aquatic-type-01"
      data-aquatic-treatment={treatment}
    />
  );
}
