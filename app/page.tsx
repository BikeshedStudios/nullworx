import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homeMetadata } from "@/lib/discovery/metadata";
import { operationsHome } from "@/lib/discovery/commerce";
import { ClarityEvidence } from "@/components/phosphor/clarity/evidence";
import { ClarityPilot } from "@/components/phosphor/clarity/pilot";
import { ClarityProblem } from "@/components/phosphor/clarity/problem";
import { ClarityScenario } from "@/components/phosphor/clarity/scenario";
import { PhosphorHero04 } from "@/components/phosphor/phosphor-hero-04";
import { Resolution07 } from "@/components/phosphor/aquarium/resolution-07";
import { SubmergedEnvironment } from "@/components/phosphor/aquarium/submerged-environment";
import styles from "@/components/phosphor/phosphor.module.css";
import water from "@/components/phosphor/phosphor-04.module.css";
import aquarium from "@/components/phosphor/aquarium/aquarium-06.module.css";
import CommerceHome from "./studio/commerce-home";

import card from "@/assets/phosphor/brand/wordmark-card.png";

const home = homeMetadata();
const images = [{ url: card.src, width: card.width, height: card.height, alt: "Nullworx" }];
export const metadata = operationsHome ? {
  ...home,
  openGraph: { ...home.openGraph, images },
  twitter: { ...home.twitter, card: "summary_large_image" as const, images },
} : home;

export default function HomePage() {
  if (!operationsHome) return <CommerceHome />;
  const wordmark = readFileSync(join(process.cwd(), "assets/phosphor/brand/wordmark-paper.svg"));
  return (
    <main id="main" tabIndex={-1}
      className={`${styles.experience} ${water.experience04} ${aquarium.experience06}`}
      data-waterline="B">
      <a className={styles.skipLink} href="#purpose-title">Skip to the problem</a>
      <PhosphorHero04 wordmarkMaskUrl={`data:image/svg+xml;base64,${wordmark.toString("base64")}`} />
      <SubmergedEnvironment glass="refract" ending="a" liquidGlass>
        <ClarityProblem />
        <ClarityScenario />
        <ClarityEvidence />
        <ClarityPilot />
        <Resolution07 ending="a" />
      </SubmergedEnvironment>
    </main>
  );
}
