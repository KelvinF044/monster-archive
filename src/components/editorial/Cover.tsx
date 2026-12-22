"use client";

import BrandMark from "@/components/BrandMark";
import Image from "next/image";
import { useState } from "react";
import { photoUrl } from "@/lib/app/site-photos";
import { coverUrl } from "@/lib/editorial/model";

export default function Cover({ url, alt, contain = false }: { url: string | null; alt: string; contain?: boolean }) {
  const safe = coverUrl(url);
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-purple-950 via-[#211634] to-[#0c0c11] ${contain ? "aspect-video" : "aspect-[16/9]"}`}>
      {safe && failed !== safe ? (
        <Image src={safe} alt={alt} fill unoptimized={photoUrl(safe, 640) === safe} sizes="(max-width: 768px) 100vw, 800px" referrerPolicy="no-referrer" className={contain ? "object-contain" : "object-cover"} onError={() => setFailed(safe)} />
      ) : <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-2xl text-white/40"><BrandMark /></div>}
    </div>
  );
}
