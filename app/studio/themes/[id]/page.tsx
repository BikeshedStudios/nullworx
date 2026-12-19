import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { THEMES } from "@/lib/studio/themes";
import { STOREFRONT_DEMOS } from "../../storefront-demos";
import LiveStorefrontViewer from "../../live-storefront-viewer";
import { createPageMetadata, notFoundMetadata } from "@/lib/discovery/metadata";
import styles from "../../studio.module.css";
const titles = { signal: "Shopify theme for audio equipment", press: "Editorial Shopify fashion theme", staple: "Shopify theme for food and lifestyle" } as const;
export const dynamicParams = false;
export function generateStaticParams() { return THEMES.map(theme => ({ id: theme.id })); }
export async function generateMetadata({ params }: { params: Promise<{id: string}> }) { const {id} = await params; const entry = THEMES.find(t => t.id === id); if (!entry) return notFoundMetadata(); return createPageMetadata({ title: `${entry.name} | ${titles[entry.id]} | Nullworx`, description: entry.summary, path: `/studio/themes/${entry.id}` }); }
export default async function ThemePage({ params }: { params: Promise<{id: string}> }) {
  const {id} = await params; const theme = THEMES.find(t => t.id === id); if (!theme) notFound();
  const demo = STOREFRONT_DEMOS.find(t => t.id === theme.id)!;
  return <main id="main" aria-label="Shopify theme details" className={styles.page}><div className={styles.wrap}><header className={styles.commerceHero}><p className={styles.sectionKicker}>COLLECTION 01 / {theme.category}</p><h1 className={styles.commerceTitle}>{theme.name}: {titles[theme.id]}</h1><p className={styles.heroLede}>{theme.summary}</p><p>Independent demonstration project. Simulated checkout. Planned price ${theme.priceUsd}; sales are not yet open pending native qualification.</p><a className="button" href={theme.purchaseUrl}>Register interest</a></header><LiveStorefrontViewer themes={[demo]} /><section className={styles.section}><h2 className={styles.sectionTitle}>Storefront features</h2><ul>{theme.features.map(feature => <li key={feature}>{feature}</li>)}</ul><Image src={theme.productImage} alt={`Public placeholder for the ${theme.name} product page; the private demo capture is not included.`} sizes="(max-width: 860px) 100vw, 70vw" style={{width:"100%",height:"auto"}} /><p>Public placeholder for the private product-page capture; demo photography is not included.</p></section><section className={styles.section}><h2 className={styles.sectionTitle}>Installation requirements</h2><ul>{theme.requirements.map(requirement => <li key={requirement}>{requirement}</li>)}</ul><p>Demo photography is not included in the theme ZIP. One production store per planned licence.</p><p><a href="/studio/docs">Documentation</a> · <a href="/studio/support">Support and licence</a> · <a href="/studio/services">Custom Shopify development</a> · <Link href="/studio#live-storefronts">Compare all themes</Link></p></section></div></main>;
}
