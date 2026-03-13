"use client";

import { City } from "@/lib/types";
import Image from "next/image";

interface CityCardProps {
  city: City;
}

function descriptionToBullets(description: string): string[] {
  return description
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

export default function CityCard({ city }: CityCardProps) {
  const formatPopulation = (pop: number | null) => {
    if (!pop) return "Onbekend";
    return pop.toLocaleString("nl-NL");
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.name + ", Nederland")}`;
  const bullets = city.description ? descriptionToBullets(city.description) : [];

  return (
    <div className="absolute w-full h-full rounded-2xl overflow-hidden bg-white shadow-2xl shadow-purple-200/50 select-none border border-purple-100">
      {/* Image */}
      <div className="relative w-full h-1/2 bg-gradient-to-br from-purple-100 to-pink-100">
        {city.imageUrl ? (
          <Image
            src={city.imageUrl}
            alt={city.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 400px"
            unoptimized
          />
        ) : (
          <div className="flex items-center justify-center h-full text-purple-300 text-lg">
            Geen afbeelding beschikbaar
          </div>
        )}
        {/* Gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
        {/* City name on image */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white drop-shadow-md">{city.name}</h2>
            <p className="text-white/80 text-sm">{city.province}</p>
          </div>
          <button
            onPointerUp={(e) => {
              e.stopPropagation();
              e.preventDefault();
              window.open(mapUrl, "_blank", "noopener,noreferrer");
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              e.preventDefault();
              window.open(mapUrl, "_blank", "noopener,noreferrer");
            }}
            className="relative z-10 flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-sm font-medium px-4 py-2.5 rounded-full border border-white/30 active:bg-white/40 hover:bg-white/30 transition-colors touch-manipulation cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <span className="pointer-events-none">Kaart</span>
          </button>
        </div>
      </div>

      {/* Info - scrollable */}
      <div
        className="p-4 h-1/2 overflow-y-auto overscroll-contain"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        <div className="flex gap-2 mb-3 flex-wrap">
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium border border-purple-200">
            {formatPopulation(city.population)} inwoners
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium border border-orange-200">
            {city.province}
          </div>
        </div>

        {bullets.length > 0 && (
          <ul className="text-gray-600 text-sm leading-relaxed space-y-1.5 mb-3">
            {bullets.map((bullet, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-purple-400 mt-0.5 flex-shrink-0">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}

      </div>
    </div>
  );
}
