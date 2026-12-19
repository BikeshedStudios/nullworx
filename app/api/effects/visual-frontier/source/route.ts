// Retired public endpoint. Historical source stays in Git.
export function GET() {
  return new Response(null, { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow" } });
}
