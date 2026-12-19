"use client";
import { usePathname } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";

export function SiteChrome({ dropsAvailable, children, studio }: {
  dropsAvailable: boolean;
  children: React.ReactNode;
  studio: boolean;
}) {
  const path = usePathname();
  if (studio && path === "/") return children;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader dropsAvailable={dropsAvailable} />
      {children}
      <SiteFooter dropsAvailable={dropsAvailable} />
    </>
  );
}
