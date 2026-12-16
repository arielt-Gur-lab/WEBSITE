import { NextResponse } from "next/server";
import { readdir } from "fs/promises";
import path from "path";

const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico"];

const CACHE_SECONDS = 60

export async function GET() {
  try {
    const publicDir = path.join(process.cwd(), "public");
    const entries = await readdir(publicDir, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile() && IMAGE_EXT.includes(path.extname(e.name).toLowerCase()))
      .map((e) => "/" + e.name)
      .sort();
    return NextResponse.json(files, {
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS * 2}`,
      },
    });
  } catch (err) {
    console.error("public-files API:", err);
    return NextResponse.json([], {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=10, stale-while-revalidate=20`,
      },
    });
  }
}
