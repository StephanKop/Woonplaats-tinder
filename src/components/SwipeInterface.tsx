"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import TinderCard from "react-tinder-card";
import { City } from "@/lib/types";
import { getSupabase } from "@/lib/supabase";
import CityCard from "./CityCard";
import Navigation from "./Navigation";
import Image from "next/image";

interface API {
  swipe(dir?: "left" | "right" | "up" | "down"): Promise<void>;
  restoreCard(): Promise<void>;
}

const BATCH_SIZE = 5;
const PREFETCH_THRESHOLD = 2;

export default function SwipeInterface() {
  const [cities, setCities] = useState<City[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [likedCity, setLikedCity] = useState<string | null>(null);

  const currentIndexRef = useRef(currentIndex);
  const childRefs = useRef<React.RefObject<API>[]>([]);
  const offsetRef = useRef(0);

  const fetchBatch = useCallback(async () => {
    if (fetching || !hasMore) return;
    setFetching(true);
    try {
      const res = await fetch(
        `/api/cities?offset=${offsetRef.current}&limit=${BATCH_SIZE}`
      );
      const data = await res.json();
      if (!data.cities || !Array.isArray(data.cities)) {
        console.error("API returned unexpected data:", data);
        return;
      }

      const newCities: City[] = data.cities;
      setHasMore(data.hasMore);
      offsetRef.current += BATCH_SIZE;

      setCities((prev) => {
        const updated = [...prev, ...newCities];
        childRefs.current = updated.map(
          (_, i) =>
            childRefs.current[i] ||
            ({ current: null } as unknown as React.RefObject<API>)
        );
        if (prev.length === 0) {
          const newIndex = updated.length - 1;
          setCurrentIndex(newIndex);
          currentIndexRef.current = newIndex;
        }
        return updated;
      });
    } catch (error) {
      console.error("Failed to fetch cities:", error);
    } finally {
      setFetching(false);
      setLoading(false);
    }
  }, [fetching, hasMore]);

  useEffect(() => {
    fetchBatch();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (currentIndex >= 0 && currentIndex < PREFETCH_THRESHOLD && hasMore) {
      fetchBatch();
    }
  }, [currentIndex, hasMore, fetchBatch]);

  const updateCurrentIndex = (val: number) => {
    setCurrentIndex(val);
    currentIndexRef.current = val;
  };

  const canSwipe = currentIndex >= 0;

  const swiped = useCallback(
    async (direction: string, city: City, index: number) => {
      updateCurrentIndex(index - 1);

      if (direction === "right") {
        setLikedCity(city.name);
        setTimeout(() => setLikedCity(null), 1500);

        const supabase = getSupabase();
        if (supabase) {
          const { error } = await supabase.from("liked_cities").insert({
            city_id: city.id,
            city_name: city.name,
            province: city.province,
            population: city.population,
            image_url: city.imageUrl,
            description: city.description,
          });
          if (error) {
            console.error("Failed to save liked city:", error);
          }
        }
      }
    },
    []
  );

  const outOfFrame = (_name: string, idx: number) => {
    if (currentIndexRef.current >= idx) {
      childRefs.current[idx]?.current?.restoreCard();
    }
  };

  const swipe = async (dir: "left" | "right") => {
    if (canSwipe && currentIndex < cities.length) {
      await childRefs.current[currentIndex]?.current?.swipe(dir);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-orange-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-purple-600 font-medium">Steden laden...</p>
        </div>
      </div>
    );
  }

  if (cities.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-orange-100">
        <p className="text-purple-600">Geen steden gevonden.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-orange-100 px-4 pt-4 pb-4 sm:justify-center sm:pt-0">
      {/* Mobile top bar */}
      <div className="flex items-center justify-between w-full max-w-[380px] mb-3 sm:hidden">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-pink-400 shadow-md shadow-pink-200 ring-2 ring-pink-200/50 flex-shrink-0">
          <Image
            src="/steef-en-juud.jpg"
            alt="Steef en Juud"
            width={40}
            height={40}
            className="object-cover w-full h-full"
          />
        </div>
        <h1 className="text-sm font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 bg-clip-text text-transparent text-center px-2 leading-tight">
          Steef en Juuds<br /> Woonplaats Tinder
        </h1>
        <Navigation />
      </div>

      {/* Desktop header */}
      <div className="hidden sm:flex flex-col items-center">
        <div className="w-20 h-20 rounded-full overflow-hidden border-3 border-pink-400 shadow-lg shadow-pink-200 mb-3 ring-4 ring-pink-200/50">
          <Image
            src="/steef-en-juud.jpg"
            alt="Steef en Juud"
            width={80}
            height={80}
            className="object-cover w-full h-full"
          />
        </div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 bg-clip-text text-transparent mb-1 text-center">
          Steef en Juuds Woonplaats Tinder
        </h1>
        <p className="text-purple-400 mb-4 text-sm">
          Swipe rechts om te liken, links om door te gaan
        </p>
      </div>

      {/* Desktop nav */}
      <div className="hidden sm:block fixed top-4 right-4 z-50">
        <Navigation />
      </div>

      {/* Card container */}
      <div className="relative w-[340px] h-[500px] sm:w-[380px] sm:h-[560px]">
        {cities.map((city, index) => (
          <TinderCard
            ref={childRefs.current[index] as React.Ref<API>}
            key={city.id}
            onSwipe={(dir) => swiped(dir, city, index)}
            onCardLeftScreen={() => outOfFrame(city.name, index)}
            preventSwipe={["up", "down"]}
            className="absolute w-full h-full"
          >
            <CityCard city={city} />
          </TinderCard>
        ))}

        {!canSwipe && !hasMore && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-xl font-semibold text-purple-700">
                Dat was het!
              </p>
              <p className="text-purple-400 mt-2">
                Je hebt alle steden gezien.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full hover:from-pink-600 hover:to-purple-600 transition-all shadow-md"
              >
                Opnieuw beginnen
              </button>
            </div>
          </div>
        )}

        {fetching && canSwipe && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div className="w-5 h-5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Like indicator */}
      {likedCity && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-3 rounded-full shadow-lg shadow-pink-300 animate-bounce z-50">
          {likedCity} opgeslagen!
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-6 mt-8">
        <button
          onClick={() => swipe("left")}
          disabled={!canSwipe}
          className="w-16 h-16 rounded-full bg-white shadow-lg shadow-red-100 flex items-center justify-center text-2xl hover:bg-red-50 hover:shadow-xl hover:scale-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed border-2 border-red-200 text-red-400"
        >
          ✕
        </button>
        <button
          onClick={() => swipe("right")}
          disabled={!canSwipe}
          className="w-16 h-16 rounded-full bg-white shadow-lg shadow-green-100 flex items-center justify-center text-2xl hover:bg-green-50 hover:shadow-xl hover:scale-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed border-2 border-green-200 text-green-500"
        >
          ♥
        </button>
      </div>
    </div>
  );
}
