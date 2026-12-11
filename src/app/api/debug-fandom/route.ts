// TEMPORARY diagnostic (remove before merge): checks whether the server can reach the Fandom API.
import { connection } from "next/server";
import { readPublicBytes } from "@/lib/admin/editorial/read-feed";


export async function GET() {
  await connection();
  if (process.env.VERCEL_ENV === "production") return new Response("Not found", { status: 404 });
  const urls = [
    "https://kpop.fandom.com/api.php?action=parse&page=Asa%2FGallery&prop=sections&format=json&formatversion=2",
    "https://static.wikia.nocookie.net/kpop/images/f/fe/BABYMONSTER_Asa_Drip_visual_teaser.png/revision/latest/scale-to-width-down/640?cb=20241022163928",
  ];
  const results = [];
  for (const url of urls) {
    try {
      const bytes = await readPublicBytes(url, "*/*", 5 * 1024 * 1024);
      results.push({ url, ok: true, size: bytes.length, start: bytes.subarray(0, 80).toString("utf8") });
    } catch (error) {
      results.push({ url, ok: false, error: String(error) });
    }
    try {
      const response = await fetch(url, { headers: { "User-Agent": "MonsterArchive/1.0 editorial reader" }, cache: "no-store" });
      const text = await response.text();
      results.push({ url, via: "fetch", status: response.status, server: response.headers.get("server"), start: text.slice(0, 160) });
    } catch (error) {
      results.push({ url, via: "fetch", error: String(error) });
    }
  }
  return Response.json(results);
}
