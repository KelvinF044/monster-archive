/**
 * Photos kept in our storage are resized by the site itself (`/photo/...`), so
 * they do not use Vercel's monthly image quota: once that quota runs out, every
 * size not cached yet is refused and the photo shows up broken.
 */
const BUCKET = "archive-images";
const STORAGE_URL = /^https:\/\/([a-z0-9]+)\.supabase\.co\/storage\/v1\/object\/public\/archive-images\/([\w\-./]+)$/;

/** Every width the site may ask for. Keep in step with `images` in next.config.ts. */
export const photoWidths = [48, 96, 160, 256, 384, 640, 828, 1200, 1920];

/** Address of a stored photo in the given width; any other image is used as it is. */
export function photoUrl(src: string, width: number) {
  const match = STORAGE_URL.exec(src);
  return match ? `/photo/${width}/${match[1]}/${match[2]}` : src;
}

/** Reads a `/photo` address back. Null when the width, project or path is not one of ours. */
export function readPhotoPath(width: string, [project, ...file]: string[], projects: string[]) {
  const size = Number(width);
  const path = file.join("/");
  if (!photoWidths.includes(size) || !project || !projects.includes(project)) return null;
  if (!/^[\w\-./]+$/.test(path) || file.some((part) => !part || part === "." || part === "..")) return null;
  return { width: size, source: `https://${project}.supabase.co/storage/v1/object/public/${BUCKET}/${path}` };
}
