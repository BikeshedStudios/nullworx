"use client";
import Link from "next/link";
import styles from "./site-header.module.css";

const links = [["/studio#live-storefronts", "Live themes"], ["/studio/services", "Shopify services"], ["/studio", "Portfolio"], ["/studio/docs", "Docs"], ["/about", "About"]] as const;
export function SiteHeader({ dropsAvailable: _dropsAvailable }: { dropsAvailable: boolean }) {
  void _dropsAvailable;
  return <header className={styles.header} aria-label="Nullworx Studio"><div className={`container ${styles.inner}`}>
    <Link className={styles.brand} href="/" prefetch={false}><span className={styles.word}>nullworx<span>.space</span></span><span className={styles.brandMeta}>SHOPIFY STUDIO<br/>BIKESHED STUDIOS</span></Link>
    <nav className={styles.nav} aria-label="Primary navigation">{links.map(([href,label]) => <Link key={href} href={href} className={styles.navLink}>{label}</Link>)}</nav>
    <div className={styles.actions}><Link href="/studio#contact" className={`button button--small ${styles.headerCta}`}>Discuss a project ↗</Link><details className={styles.mobile}><summary>Menu <span className={styles.mobileIcon} aria-hidden="true"><i/><i/></span></summary><nav className={styles.mobilePanel} aria-label="Mobile navigation" onClick={event => { if ((event.target as HTMLElement).closest("a")) event.currentTarget.closest("details")?.removeAttribute("open"); }}>{links.map(([href,label]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/studio#contact">Contact</Link></nav></details></div>
  </div></header>;
}
