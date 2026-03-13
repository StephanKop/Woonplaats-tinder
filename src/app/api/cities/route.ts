import { NextRequest, NextResponse } from "next/server";
import { City } from "@/lib/types";
import { createClient } from "@supabase/supabase-js";

const WIKIDATA_ENDPOINT = "https://query.wikidata.org/sparql";

// Cache all city IDs in memory so we only query Wikidata once
type CityData = { id: string; name: string; province: string; population: number | null; imageUrl: string | null };
let cachedCities: CityData[] | null = null;
let shuffledOrder: number[] | null = null;

const ALL_CITIES_QUERY = `
SELECT DISTINCT ?place ?placeLabel ?population ?provinceLabel ?image WHERE {
  ?place wdt:P31/wdt:P279* wd:Q2039348 .
  ?place wdt:P17 wd:Q55 .
  OPTIONAL { ?place wdt:P1082 ?population . }
  OPTIONAL {
    ?place wdt:P131 ?province .
    ?province wdt:P31 wd:Q134390 .
  }
  OPTIONAL { ?place wdt:P18 ?image . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "nl,en" . }
}
ORDER BY DESC(?population)
`;

async function fetchAllCities() {
  if (cachedCities) return cachedCities;

  const url = `${WIKIDATA_ENDPOINT}?query=${encodeURIComponent(ALL_CITIES_QUERY)}&format=json`;
  const res = await fetch(url, {
    headers: {
      Accept: "application/sparql-results+json",
      "User-Agent": "WoonplaatsTinder/1.0",
    },
  });

  if (!res.ok) throw new Error(`Wikidata error: ${res.status}`);

  const data = await res.json();
  const bindings = data.results?.bindings || [];

  const seen = new Set<string>();
  const cities: CityData[] = [];

  for (const b of bindings) {
    const name = b.placeLabel?.value;
    if (!name || seen.has(name)) continue;
    seen.add(name);

    cities.push({
      id: b.place?.value?.split("/").pop() || name,
      name,
      province: b.provinceLabel?.value || "Onbekend",
      population: b.population?.value ? parseInt(b.population.value) : null,
      imageUrl: b.image?.value || null,
    });
  }

  cachedCities = cities;
  return cities;
}

function getShuffledOrder(length: number) {
  if (shuffledOrder && shuffledOrder.length === length) return shuffledOrder;
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  shuffledOrder = indices;
  return indices;
}

async function getLikedCityIds(): Promise<Set<string>> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url === "your-supabase-url") return new Set();

  const supabase = createClient(url, key);
  const { data } = await supabase.from("liked_cities").select("city_id");
  return new Set((data || []).map((r: { city_id: string }) => r.city_id));
}

async function fetchWikipediaExtract(title: string): Promise<string | null> {
  try {
    const url = `https://nl.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=extracts&exintro=true&explaintext=true&exsentences=3&format=json&origin=*`;
    const res = await fetch(url);
    const data = await res.json();
    const pages = data.query?.pages;
    if (!pages) return null;
    const page = Object.values(pages)[0] as { extract?: string };
    return page.extract || null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const offset = parseInt(searchParams.get("offset") || "0");
  const limit = parseInt(searchParams.get("limit") || "5");

  try {
    const [allCities, likedIds] = await Promise.all([
      fetchAllCities(),
      getLikedCityIds(),
    ]);

    const order = getShuffledOrder(allCities.length);

    // Filter out liked cities, maintain shuffled order
    const available = order
      .map((i) => allCities[i])
      .filter((c) => !likedIds.has(c.id));

    const batch = available.slice(offset, offset + limit);

    // Fetch Wikipedia descriptions for this batch
    const descriptions = await Promise.all(
      batch.map((c) => fetchWikipediaExtract(c.name))
    );

    const cities: City[] = batch.map((c, i) => ({
      ...c,
      description: descriptions[i],
      latitude: null,
      longitude: null,
    }));

    return NextResponse.json({
      cities,
      hasMore: offset + limit < available.length,
      total: available.length,
    });
  } catch (error) {
    console.error("Error fetching cities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
