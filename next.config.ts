import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: { NULLWORX_SITE: process.env.NULLWORX_SITE === "operations" ? "operations" : "commerce" },
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  reactStrictMode: true,
  trailingSlash: false,
  async rewrites() {
    // Public source hardcodes no media origin. Provision the cleared LOOP30
    // stream separately and point NULLWORX_MEDIA_ORIGIN at the local listener.
    const mediaOrigin = process.env.NULLWORX_MEDIA_ORIGIN?.replace(/\/$/, "");
    if (process.env.NULLWORX_SITE !== "operations" || !mediaOrigin) return [];
    const source = "/media/ascii/loop30-v2-807bb27e.mp4";
    return [{ source, destination: `${mediaOrigin}${source}` }];
  },
  async headers() {
    return [
      {source: "/media/production/:version/:path*", headers: [{key:"Cache-Control",value:"public, max-age=31536000, immutable"}]},
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      { source: "/effects/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
      { source: "/effects", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] },
      {
        source: "/lab/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/kits/signature-hero",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/drops/confirmed",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/drops/unsubscribed",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/downloads/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
