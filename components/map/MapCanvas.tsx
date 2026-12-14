"use client";

import { useEffect, useMemo } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { useMapLibre } from "@/hooks/useMapLibre";
import { useTerraDraw, type DrawMode } from "@/hooks/useTerraDraw";
import { createBaseStyle, INITIAL_VIEW, LAYER_IDS } from "@/config/mapStyle";

interface MapCanvasProps {
  showFlood?: boolean;
  showBuildings?: boolean;
  floodOpacity?: number;
  onPolygonsChange?: (polygons: GeoJSON.Feature<GeoJSON.Polygon>[]) => void;
}

export function MapCanvas({
  showFlood = true,
  showBuildings = true,
  floodOpacity = 0.65,
  onPolygonsChange = () => {},
}: MapCanvasProps) {
  const initialOptions = useMemo(
    () => ({
      ...INITIAL_VIEW,
      style: createBaseStyle(0.65),
    }),
    [],
  );

  const { containerRef, mapRef, isLoaded } = useMapLibre(initialOptions);

  const { activeMode, changeMode, clearAll } = useTerraDraw({
    mapRef,
    isLoaded,
    onPolygonsChange,
  });

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;

    map.setLayoutProperty(
      LAYER_IDS.FLOOD,
      "visibility",
      showFlood ? "visible" : "none",
    );
    map.setPaintProperty(LAYER_IDS.FLOOD, "raster-opacity", floodOpacity);
  }, [mapRef, isLoaded, showFlood, floodOpacity]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded) return;

    map.setLayoutProperty(
      LAYER_IDS.BUILDINGS,
      "visibility",
      showBuildings ? "visible" : "none",
    );
  }, [mapRef, isLoaded, showBuildings]);

  const modes: { id: DrawMode; label: string }[] = [
    { id: "polygon", label: "Draw Zone" },
    { id: "select", label: "Edit Vertices" },
    { id: "static", label: "Pan / Inspect" },
  ];

  return (
    <div className="relative h-screen w-screen">
      <div ref={containerRef} className="h-full w-full" />

      {/* Floating Drawing Toolbar */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1 rounded-xl border border-slate-200 bg-white/90 p-1.5 shadow-lg backdrop-blur-md">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => changeMode(m.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeMode === m.id
                ? "bg-slate-900 text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {m.label}
          </button>
        ))}
        <button
          onClick={clearAll}
          className="ml-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
