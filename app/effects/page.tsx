import Link from "next/link";
import { EFFECTS } from "@/lib/effect-registry";
import { RETIRED_EFFECTS } from "@/lib/discovery/commerce";
import { galleryMetadata } from "@/lib/discovery/metadata";
import styles from "@/app/white-home.module.css";

export const metadata = galleryMetadata();
export default function EffectsArchive() {
  return <main id="main" className={styles.page}><div className={`${styles.wrap} ${styles.hero}`}>
    <h1 className={styles.title}>Effect archive</h1><p>Nullworx now focuses on Shopify themes and storefront development. Remaining historical playgrounds are accessible here for existing users.</p>
    <ul>{EFFECTS.filter(effect => !RETIRED_EFFECTS.has(effect.slug) && effect.slug !== "digital-wake").map(effect => <li key={effect.slug}><Link href={`/effects/${effect.slug}`}>{effect.name}</Link></li>)}</ul>
    <Link href="/">Explore Shopify themes</Link>
  </div></main>;
}
