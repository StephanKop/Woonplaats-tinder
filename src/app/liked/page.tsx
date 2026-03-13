"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import Image from "next/image";
import Link from "next/link";
import Navigation from "@/components/Navigation";

interface LikedCity {
  id: number;
  city_id: string;
  city_name: string;
  province: string;
  population: number | null;
  image_url: string | null;
  created_at: string;
}

export default function LikedPage() {
  const [cities, setCities] = useState<LikedCity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLiked() {
      const supabase = getSupabase();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("liked_cities")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch liked cities:", error);
      } else {
        setCities(data || []);
      }
      setLoading(false);
    }
    fetchLiked();
  }, []);

  const formatPopulation = (pop: number | null) => {
    if (!pop) return "Onbekend";
    return pop.toLocaleString("nl-NL");
  };

  const handleRemove = async (id: number) => {
    const supabase = getSupabase();
    if (!supabase) return;

    const { error } = await supabase.from("liked_cities").delete().eq("id", id);
    if (!error) {
      setCities((prev) => prev.filter((c) => c.id !== id));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-orange-100">
        <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-orange-100 px-4 py-4 overflow-y-auto">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-pink-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
            Mijn favorieten
          </h1>
          <div className="sm:fixed sm:top-4 sm:right-4 sm:z-50">
            <Navigation />
          </div>
        </div>

        {cities.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-purple-400 text-lg">
              Je hebt nog geen steden geliked.
            </p>
            <Link
              href="/"
              className="inline-block mt-4 px-6 py-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white rounded-full hover:from-pink-600 hover:to-purple-600 transition-all shadow-md"
            >
              Begin met swipen
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {cities.map((city) => (
              <div
                key={city.id}
                className="flex bg-white/80 backdrop-blur-sm rounded-xl shadow-sm shadow-purple-200/50 overflow-hidden hover:shadow-md transition-all border border-purple-100"
              >
                <div className="relative w-28 h-28 flex-shrink-0 bg-gradient-to-br from-purple-100 to-pink-100">
                  {city.image_url ? (
                    <Image
                      src={city.image_url}
                      alt={city.city_name}
                      fill
                      className="object-cover"
                      sizes="112px"
                      unoptimized
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-purple-300 text-xs">
                      Geen foto
                    </div>
                  )}
                </div>
                <div className="flex-1 p-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-purple-900">
                      {city.city_name}
                    </h2>
                    <p className="text-purple-400 text-sm">{city.province}</p>
                    <p className="text-purple-300 text-xs mt-1">
                      {formatPopulation(city.population)} inwoners
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(city.id)}
                    className="text-purple-200 hover:text-red-400 transition-colors p-2"
                    title="Verwijderen"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-center text-purple-300 text-sm mt-8">
          {cities.length} {cities.length === 1 ? "stad" : "steden"} geliked
        </p>
      </div>
    </div>
  );
}
