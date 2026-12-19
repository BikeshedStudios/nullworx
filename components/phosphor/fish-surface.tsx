"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  PHOSPHOR_DEFAULTS,
  PhosphorCompositor,
  type PhosphorMetrics,
} from "@/components/phosphor/renderer/phosphor-compositor";
import { parseFeaturedMedia, verifyFeaturedBytes } from "@/components/white-journey/featured-media";
import styles from "./phosphor.module.css";

const RECEIPT = parseFeaturedMedia(process.env.NEXT_PUBLIC_ASCII_FEATURED_MEDIA);

export type FishSurfaceHandle = {
  /** Pause while the hero is covered by the editorial page, without changing the play intent. */
  setOccluded: (occluded: boolean) => void;
  toggle: () => void;
  getMetrics: () => PhosphorMetrics | null;
};

type FishSurfaceProps = {
  startTime?: number;
  autoPlay?: boolean;
  onReadyChange?: (ready: boolean) => void;
  onPlayingChange?: (playing: boolean) => void;
  onError?: () => void;
};

export const FishSurface = forwardRef<FishSurfaceHandle, FishSurfaceProps>(function FishSurface(
  { startTime = 15.16, autoPlay = true, onReadyChange, onPlayingChange, onError }: FishSurfaceProps,
  ref,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const compositor = useRef<PhosphorCompositor | null>(null);
  const callbacks = useRef({ onReadyChange, onPlayingChange, onError });
  const readyRef = useRef(false);
  const sourceReadyRef = useRef(false);
  const wantedPlayRef = useRef(false);
  const inViewRef = useRef(false);
  const occludedRef = useRef(false);
  const reducedRef = useRef(false);
  const errorRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});
  const toggleRef = useRef<() => void>(() => {});
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  callbacks.current = { onReadyChange, onPlayingChange, onError };

  useImperativeHandle(ref, () => ({
    setOccluded: value => {
      occludedRef.current = value;
      syncRef.current();
    },
    toggle: () => toggleRef.current(),
    getMetrics: () => compositor.current?.metrics() ?? null,
  }), []);

  useEffect(() => {
    const canvasNode = canvas.current;
    const videoNode = video.current;
    const rootNode = root.current;
    if (!canvasNode || !videoNode || !rootNode) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const defer = connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType ?? "") ||
      window.matchMedia("(prefers-reduced-data: reduce)").matches;
    let active = true;
    let instance: PhosphorCompositor;
    try {
      instance = new PhosphorCompositor(canvasNode, {
        onContextLost: () => {
          if (!active) return;
          fail();
        },
      });
    } catch {
      callbacks.current.onError?.();
      return;
    }
    compositor.current = instance;
    instance.setParams(PHOSPHOR_DEFAULTS);
    instance.setVideo(videoNode);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = motion.matches;

    const emitPlaying = (value: boolean) => {
      setPlaying(value);
      callbacks.current.onPlayingChange?.(value);
    };

    const fail = () => {
      if (!active || errorRef.current) return;
      errorRef.current = true;
      wantedPlayRef.current = false;
      videoNode.pause();
      emitPlaying(false);
      callbacks.current.onError?.();
    };

    const attemptPlay = () => {
      if (!active || !readyRef.current || !sourceReadyRef.current || errorRef.current) return;
      if (!videoNode.paused) return;
      void videoNode.play().catch(error => {
        if (!active) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        wantedPlayRef.current = false;
        emitPlaying(false);
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          // The nav's PLAY control is the explicit opt-in if the browser denies muted autoplay.
          return;
        }
        fail();
      });
    };

    const syncPlayback = () => {
      if (!active || errorRef.current) return;
      instance.setSuspended(document.hidden || !inViewRef.current || occludedRef.current);
      const shouldPlay =
        readyRef.current &&
        sourceReadyRef.current &&
        wantedPlayRef.current &&
        inViewRef.current &&
        !occludedRef.current &&
        !document.hidden;
      if (shouldPlay) attemptPlay();
      else if (!videoNode.paused) videoNode.pause();
    };
    syncRef.current = syncPlayback;

    const toggle = () => {
      if (errorRef.current) return;
      if (!requested) {
        wantedPlayRef.current = true;
        requestFilm();
        return;
      }
      if (!readyRef.current) return;
      if (wantedPlayRef.current) {
        wantedPlayRef.current = false;
        videoNode.pause();
        return;
      }
      wantedPlayRef.current = true;
      syncPlayback();
    };
    toggleRef.current = toggle;

    const maybeReady = () => {
      if (!active || readyRef.current || errorRef.current) return;
      if (videoNode.readyState < 2) return;
      if (Math.abs(videoNode.currentTime - startTime) > 0.4) return;
      readyRef.current = true;
      setReady(true);
      callbacks.current.onReadyChange?.(true);
      if (autoPlay && !defer && !reducedRef.current) wantedPlayRef.current = true;
      // A paused first frame is fully drawn before the loop begins. The loop itself
      // is native so there is no seek, remount, overlay flash, or idle timeout at 30s.
      syncPlayback();
    };

    const onLoadedMetadata = () => {
      if (!active) return;
      const max = Number.isFinite(videoNode.duration) ? Math.max(0, videoNode.duration - 0.05) : startTime;
      videoNode.currentTime = Math.min(Math.max(0, startTime), max);
    };

    const onSeeked = () => {
      maybeReady();
    };

    const onLoadedData = () => {
      maybeReady();
    };

    const onCanPlay = () => {
      maybeReady();
    };

    const onPlay = () => {
      if (active) emitPlaying(true);
    };

    const onPause = () => {
      if (active) emitPlaying(false);
    };

    const onError = () => {
      if (!active) return;
      fail();
    };

    const visibility = () => syncPlayback();
    const motionChange = () => {
      reducedRef.current = motion.matches;
      if (reducedRef.current) {
        wantedPlayRef.current = false;
        if (!videoNode.paused) videoNode.pause();
      }
    };

    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      inViewRef.current = entry.isIntersecting;
      if (entry.isIntersecting && !defer && !occludedRef.current) requestFilm();
      syncPlayback();
    }, { threshold: 0.01 });

    videoNode.addEventListener("loadedmetadata", onLoadedMetadata);
    videoNode.addEventListener("loadeddata", onLoadedData);
    videoNode.addEventListener("canplay", onCanPlay);
    videoNode.addEventListener("seeked", onSeeked);
    videoNode.addEventListener("play", onPlay);
    videoNode.addEventListener("pause", onPause);
    videoNode.addEventListener("error", onError);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", motionChange);
    observer.observe(rootNode);

    const controller = new AbortController();
    let requested = false;
    const requestFilm = () => {
      if (requested) return;
      requested = true;
      if (!RECEIPT) return fail();
      void verifyFeaturedBytes(RECEIPT, controller.signal)
        .then(() => {
          if (!active) return;
          sourceReadyRef.current = true;
          videoNode.src = RECEIPT.src;
          videoNode.load();
        })
        .catch(error => {
          if (!active || (error instanceof DOMException && error.name === "AbortError")) return;
          fail();
        });
    };
    if (defer) callbacks.current.onReadyChange?.(true);

    return () => {
      active = false;
      controller.abort();
      observer.disconnect();
      videoNode.removeEventListener("loadedmetadata", onLoadedMetadata);
      videoNode.removeEventListener("loadeddata", onLoadedData);
      videoNode.removeEventListener("canplay", onCanPlay);
      videoNode.removeEventListener("seeked", onSeeked);
      videoNode.removeEventListener("play", onPlay);
      videoNode.removeEventListener("pause", onPause);
      videoNode.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", motionChange);
      videoNode.pause();
      videoNode.removeAttribute("src");
      videoNode.load();
      instance.dispose();
      compositor.current = null;
      syncRef.current = () => {};
      toggleRef.current = () => {};
    };
    // One fixed, verified source and one compositor per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={root}
      className={styles.surface}
      data-ready={ready}
      data-playing={playing}
      data-phosphor-surface
    >
      <canvas
        ref={canvas}
        className={styles.canvas}
        role={ready ? "img" : undefined}
        aria-hidden={!ready}
        aria-label="A turquoise betta fish in cyan halftone on black"
      />
      <video
        ref={video}
        className={styles.video}
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
});

FishSurface.displayName = "FishSurface";
