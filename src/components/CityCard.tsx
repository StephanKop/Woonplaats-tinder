"use client";

import { City } from "@/lib/types";
import Image from "next/image";

interface CityCardProps {
  city: City;
}

export default function CityCard({ city }: CityCardProps) {
  const formatPopulation = (pop: number | null) => {
    if (!pop) return "Onbekend";
    return pop.toLocaleString("nl-NL");
  };

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(city.name + ", Nederland")}`;
  const fundaUrl = `https://www.funda.nl/zoeken/koop?selected_area=[%22${encodeURIComponent(city.name.toLowerCase())}%22]&price=%220-450000%22&object_type=[%22house%22]`;

  return (
    <div className="absolute w-full h-full rounded-2xl overflow-hidden bg-white shadow-2xl shadow-purple-200/50 select-none border border-purple-100">
      {/* Image */}
      <div className="relative w-full h-3/4 bg-gradient-to-br from-purple-100 to-pink-100">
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

      {/* Info */}
      <div className="p-3 h-1/4 flex flex-col justify-between">
        <div className="flex flex-wrap gap-2">
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium border border-purple-200">
            {formatPopulation(city.population)} inwoners
          </div>
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium border border-orange-200">
            {city.province}
          </div>
        </div>
        <button
          onPointerUp={(e) => {
            e.stopPropagation();
            e.preventDefault();
            window.open(fundaUrl, "_blank", "noopener,noreferrer");
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
            e.preventDefault();
            window.open(fundaUrl, "_blank", "noopener,noreferrer");
          }}
          className="w-full flex items-center justify-center gap-2 bg-[#ff9b21] text-white text-sm font-medium py-2.5 rounded-xl active:bg-[#e88a1a] hover:bg-[#e88a1a] transition-all touch-manipulation cursor-pointer shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <span className="pointer-events-none">Bekijk op Funda</span>
        </button>
      </div>
    </div>
  );
}
