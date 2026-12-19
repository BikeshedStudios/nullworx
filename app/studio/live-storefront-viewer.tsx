"use client";

import * as React from "react";
import styles from "./studio.module.css";
import { STOREFRONT_DEMOS } from "./storefront-demos";

type DemoInput = { id: string; name: string; url: string | null };
type Demo = { id: string; name: string; url: string };
type Props = { themes?: readonly DemoInput[]; headingLevel?: 2 | 3 };

type State = {
  selected: string;
  mode: "desktop" | "mobile";
  open: boolean;
  generation: number;
  status: string;
};

// Only the approved demonstration origins, never arbitrary user-provided URLs.
const DEMO_ORIGINS = new Set([
  "https://signal.nullworx.space",
  "https://press.nullworx.space",
  "https://staple.nullworx.space",
]);

export function approvedDemos(themes: readonly DemoInput[]): Demo[] {
  const seen = new Set<string>();
  return themes.flatMap((theme) => {
    if (!theme.url || seen.has(theme.id)) return [];
    try {
      const url = new URL(theme.url);
      if (!DEMO_ORIGINS.has(url.origin) || seen.has(url.origin) || url.username || url.password ||
          url.pathname !== "/" || url.search || url.hash) return [];
      seen.add(theme.id);
      seen.add(url.origin);
      return [{ id: theme.id, name: theme.name, url: url.href }];
    } catch {
      return [];
    }
  });
}

export default class LiveStorefrontViewer extends React.Component<Props, State> {
  state: State = {
    selected: approvedDemos(this.props.themes ?? STOREFRONT_DEMOS)[0]?.id ?? "",
    mode: "desktop",
    open: true,
    generation: 0,
    status: `Opening ${approvedDemos(this.props.themes ?? STOREFRONT_DEMOS)[0]?.name ?? "storefront"}…`,
  };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private launch: HTMLButtonElement | null = null;
  private frame: HTMLIFrameElement | null = null;
  private setLaunch = (node: HTMLButtonElement | null) => { this.launch = node; };
  private setFrame = (node: HTMLIFrameElement | null) => { this.frame = node; };

  private clearTimer = () => {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  };

  componentDidMount() {
    this.startTimer();
  }

  componentDidUpdate(_prevProps: Props, prevState: State) {
    if (prevState.generation !== this.state.generation) this.startTimer();
  }

  private startTimer() {
    this.clearTimer();
    const { open, generation, status } = this.state;
    if (open && status.startsWith("Opening ")) {
      this.timer = setTimeout(() => {
        this.setState((current) => current.open && current.generation === generation
          ? { status: "Preview is taking longer than expected. Open the full storefront if needed." }
          : null);
      }, 10000);
    }
  }

  componentWillUnmount() {
    this.clearTimer();
  }

  private openDemo = (demo: Demo, reset = false, focusFrame = false) => {
    this.setState((current) => {
      if (!reset && current.open && current.selected === demo.id) return null;
      return {
        selected: demo.id,
        open: true,
        generation: current.generation + 1,
        status: `Opening ${demo.name}…`,
      };
    }, () => { if (focusFrame) this.frame?.focus(); });
  };

  private closeDemo = () => {
    this.setState((current) => ({
      open: false,
      generation: current.generation + 1,
      status: "Preview closed.",
    }), () => this.launch?.focus());
  };

  private navigationFinished = (generation: number) => {
    if (!this.state.open || this.state.generation !== generation) return;
    this.clearTimer();
    // Cross-origin iframe load does not establish that its contents rendered.
    this.setState({ status: "Preview loaded or navigation completed. If the frame is blank, open the storefront directly." });
  };

  render() {
    const demos = approvedDemos(this.props.themes ?? STOREFRONT_DEMOS);
    const { selected, mode, open, generation, status } = this.state;
    const demo = demos.find((item) => item.id === selected) ?? demos[0];
    if (!demo) return null;
    const Heading = this.props.headingLevel === 3 ? "h3" : "h2";
    return (
      <section id="live-storefronts" className={styles.liveViewer} aria-labelledby="live-storefront-title">
        <div className={styles.liveHeading}>
          <div>
            <p className={styles.sectionKicker}>LIVE STOREFRONTS</p>
            <Heading id="live-storefront-title" className={styles.liveTitle}>Explore the storefronts.</Heading>
          </div>
          <p>Browse real product pages, galleries and carts without leaving Studio. Checkout is simulated.</p>
        </div>
        <div className={styles.liveToolbar}>
          <div role="group" aria-label="Select storefront" className={styles.liveControls}>
            {demos.map((item) => (
              <button key={item.id} type="button" className={styles.liveButton}
                aria-pressed={demo.id === item.id} onClick={() => this.openDemo(item)}>{item.name}</button>
            ))}
          </div>
          <div role="group" aria-label="Preview size and controls" className={styles.liveControls}>
            <button type="button" className={styles.liveButton} aria-pressed={mode === "desktop"}
              onClick={() => this.setState({ mode: "desktop" })}>Desktop</button>
            <button type="button" className={styles.liveButton} aria-pressed={mode === "mobile"}
              onClick={() => this.setState({ mode: "mobile" })}>Mobile</button>
            <button type="button" className={styles.liveButton} disabled={!open}
              onClick={() => this.openDemo(demo, true)}>Reset</button>
            <button type="button" className={styles.liveButton} disabled={!open} onClick={this.closeDemo}>Close preview</button>
          </div>
        </div>
        <div className={styles.liveInfo}>
          <strong>{demo.name}</strong>
          <a className={styles.liveDirect} href={demo.url} target="_blank" rel="noopener noreferrer">Open full storefront <span aria-hidden="true">↗</span></a>
        </div>
        <div className={styles.liveStage}>
          <div className={`${styles.liveViewport} ${mode === "mobile" ? styles.liveMobile : ""}`}>
            {open ? (
              <iframe ref={this.setFrame} key={generation} src={demo.url} title={`${demo.name} interactive storefront demonstration`}
                className={styles.liveFrame} sandbox="allow-scripts allow-same-origin allow-forms"
                allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'"
                referrerPolicy="strict-origin-when-cross-origin" loading="lazy"
                onLoad={() => this.navigationFinished(generation)} />
            ) : (
              <div className={styles.livePlaceholder}>
                <p>Try the actual storefront, not a screenshot.</p>
                <button ref={this.setLaunch} type="button" className={styles.liveButton} onClick={() => this.openDemo(demo, false, true)}>Launch live preview</button>
              </div>
            )}
          </div>
        </div>
        <div className={styles.liveFooter}>
          <p role="status">{status}</p>
          <p>Demonstration only. No real purchase or payment. Reset reloads the preview; it may retain the demo cart.</p>
        </div>
      </section>
    );
  }
}
