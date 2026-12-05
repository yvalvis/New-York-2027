import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "Missing URL" }, { status: 400 });

    let name = "";
    let address = "";
    let rating = "";
    let price_level = "$$";
    let neighborhood = "Midtown";
    let meal_types = ["Dinner"];

    const gMatch = url.match(/\/maps\/place\/([^/@?]+)/);
    if (gMatch) {
      const raw = decodeURIComponent(gMatch[1].replace(/\+/g, " "));
      const parts = raw.split(",").map((s: string) => s.trim());
      name = parts[0] || "";
      if (parts.length > 1) address = parts.slice(1).join(", ");
    }

    const tMatch = url.match(/Restaurant_Review-[^-]+-[^-]+-([^-]+)-/);
    if (tMatch && !name) {
      name = decodeURIComponent(tMatch[1].replace(/_/g, " "));
    }

    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://google.com)" },
        signal: AbortSignal.timeout(5000),
      });
      const html = await res.text();
      const titleMatch = html.match(/<meta property="og:title" content="([^"]+)"/i) || html.match(/<title>([^<]+)<\/title>/i);
      const descMatch = html.match(/<meta property="og:description" content="([^"]+)"/i) || html.match(/<meta name="description" content="([^"]+)"/i);

      const ogTitle = titleMatch ? titleMatch[1] : "";
      const ogDesc = descMatch ? descMatch[1] : "";
      const plainText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

      if (!name && ogTitle) {
        const titleParts = ogTitle.split(/[-|·]/).map((s: string) => s.trim()).filter(Boolean);
        name = titleParts.find((p: string) => !p.match(/,\s*[A-Z]{2}$/) && p.toLowerCase() !== "home") || titleParts[0];
      }

      if (!address) {
        const addrMatch = plainText.match(/\d{1,5}\s+[A-Za-z0-9\s.]+,\s*[A-Za-z\s]+,\s*(?:NY|NJ)\s*\d{5}/);
        if (addrMatch) address = addrMatch[0].trim();
      }

      const combined = `${ogTitle} ${ogDesc} ${address} ${plainText.slice(0, 4000)} ${url}`.toLowerCase();

      const rMatch = `${ogTitle} ${ogDesc}`.match(/([345]\.[0-9])\s*(\/5|★|stars|rating)?/i);
      if (rMatch) rating = rMatch[1];

      const pMatch = `${ogTitle} ${ogDesc}`.match(/(\${1,4})/);
      if (pMatch) price_level = pMatch[1];

      // Εντοπισμός Γειτονιάς (και για συντομογραφία NJ)
      if (/\b(nj|new jersey|hoboken|delran|weehawken|jersey city)\b/i.test(combined) || /\b07\d{3}\b|\b08\d{3}\b/.test(combined)) {
        neighborhood = "NJ / Hoboken";
      } else if (combined.includes("brooklyn") || combined.includes("williamsburg") || combined.includes("dumbo")) {
        neighborhood = "Brooklyn";
      } else if (combined.includes("soho") || combined.includes("tribeca") || combined.includes("financial") || combined.includes("lower east") || combined.includes("chinatown")) {
        neighborhood = "Downtown";
      } else if (combined.includes("upper west") || combined.includes("chelsea") || combined.includes("hell's kitchen") || combined.includes("greenwich") || combined.includes("west village")) {
        neighborhood = "West";
      } else if (combined.includes("upper east") || combined.includes("east village") || combined.includes("gramercy") || combined.includes("murray hill")) {
        neighborhood = "East";
      }

      // Εντοπισμός Είδους Γεύματος
      const detectedMeals: string[] = [];
      if (combined.includes("breakfast") || combined.includes("bakery") || combined.includes("bagel") || combined.includes("coffee") || combined.includes("cafe") || combined.includes("pastries")) detectedMeals.push("Πρωινό");
      if (combined.includes("brunch") || combined.includes("pancake") || combined.includes("eggs")) detectedMeals.push("Brunch");
      if (combined.includes("pizza") || combined.includes("burger") || combined.includes("taco") || combined.includes("deli") || combined.includes("street") || combined.includes("hot dog")) detectedMeals.push("Streetfood");
      if (combined.includes("lunch") || combined.includes("sandwich") || combined.includes("salad") || combined.includes("bistro")) detectedMeals.push("Lunch");
      if (combined.includes("dinner") || combined.includes("steak") || combined.includes("italian") || combined.includes("sushi") || combined.includes("restaurant")) detectedMeals.push("Dinner");
      if (detectedMeals.length > 0) meal_types = detectedMeals;
    } catch {
      // Fallback
    }

    return NextResponse.json({ name, address, rating, price_level, neighborhood, meal_types });
  } catch {
    return NextResponse.json({ error: "Failed to parse" }, { status: 500 });
  }
}
