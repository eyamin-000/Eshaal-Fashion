import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import path from "node:path";
import sharp from "sharp";
import { products } from "@/lib/data";
import { maxPhotoBytes } from "@/lib/studio";

export const runtime = "nodejs";
export const maxDuration = 60;

const windows = new Map<string, { count: number; until: number }>();
const maxBody = maxPhotoBytes + 16 * 1024;

function reply(body: object, status = 200, headers: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store", ...headers } });
}

// Trust only the deployment's managed proxy. Other hosts share a local bucket.
function rateLimit(req: Request) {
  const id = (process.env.VERCEL && req.headers.get("x-vercel-forwarded-for")) || "local";
  const now = Date.now();
  if (windows.size > 1000) {
    for (const [ip, value] of windows) if (value.until <= now) windows.delete(ip);
  }
  const key = windows.size >= 5000 && !windows.has(id) ? "overflow" : id;
  let bucket = windows.get(key);
  if (!bucket || bucket.until <= now) {
    bucket = { count: 0, until: now + 60_000 };
    windows.set(key, bucket);
  }
  return ++bucket.count > 6 ? Math.ceil((bucket.until - now) / 1000) : 0;
}

async function parse(req: Request, type: string) {
  const reader = req.body?.getReader();
  if (!reader) throw Error();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBody) {
      await reader.cancel();
      throw new RangeError();
    }
    chunks.push(value);
  }
  return new Response(Buffer.concat(chunks), { headers: { "Content-Type": type } }).formData();
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if ((origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.get("host"))) ||
      req.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ error: "Please use the studio on this site." }, 403);
  }
  const retry = rateLimit(req);
  if (retry) return reply({ error: `Please try again in ${retry} seconds.` }, 429, { "Retry-After": String(retry) });

  const type = req.headers.get("content-type") || "";
  if (!type.startsWith("multipart/form-data")) return reply({ error: "Upload a photo using the studio." }, 415);
  const tooLarge = () => reply({ error: "Compressed photo must be at most 2 MB." }, 413);
  if (Number(req.headers.get("content-length")) > maxBody) return tooLarge();
  let form;
  try {
    form = await parse(req, type);
  } catch (error) {
    return error instanceof RangeError ? tooLarge() : reply({ error: "Invalid upload." }, 400);
  }

  const live = process.env.TRYON_MODE === "live";
  if (form.get("consent") !== "yes" || form.get("mode") !== (live ? "live" : "mock")) {
    return reply({ error: "Refresh the studio and confirm consent for this mode." }, 400);
  }
  const garment = products.find(p => p.image === form.get("garment"));
  const file = form.get("photo");
  if (!garment || !(file instanceof File) || !file.size) return reply({ error: "Choose a photo and garment." }, 400);
  if (file.size > maxPhotoBytes) return tooLarge();

  let photo: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 12_000_000, failOn: "error" });
    const meta = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) throw Error();
    photo = await image.rotate().resize(1280, 1280, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  } catch {
    return reply({ error: "Use a valid JPEG, PNG or WebP photo." }, 415);
  }

  if (!live) {
    await delay(3000, null, { signal: req.signal }).catch(() => {});
    return reply({ mode: "mock", images: [1, 2, 3].map(i => `/samples/${garment.image}-${i}.webp`) });
  }

  const key = process.env.FAL_KEY?.trim();
  if (!key) return reply({ error: "Live fitting is not configured. Use the avatar for now." }, 503);
  try {
    const reference = await readFile(path.join(process.cwd(), "public", "images", garment.image + ".webp"));
    const response = await fetch("https://fal.run/fal-ai/fashn/tryon/v1.6", {
      method: "POST", cache: "no-store", redirect: "error",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(50_000)]),
      headers: { Authorization: "Key " + key, "Content-Type": "application/json", "X-Fal-Store-IO": "0" },
      body: JSON.stringify({
        model_image: "data:image/jpeg;base64," + photo.toString("base64"),
        garment_image: "data:image/webp;base64," + reference.toString("base64"),
        category: "auto", garment_photo_type: "model", mode: "balanced", moderation_level: "conservative",
        sync_mode: true, output_format: "jpeg", num_samples: 1,
      }),
    });
    if (!response.ok) throw Error();
    const result = await response.json();
    const image = result.images?.[0]?.url;
    if (typeof image !== "string" || !/^data:image\/(jpeg|png);base64,/.test(image)) throw Error();
    return reply({ mode: "live", images: [image] });
  } catch {
    return reply({ error: "The fitting service could not finish this look. Try another photo or use the avatar." }, 502);
  }
}
