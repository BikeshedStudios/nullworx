import { operationsHome } from "@/lib/discovery/commerce";
import { createHash } from "node:crypto";
import { createReadStream, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { Readable } from "node:stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MEDIA_FILES: Record<string, { file: string; type: string; sha256: string }> = {
  "film-568bec1e": { sha256: "568bec1e97673964670ab1ed56c1cd463e37780a8f137e719b62416729454bf3", file: "aquarium-20615960-720p-loop.mp4", type: "video/mp4" },
  "poster-34fd7850": { sha256: "34fd7850074b8bda3d4d4d40b4cf2eae616bb19d8d55c905bb35a2e1b43b669a", file: "aquarium-20615960-720p-poster.webp", type: "image/webp" },
};

const verified = new Map<string, string>();

function mediaRoot() {
  if (!operationsHome) return null;
  // Public source carries no media and no private absolute default. Provision
  // the cleared files separately and point NULLWORX_AQUARIUM_ROOT at them.
  const configured = process.env.NULLWORX_AQUARIUM_ROOT;
  if (!configured) return null;
  return resolve(configured);
}

function resolveMedia(id: string) {
  if (!Object.hasOwn(MEDIA_FILES, id)) return null;
  const media = MEDIA_FILES[id];
  const root = mediaRoot();
  if (!media || !root) return null;
  const path = join(root, media.file);
  try {
    const stat = statSync(path);
    if (!stat.isFile()) return null;
    const identity = [stat.ino, stat.ctimeMs, stat.size].join("-");
    if (verified.get(path) !== identity) {
      if (createHash("sha256").update(readFileSync(path)).digest("hex") !== media.sha256) return null;
      verified.set(path, identity);
    }
    return { path, size: stat.size, type: media.type };
  } catch {
    return null;
  }
}

function headers(size: number, start: number, end: number, partial: boolean, type: string) {
  const out = new Headers({
    "Content-Type": type,
    "Content-Length": String(end - start + 1),
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Cross-Origin-Resource-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
  });
  if (partial) out.set("Content-Range", `bytes ${start}-${end}/${size}`);
  return out;
}

function parseRange(header: string, size: number): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const [, rawStart, rawEnd] = match;
  if (rawStart === "" && rawEnd === "") return null;
  let start: number;
  let end: number;
  if (rawStart === "") {
    const suffix = Number(rawEnd);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd === "" ? size - 1 : Math.min(Number(rawEnd), size - 1);
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= size) {
    return null;
  }
  return { start, end };
}

type Context = { params: Promise<{ id: string }> };

export async function HEAD(_request: Request, context: Context) {
  const { id } = await context.params;
  const media = resolveMedia(id);
  if (!media) return new Response(null, { status: 404 });
  return new Response(null, {
    status: 200,
    headers: headers(media.size, 0, media.size - 1, false, media.type),
  });
}

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;
  const media = resolveMedia(id);
  if (!media) return new Response("Not found", { status: 404 });
  const range = request.headers.get("range");
  if (!range) {
    const stream = Readable.toWeb(createReadStream(media.path)) as unknown as ReadableStream;
    return new Response(stream, {
      status: 200,
      headers: headers(media.size, 0, media.size - 1, false, media.type),
    });
  }
  const parsed = parseRange(range, media.size);
  if (!parsed) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${media.size}`, "Accept-Ranges": "bytes" },
    });
  }
  const stream = Readable.toWeb(
    createReadStream(media.path, { start: parsed.start, end: parsed.end }),
  ) as unknown as ReadableStream;
  return new Response(stream, {
    status: 206,
    headers: headers(media.size, parsed.start, parsed.end, true, media.type),
  });
}
