export type AvatarCatalogLabel = { id: string; name: string; slug: string };

export const avatarBatchSize = 6;
export const avatarFileNameExtension = /\.(?:jpe?g|png|webp)$/i;

function filenameKey(value: string) {
  return value.normalize("NFKD").replace(/\p{Diacritic}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function matchAvatarFilename(filename: string, members: AvatarCatalogLabel[], eras: AvatarCatalogLabel[]) {
  if (!avatarFileNameExtension.test(filename)) return null;
  const key = filenameKey(filename.replace(avatarFileNameExtension, ""));
  const matches = members.flatMap((member) => {
    const prefix = filenameKey(member.slug) + "-";
    if (!key.startsWith(prefix)) return [];
    const eraKey = key.slice(prefix.length);
    const eraBySlug = eras.find((entry) => filenameKey(entry.slug) === eraKey);
    const erasByName = eraBySlug ? [] : eras.filter((entry) => filenameKey(entry.name) === eraKey);
    const era = eraBySlug ?? (erasByName.length === 1 ? erasByName[0] : null);
    return era ? [{ member, era }] : [];
  });
  return matches.length === 1 ? matches[0] : null;
}

export type UploadedAvatar = {
  member: string;
  era: string;
  path: string;
  reference: string | null;
};
