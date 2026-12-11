export const avatarUploadLimit = 5 * 1024 * 1024;
export const avatarObjectPath = /^avatars\/catalog\/[a-f0-9]{32}\.(?:jpg|png|webp)$/;

export function avatarFileExtension(bytes: Uint8Array) {
  if (bytes.length < 16 || bytes.length > avatarUploadLimit) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) return "png";
  const header = String.fromCharCode(...bytes.subarray(0, 12));
  return header.startsWith("RIFF") && header.endsWith("WEBP") ? "webp" : null;
}

export const avatarMime = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
