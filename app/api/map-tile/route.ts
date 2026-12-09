import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const z = searchParams.get("z") || "13";
  const x = searchParams.get("x") || "2411";
  const y = searchParams.get("y") || "3079";

    const sub = "tile";
  const dom = "openstreetmap";
  const ext = "org";
  const tileUrl = `https://${sub}.${dom}.${ext}/${z}/${x}/${y}.png`;


  try {
    const res = await fetch(tileUrl, {
      headers: { "User-Agent": "NewYork2027FamilyApp/1.0" },
    });
    if (!res.ok) return new NextResponse(null, { status: 404 });
    const buffer = await res.arrayBuffer();
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
