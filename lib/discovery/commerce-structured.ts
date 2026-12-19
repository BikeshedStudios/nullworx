import { absoluteUrl } from "@/lib/site";
const provider = { "@type": "Person", "@id": `${absoluteUrl("/about")}#developer`, name: "Viktor Pettersson", url: absoluteUrl("/about") };
export function commerceStructuredData() {
  return { "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", "@id": `${absoluteUrl("/")}#website`, name: "Nullworx Studio", url: absoluteUrl("/"), inLanguage: "en", publisher: { "@id": provider["@id"] } }, provider] };
}
export function serviceStructuredData() {
  return { "@context": "https://schema.org", "@type": "Service", name: "Shopify Liquid development and theme customization", serviceType: "Shopify theme development and storefront troubleshooting", provider, url: absoluteUrl("/studio/services"), description: "Custom Liquid sections, theme modifications, responsive fixes and storefront QA by quotation." };
}
