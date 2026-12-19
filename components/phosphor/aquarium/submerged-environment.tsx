"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ResolutionEnding } from "@/content/phosphor/resolution";
import type { GlassMaterial } from "@/content/phosphor/submergence";
import { AquariumRefraction, type RefractionPanel } from "./aquarium-refraction";
import styles from "./aquarium-06.module.css";
import liquidStyles from "./liquid-glass-07.module.css";

type VideoPhase =
  | "idle"
  | "loading"
  | "ready"
  | "playing"
  | "paused"
  | "blocked"
  | "error"
  | "reduced"
  | "low-power";

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

type NavigatorLike = Navigator & {
  connection?: NetworkInformationLike;
  deviceMemory?: number;
};

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function smoothstep(value: number, min: number, max: number) {
  const t = clamp((value - min) / Math.max(0.0001, max - min));
  return t * t * (3 - 2 * t);
}

/**
 * The local candidate deliberately fails toward the lighter material. It does
 * not autoplay video or allocate a WebGL surface on a low-power/measured
 * connection unless the owner explicitly presses Play.
 */
function detectLowPower() {
  if (typeof window === "undefined") return false;
  const navigatorLike = window.navigator as NavigatorLike;
  const connection = navigatorLike.connection;
  if (connection?.saveData) return true;
  if (connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g") return true;
  if (typeof navigatorLike.deviceMemory === "number" && navigatorLike.deviceMemory <= 2) return true;
  if (typeof navigatorLike.hardwareConcurrency === "number" && navigatorLike.hardwareConcurrency <= 2) {
    return true;
  }
  return window.matchMedia?.("(prefers-reduced-data: reduce)").matches ?? false;
}

export function SubmergedEnvironment({
  glass,
  ending = "a",
  liquidGlass = false,
  children,
}: {
  glass: GlassMaterial;
  ending?: ResolutionEnding;
  liquidGlass?: boolean;
  children: ReactNode;
}) {
  const environmentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<AquariumRefraction | null>(null);
  const panelsRef = useRef<RefractionPanel[]>([]);
  const parallaxRef = useRef(0);
  const refractionUnavailableRef = useRef(false);
  const resolutionRevealRef = useRef(0);
  const resolutionOpenRef = useRef(0);
  const resolutionActiveRef = useRef(false);
  const pointerRef = useRef({ x: 0.5, y: 0.5, strength: 0 });

  const sceneActiveRef = useRef(false);
  const userPausedRef = useRef(false);
  const userOptInRef = useRef(false);
  const blockedRef = useRef(false);
  const requestedRef = useRef(false);
  const motionRef = useRef(false);
  const lowPowerRef = useRef(false);
  const videoReadyRef = useRef(false);
  const videoErrorRef = useRef(false);
  const phaseRef = useRef<VideoPhase>("idle");
  const syncRef = useRef<() => void>(() => {});
  const requestRef = useRef<() => void>(() => {});

  const [videoPhase, setVideoPhase] = useState<VideoPhase>("idle");
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [sceneActive, setSceneActive] = useState(false);
  const [resolutionActive, setResolutionActive] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [motionReduced, setMotionReduced] = useState(false);
  const [lowPower, setLowPower] = useState(false);

  const playing = videoPhase === "playing";

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video || videoErrorRef.current) return;
    if (!video.paused) {
      userPausedRef.current = true;
      video.pause();
      return;
    }
    userPausedRef.current = false;
    userOptInRef.current = true;
    blockedRef.current = false;
    if (!requestedRef.current) requestRef.current();
    syncRef.current();
  };

  useEffect(() => {
    const environment = environmentRef.current!;
    const video = videoRef.current!;
    const canvas = canvasRef.current!;
    if (!environment || !video || !canvas) return;

    let mounted = true;
    let frame = 0;
    setDocumentVisible(!document.hidden);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reducedAtMount = motionQuery.matches;
    const lowAtMount = detectLowPower();
    motionRef.current = reducedAtMount;
    lowPowerRef.current = lowAtMount;
    setMotionReduced(reducedAtMount);
    setLowPower(lowAtMount);
    if (reducedAtMount) setPhase("reduced");
    else if (lowAtMount) setPhase("low-power");

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "none";

    function setPhase(next: VideoPhase) {
      if (!mounted || phaseRef.current === next) return;
      phaseRef.current = next;
      setVideoPhase(next);
    }

    function handlePlayError(error: unknown) {
      if (!mounted) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        blockedRef.current = true;
        setPhase("blocked");
        return;
      }
      if (error instanceof DOMException && error.name === "AbortError") return;
      videoErrorRef.current = true;
      setVideoError(true);
      setPhase("error");
    }

    function attemptPlay() {
      if (!mounted || !videoReadyRef.current || videoErrorRef.current) return;
      if (blockedRef.current && !userOptInRef.current) return;
      if (!video.paused) return;
      const promise = video.play();
      if (promise) promise.catch(handlePlayError);
    }

    function syncPlayback() {
      if (!mounted) return;
      const autoAllowed = !motionRef.current && !lowPowerRef.current;
      const shouldPlay =
        videoReadyRef.current &&
        !videoErrorRef.current &&
        sceneActiveRef.current &&
        !document.hidden &&
        !userPausedRef.current &&
        (!blockedRef.current || userOptInRef.current) &&
        (autoAllowed || userOptInRef.current);
      if (shouldPlay) attemptPlay();
      else if (!video.paused) video.pause();
    }

    function requestVideo() {
      if (!mounted || requestedRef.current) return;
      if ((motionRef.current || lowPowerRef.current) && !userOptInRef.current) return;
      requestedRef.current = true;
      setPhase("loading");
      video.preload = "auto";
      video.src = "/media/studio/film-568bec1e";
      video.load();
      // A click is a user gesture; queue the play request before the load
      // settles so the media policy can attach it to that gesture.
      if (userOptInRef.current) {
        const promise = video.play();
        if (promise) promise.catch(handlePlayError);
      }
    }

    function onLoadedData() {
      if (!mounted) return;
      videoReadyRef.current = true;
      setVideoReady(true);
      if (phaseRef.current === "loading" || phaseRef.current === "idle") setPhase("ready");
      syncPlayback();
    }

    function onPlaying() {
      if (!mounted) return;
      userPausedRef.current = false;
      setPhase("playing");
    }

    function onPause() {
      if (!mounted) return;
      if (phaseRef.current === "playing") setPhase("paused");
    }

    function onError() {
      if (!mounted) return;
      videoErrorRef.current = true;
      setVideoError(true);
      setPhase("error");
    }

    function onVisibility() {
      setDocumentVisible(!document.hidden);
      syncPlayback();
      schedule();
    }

    function onMotion() {
      motionRef.current = motionQuery.matches;
      setMotionReduced(motionQuery.matches);
      if (motionQuery.matches) {
        userOptInRef.current = false;
      } else if (sceneActiveRef.current) {
        requestVideo();
      }

      syncPlayback();
      schedule();
    }

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("canplay", onLoadedData);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("error", onError);

    function measure() {
      if (!mounted) return;
      const viewportHeight = window.innerHeight || 1;
      const environmentRect = environment.getBoundingClientRect();
      const environmentHeight = Math.max(1, environmentRect.height);
      const environmentProgress = clamp(
        -environmentRect.top / Math.max(1, environmentHeight - viewportHeight),
      );

      // Differential background parallax. The plate is scaled 1.06 in CSS,
      // leaving enough edge for a restrained +/-1.6% vertical drift.
      const shift =
        motionRef.current || lowPowerRef.current
          ? 0
          : (0.5 - environmentProgress) * 0.032 * viewportHeight;
      parallaxRef.current = shift;
      environment.style.setProperty("--aquarium-parallax", `${shift.toFixed(2)}px`);

      const purpose = document.getElementById("purpose");
      let open = 1;
      if (purpose) {
        if (motionRef.current) {
          open = 1;
        } else {
          const rect = purpose.getBoundingClientRect();
          const travel = Math.max(1, purpose.offsetHeight - viewportHeight);
          const raw = clamp(-rect.top / travel);
          open = smoothstep(raw, 0.04, 0.82);
        }
      }
      environment.style.setProperty("--purpose-open", open.toFixed(4));
      environment.dataset.purposeOpen = open > 0.002 ? "true" : "false";

      const resolution = document.getElementById("resolution");
      if (resolution) {
        const rect = resolution.getBoundingClientRect();
        const travel = Math.max(1, resolution.offsetHeight - viewportHeight);
        const raw = clamp(-rect.top / travel);
        const reduced = motionRef.current || lowPowerRef.current;
        const resolutionOpen = reduced ? 1 : smoothstep(raw, 0.02, 0.9);
        const resolutionCta = reduced ? 1 : smoothstep(raw, 0.5, 0.95);
        resolutionOpenRef.current = resolutionOpen;
        const reveal = reduced ? 0 : smoothstep(raw, 0.12, 0.92);
        environment.style.setProperty("--resolution-open", resolutionOpen.toFixed(4));
        environment.style.setProperty("--resolution-cta", resolutionCta.toFixed(4));
        environment.dataset.resolutionOpen = resolutionOpen.toFixed(4);
        environment.dataset.resolutionCta = resolutionCta.toFixed(4);
        environment.dataset.resolutionReveal = reveal.toFixed(4);
        resolutionRevealRef.current = reveal;
        const nextActive = rect.bottom > 4 && rect.top < viewportHeight - 4;
        environment.dataset.resolutionActive = nextActive ? "true" : "false";
        if (nextActive !== resolutionActiveRef.current) {
          resolutionActiveRef.current = nextActive;
          setResolutionActive(nextActive);
        }
      }

      const canvasRect = canvas.getBoundingClientRect();
      const panels: RefractionPanel[] = [];
      if (canvasRect.width > 2 && canvasRect.height > 2) {
        for (const node of Array.from(
          environment.querySelectorAll<HTMLElement>("[data-glass-surface]"),
        )) {
          const rect = node.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) continue;
          panels.push({
            x: rect.left - canvasRect.left,
            y: rect.top - canvasRect.top,
            width: rect.width,
            height: rect.height,
            radius: Number.parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0,
            liquid: liquidGlass || node.dataset.liquidGlass === "true",
            resolution: node.dataset.glassPanel?.startsWith("resolution") === true,
          });
        }
      }
      panelsRef.current = panels;
      rendererRef.current?.setPanels(panels);
      rendererRef.current?.setParallax(shift);
      rendererRef.current?.setResolutionOpen(resolutionOpenRef.current);
      rendererRef.current?.setPhosphor(
        environment.dataset.ending === "b" && resolutionActiveRef.current ? 1 : 0,
        resolutionRevealRef.current,
      );

      const scenes = Array.from(
        environment.querySelectorAll<HTMLElement>("[data-aquarium-scene]"),
      );
      let active = false;
      for (const scene of scenes) {
        const rect = scene.getBoundingClientRect();
        // The fixed player control sits in the top band of the viewport. A
        // scene is live only while it covers that band: a sliver of the next
        // aquarium chapter peeking in below an opaque paper or ink section
        // must not float the control over that previous chapter's content.
        if (rect.bottom <= 4 || rect.top > 0.5) continue;
        // The purpose backdrop begins painting under the rising veil, but its
        // media and control are held until the hero is covered and the
        // aperture actually exposes the plate. A paused hidden video is still
        // a hidden video, even when its surrounding section is on screen.
        if (scene.id === "purpose" && open <= 0.01) continue;
        // Stop the backdrop when the opaque contact rail reaches the playback control.
        // The pilot chapter is now a separate section; target the resolution rail itself.
        if (scene === resolution && (environment.querySelector<HTMLElement>("[data-resolution-cta-rail]")?.getBoundingClientRect().top ?? Infinity) < 76) continue;
        active = true;
        break;
      }
      if (window.scrollY > 0 && purpose && purpose.getBoundingClientRect().top < viewportHeight * 0.65 &&
          purpose.getBoundingClientRect().bottom > 0 && !document.hidden) requestVideo();
      if (active !== sceneActiveRef.current) {
        sceneActiveRef.current = active;
        setSceneActive(active);
        if (active) requestVideo();
        syncPlayback();
      }
    }

    function schedule() {
      if (!mounted || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    }

    syncRef.current = syncPlayback;
    requestRef.current = requestVideo;

    const updatePointer = (event: PointerEvent) => {
      if (!sceneActiveRef.current) return;
      const x = event.clientX / Math.max(1, window.innerWidth);
      const y = event.clientY / Math.max(1, window.innerHeight);
      const strength = event.type === "pointerdown" ? 1.35 : 1;
      pointerRef.current = { x, y, strength };
      rendererRef.current?.setPointer(x, y, strength);
    };
    const endPointer = (event: PointerEvent) => {
      if (!sceneActiveRef.current) return;
      if (event.type === "pointerup" && event.pointerType === "mouse") return;
      pointerRef.current = { ...pointerRef.current, strength: 0 };
      rendererRef.current?.setPointer(
        pointerRef.current.x,
        pointerRef.current.y,
        0,
      );
    };

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(environment);
    resizeObserver.observe(canvas);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.addEventListener("load", schedule, { once: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotion);
    window.visualViewport?.addEventListener("resize", schedule);
    environment.addEventListener("pointermove", updatePointer, { passive: true });
    environment.addEventListener("pointerdown", updatePointer, { passive: true });
    environment.addEventListener("pointerup", endPointer, { passive: true });
    environment.addEventListener("pointercancel", endPointer, { passive: true });
    environment.addEventListener("pointerleave", endPointer, { passive: true });
    document.fonts?.ready.then(schedule).catch(() => {});

    measure();
    schedule();

    return () => {
      mounted = false;
      if (frame) cancelAnimationFrame(frame);
      syncRef.current = () => {};
      requestRef.current = () => {};
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.removeEventListener("load", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotion);
      window.visualViewport?.removeEventListener("resize", schedule);
      environment.removeEventListener("pointermove", updatePointer);
      environment.removeEventListener("pointerdown", updatePointer);
      environment.removeEventListener("pointerup", endPointer);
      environment.removeEventListener("pointercancel", endPointer);
      environment.removeEventListener("pointerleave", endPointer);
      resizeObserver.disconnect();
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("canplay", onLoadedData);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("error", onError);
      if (!video.paused) video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [liquidGlass]);

  // One shared full-screen GPU surface serves the glass refraction and, only
  // for ending B, the resolution mark pass. The same context is suspended on
  // the editorial paper and outside the scene; the finale never allocates a
  // second context or a second decoded video.
  useEffect(() => {
    const environment = environmentRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!environment || !canvas || !video) return;

    const configEligible =
      glass === "refract" && videoReady && !motionReduced && !lowPower && !videoError;

    if (!configEligible) {
      rendererRef.current?.dispose();
      rendererRef.current = null;
      environment.dataset.refraction = "off";
      return;
    }

    if (refractionUnavailableRef.current) {
      environment.dataset.refraction = "fallback";
      return;
    }

    const resolutionPhosphor = ending === "b" && resolutionActive;
    // Explicit pause keeps the B interpretation as a still. A blocked autoplay
    // is different: the poster must remain until the owner deliberately starts
    // playback, so it may not allocate or expose the GPU surface.
    const holdResolutionStill = resolutionPhosphor && videoPhase === "paused";
    const shouldRender =
      sceneActive && documentVisible && (playing || holdResolutionStill);
    if (!shouldRender) {
      if (rendererRef.current) {
        rendererRef.current.setSuspended(true);
        environment.dataset.refraction = "suspended";
      } else {
        environment.dataset.refraction = "off";
      }
      return;
    }

    if (!rendererRef.current) {
      try {
        rendererRef.current = new AquariumRefraction(canvas, video, {
          onContextLost: () => {
            refractionUnavailableRef.current = true;
            rendererRef.current?.dispose();
            rendererRef.current = null;
            if (environmentRef.current) environmentRef.current.dataset.refraction = "fallback";
          },
        });
      } catch {
        refractionUnavailableRef.current = true;
        environment.dataset.refraction = "fallback";
        return;
      }
      const renderer = rendererRef.current;
      renderer.setPanels(panelsRef.current);
      renderer.setParallax(parallaxRef.current);
      renderer.setResolutionOpen(resolutionOpenRef.current);
      renderer.setPhosphor(resolutionPhosphor ? 1 : 0, resolutionRevealRef.current);
      renderer.setPointer(
        pointerRef.current.x,
        pointerRef.current.y,
        pointerRef.current.strength,
      );
      renderer.start();
    } else {
      rendererRef.current.setSuspended(false);
      rendererRef.current.setPhosphor(
        resolutionPhosphor ? 1 : 0,
        resolutionRevealRef.current,
      );
    }
    environment.dataset.refraction = "live";
  }, [
    glass,
    videoReady,
    videoPhase,
    playing,
    sceneActive,
    resolutionActive,
    documentVisible,
    ending,
    motionReduced,
    lowPower,
    videoError,
  ]);

  useEffect(() => {
    return () => {
      rendererRef.current?.dispose();
      rendererRef.current = null;
    };
  }, []);

  const controlLabel = videoError
    ? "Aquarium unavailable"
    : playing
      ? "Pause aquarium"
      : "Play aquarium";

  return (
    <div
      ref={environmentRef}
      className={`${styles.environment} ${liquidGlass ? liquidStyles.environment : ""}`}
      data-phosphor-environment
      data-liquid-glass={liquidGlass ? "true" : undefined}
      data-ending={ending}
      data-glass={glass}
      data-video-state={videoPhase}
      data-scene-active={sceneActive ? "true" : "false"}
      data-low-power={lowPower ? "true" : "false"}
    >
      <div className={styles.backdrop} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={styles.poster}
          src="/media/studio/poster-34fd7850"
          data-aquarium-poster
          alt=""
          width={1280}
          height={720}
          loading="lazy"
          decoding="async"
        />
        <video
          ref={videoRef}
          className={styles.video}
          data-aquarium-video
          width={1280}
          height={720}
          muted
          playsInline
          loop
          {...({ loading: "lazy" } as { loading: "lazy" })}
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
        <canvas ref={canvasRef} className={styles.canvas} width={1} height={1} aria-hidden="true" />
        <div className={styles.wash} />
      </div>

      <button
        type="button"
        className={styles.videoControl}
        data-aquarium-control
        data-playing={playing}
        hidden={!sceneActive}
        disabled={videoError}
        onClick={togglePlayback}
        aria-label={controlLabel}
      >
        <span className={styles.videoControlDot} aria-hidden="true" />
        {controlLabel}
      </button>

      {children}

    </div>
  );
}
