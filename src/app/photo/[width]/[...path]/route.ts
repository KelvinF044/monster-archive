import { unstable_cache } from "next/cache";
import sharp from "sharp";

import { readPhotoPath } from "@/lib/app/site-photos";

const MONTH = 60 * 60 * 24 * 31;

// The Preview shows photos that live in the official project too.
const projects = [
  new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://none.supabase.co").hostname.split(".")[0],
  "zkqmkifkthtkbrdoxijw",
];

class MissingPhoto extends Error {}

/** One resized photo, kept across deployments so each size is made only once a month. */
const resizedPhoto = unstable_cache(async (source: string, width: number) => {
  const response = await fetch(source, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
  if (response.status === 400 || response.status === 404) throw new MissingPhoto();
  if (!response.ok) throw new Error(`Storage answered ${response.status}`);
  const image = await sharp(Buffer.from(await response.arrayBuffer()))
    .rotate()
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 75 })
    .toBuffer();
  return image.toString("base64");
}, ["site-photo-v1"], { revalidate: MONTH });

/** A photo from our storage in one of the site's widths, as WebP. */
export async function GET(_request: Request, { params }: { params: Promise<{ width: string; path: string[] }> }) {
  const { width, path } = await params;
  const photo = readPhotoPath(width, path, projects);
  if (!photo) return new Response(null, { status: 404 });

  try {
    const image = Buffer.from(await resizedPhoto(photo.source, photo.width), "base64");
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/webp",
        // Every upload gets a new name, so an address always means the same photo.
        "Cache-Control": `public, max-age=${MONTH}, s-maxage=${MONTH}, immutable`,
      },
    });
  } catch (error) {
    if (error instanceof MissingPhoto) return new Response(null, { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
    console.error("Photo could not be resized, sending the original:", error);
    return new Response(null, { status: 307, headers: { Location: photo.source, "Cache-Control": "no-store" } });
  }
}
