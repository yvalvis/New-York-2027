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

    // 1. Ανάλυση απευθείας από Google Maps URL
    const gMatch = url.match(/\/maps\/place\/([^/@?]+)/);
    if (gMatch) {
      const raw = decodeURIComponent(gMatch[1].replace(/\+/g, " "));
      const parts = raw.split(",").map((s: string) => s.trim());
      name = parts[0] || "";
      if (parts.length > 1) address = parts.slice(1).join(", ");
    }

    // 2. Ανάλυση απευθείας από TripAdvisor URL
    const tMatch = url.match(/Restaurant_Review-[^-]+-[^-]+-([^-]+)-/);
    if (tMatch && !name) {
      name = decodeURIComponent(tMatch[1].replace(/_/g, " "));
    }

    // 3. Ανάκτηση metadata (τίτλος, περιγραφή, rating, διεύθυνση) από τη σελίδα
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
      const combined = `${ogTitle} ${ogDesc} ${address} ${url}`.toLowerCase();

      if (!name && ogTitle) {
        name = ogTitle.split(" - ")[0].split("|")[0].split("·")[0].trim();
      }
      if (!address && ogTitle.includes("·")) {
        const afterDot = ogTitle.split("·").slice(1).join(" ").trim();
        if (afterDot.length > 5 && afterDot.length < 120) address = afterDot;
      }

      // Εντοπισμός Rating (π.χ. 4.7)
      const rMatch = `${ogTitle} ${ogDesc}`.match(/([345]\.[0-9])\s*(\/5|★|stars|rating)?/i);
      if (rMatch) rating = rMatch[1];

      // Εντοπισμός Τιμής ($ - $$$$)
      const pMatch = `${ogTitle} ${ogDesc}`.match(/(\${1,4})/);
      if (pMatch) price_level = pMatch[1];

      // Εντοπισμός Γειτονιάς
      if (combined.includes("hoboken") || combined.includes("jersey") || combined.includes("07030")) neighborhood = "NJ / Hoboken";
      else if (combined.includes("brooklyn") || combined.includes("williamsburg") || combined.includes("dumbo")) neighborhood = "Brooklyn";
      else if (combined.includes("soho") || combined.includes("tribeca") || combined.includes("financial") || combined.includes("lower east") || combined.includes("chinatown")) neighborhood = "Downtown";
      else if (combined.includes("upper west") || combined.includes("chelsea") || combined.includes("hell's kitchen") || combined.includes("greenwich") || combined.includes("west village")) neighborhood = "West";
      else if (combined.includes("upper east") || combined.includes("east village") || combined.includes("gramercy") || combined.includes("murray hill")) neighborhood = "East";

      // Εντοπισμός Είδους Γεύματος
      const detectedMeals: string[] = [];
      if (combined.includes("breakfast") || combined.includes("bakery") || combined.includes("bagel") || combined.includes("coffee") || combined.includes("cafe")) detectedMeals.push("Πρωινό");
      if (combined.includes("brunch") || combined.includes("pancake") || combined.includes("eggs")) detectedMeals.push("Brunch");
      if (combined.includes("pizza") || combined.includes("burger") || combined.includes("taco") || combined.includes("deli") || combined.includes("street") || combined.includes("hot dog")) detectedMeals.push("Streetfood");
      if (combined.includes("lunch") || combined.includes("sandwich") || combined.includes("salad") || combined.includes("bistro")) detectedMeals.push("Lunch");
      if (combined.includes("dinner") || combined.includes("steak") || combined.includes("italian") || combined.includes("sushi") || combined.includes("restaurant")) detectedMeals.push("Dinner");
      if (detectedMeals.length > 0) meal_types = detectedMeals;
    } catch {
      // Αν το site μπλοκάρει το fetch, κρατάμε όσα βρήκαμε από το URL
    }

    return NextResponse.json({ name, address, rating, price_level, neighborhood, meal_types });
  } catch {
    return NextResponse.json({ error: "Failed to parse" }, { status: 500 });
  }
}
