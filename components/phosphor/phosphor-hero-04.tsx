"use client";

import { useEffect, useRef, useState } from "react";
import { FishSurface, type FishSurfaceHandle } from "@/components/phosphor/fish-surface";
import { AquaticWordmark } from "@/components/phosphor/aquatic/aquatic-wordmark";
import {
  type AquaticControls,
  type AquaticTreatment,
} from "@/components/phosphor/aquatic/aquatic-material";
import base from "./phosphor.module.css";
import styles from "./phosphor-04.module.css";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Approved signature material. The 03 source default was B / reference. */
export const APPROVED_CONTROLS: AquaticControls = {
  water: 84,
  density: 60,
  brightness: 100,
  caustic: 180,
};

const treatment: AquaticTreatment = "C";
const waterline = "B";

export function PhosphorHero04({ wordmarkMaskUrl }: { wordmarkMaskUrl: string }) {
  const hero = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const foreground = useRef<HTMLDivElement>(null);
  const topBar = useRef<HTMLElement>(null);
  const bottomBar = useRef<HTMLDivElement>(null);
  const surface = useRef<FishSurfaceHandle>(null);
  const progressRef = useRef(0);
  const timeRef = useRef(0);
  const departingRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [mediaError, setMediaError] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [paused, setPaused] = useState(false);
  const [departing, setDeparting] = useState(false);
  const [aquaticFailed, setAquaticFailed] = useState(false);

  useEffect(() => {
    const node = hero.current;
    const stageNode = stage.current;
    const foregroundNode = foreground.current;
    const surfaceHandle = surface.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const purpose = document.getElementById("purpose");
    const focusRegions = [topBar.current, bottomBar.current].filter(
      (element): element is HTMLElement => Boolean(element),
    );

    let occluded = false;
    let frame = 0;

    const clearRegionInert = () => {
      for (const region of focusRegions) region.removeAttribute("inert");
    };

    const syncRegionInert = (paperTop: number) => {
      for (const region of focusRegions) {
        const rect = region.getBoundingClientRect();
        // Remove focus as soon as a region is fully above the viewport or fully
        // behind the opaque paper. This is measured geometry, not a fade proxy.
        const covered = rect.bottom <= 0 || rect.top >= paperTop - 0.5;
        region.toggleAttribute("inert", covered);
      }
    };

    const update = () => {
      frame = 0;
      if (motion.matches) {
        node.style.setProperty("--hero-progress", "0");
        progressRef.current = 0;
        if (departingRef.current) {
          departingRef.current = false;
          setDeparting(false);
        }

        clearRegionInert();
        if (occluded) {
          surfaceHandle?.setOccluded(false);
          occluded = false;
        }
        return;
      }

      // The travel is the actual sticky distance. Using window.innerHeight here
      // would drift with mobile browser chrome and could unpin the stage before
      // the paper had fully covered it.
      const stageHeight = stageNode?.offsetHeight ?? window.innerHeight;
      const total = Math.max(0, node.offsetHeight - stageHeight);
      const rect = node.getBoundingClientRect();
      const progress = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
      progressRef.current = progress;
      node.style.setProperty("--hero-progress", progress.toFixed(4));

      const nextDeparting = progress > 0;
      if (nextDeparting !== departingRef.current) {
        departingRef.current = nextDeparting;
        setDeparting(nextDeparting);
      }

      // The purpose section is the opaque occluder. Its viewport top is the
      // live paper boundary, which is exact for every travel/stage pairing.
      const paperTop = purpose?.getBoundingClientRect().top ?? window.innerHeight;

      syncRegionInert(paperTop);
      const nextOccluded = paperTop <= 0.5;
      if (nextOccluded !== occluded) {
        surfaceHandle?.setOccluded(nextOccluded);
        occluded = nextOccluded;
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      foregroundNode?.removeAttribute("inert");
      clearRegionInert();
      surfaceHandle?.setOccluded(false);
    };
  }, []);

  const aquaticActive = !aquaticFailed;
  const running = mediaError ? !paused : playing;

  return (
    <section
      className={`${base.hero} ${styles.hero04}`}
      ref={hero}
      aria-label="Nullworx studio"
      data-phosphor-hero

      data-waterline={waterline}
      data-departing={departing ? "true" : "false"}
      data-treatment={treatment}
      data-aquatic={aquaticActive ? "true" : "false"}
    >
      <div className={base.stage} ref={stage}>
        <div
          className={`${base.fishFrame} ${styles.fishPlane}`}
          data-framing="contain"
          data-waterline-fish
        >
          <FishSurface
            ref={surface}
            startTime={15.16}
            autoPlay
            onReadyChange={setReady}
            onPlayingChange={setPlaying}
            onError={() => setMediaError(true)}
          />
        </div>

        <div className={base.foreground} ref={foreground}>
          <div className={styles.interfacePlane} data-waterline-interface>
            <header className={base.topBar} ref={topBar} data-waterline-topbar>
              <p className={base.topBrand}>N/W <span className={base.topSquare} aria-hidden="true" /></p>
              <span className={base.rule} aria-hidden="true" />
              <nav className={base.topNav} aria-label="Homepage sections">
                <a href="#purpose">PROBLEM</a>
                <a href="#systems">SCENARIO</a>
                <a href="#evidence">EVIDENCE</a>
                <a href="#pilot">PILOT</a>
                {(mediaError ? aquaticActive : ready) && (
                  <button
                    type="button"
                    className={base.navAction}
                    onClick={() => {
                      setPaused(mediaError ? !paused : playing);
                      if (!mediaError) surface.current?.toggle();
                    }}
                    aria-label={running ? "Pause animation" : "Play animation"}
                  >
                    {running ? "PAUSE" : "PLAY"}
                  </button>
                )}
              </nav>
            </header>

            <span className={base.registrationTop} aria-hidden="true" data-waterline-registration>+</span>
            <span className={base.registrationBottom} aria-hidden="true" data-waterline-registration>+</span>

            <p className={base.strap}>Research tools for operations teams</p>
            <div className={base.bottomBar} ref={bottomBar} data-waterline-bottombar>
              <a className={base.scrollCue} href="#purpose">
                SCROLL <span aria-hidden="true">↓</span>
              </a>
              <span className={base.rule} aria-hidden="true" />
              <span className={base.loopLabel}>LOOP / 030</span>
            </div>
          </div>

          <div
            className={`${base.wordmarkSlot} ${styles.wordmarkPlane}`}
            data-wordmark-slot
            data-waterline-wordmark
            data-active-treatment={treatment}
          >
            {aquaticActive ? (
              <h1 className={base.wordmark} aria-label="Nullworx" data-aquatic-wordmark>
                <AquaticWordmark
                  maskUrl={wordmarkMaskUrl}
                  treatment={treatment}
                  controls={APPROVED_CONTROLS}
                  progressRef={progressRef}
                  timeRef={timeRef}
                  replayToken={0}
                  startArrived={arrived}
                  still={paused || (ready && !playing)}
                  stillTime={null}
                  stillArrival={null}
                  onArrived={() => setArrived(true)}
                  onError={() => setAquaticFailed(true)}
                />
                <span className={base.staticMark} aria-hidden="true" style={{ maskImage: `url("${wordmarkMaskUrl}")` }} />
              </h1>
            ) : (
              <h1 className={base.wordmark} aria-label="Nullworx">
                <span className={base.staticMark} aria-hidden="true" style={{ maskImage: `url("${wordmarkMaskUrl}")` }} />
              </h1>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
