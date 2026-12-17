"use client";

import { useEffect, useMemo } from "react";
import { GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { bbox } from "@turf/turf";
import { useMapLibre } from "@/hooks/useMapLibre";
import {
  useTerraDraw,
  type UseTerraDrawOptions,
  type DrawMode,
} from "@/hooks/useTerraDraw";
import { useGeoJSONLayer } from "@/hooks/useGeoJSONLayer";
import { createBaseStyle, INITIAL_VIEW, LAYER_IDS } from "@/config/mapStyle";
import { queryFeaturesInBbox } from "@/utilities/mapLibreUtils";
import { dedupeFeatures, findIntersectingFeatures } from "@/utilities/geoUtils";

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

  const onDrawEnd: UseTerraDrawOptions["onDrawEnd"] = (
    _featureId,
    polygons,
  ) => {
    const map = mapRef.current;
    if (!map) return;

    // ****** Query selected features ******
    const selectedFeatures: GeoJSON.Feature[] = [];
    for (const polygon of polygons) {
      const queriedFeatures = queryFeaturesInBbox(map, bbox(polygon), {
        layers: [LAYER_IDS.BUILDINGS],
      });
      const intersectingFeatures = findIntersectingFeatures(
        polygon,
        queriedFeatures,
      );
      selectedFeatures.push(...intersectingFeatures);
    }

    const selectedSource = map.getSource(LAYER_IDS.SELECTED_BUILDINGS);

    if (
      selectedSource instanceof GeoJSONSource &&
      selectedSource.type === "geojson"
    ) {
      selectedSource.setData({
        type: "FeatureCollection",
        features: dedupeFeatures(selectedFeatures),
      });
    }
  };

  const onClear = () => {
    // Clear all selected layers
    const map = mapRef.current;
    if (!map) return;

    const selectedSource = map.getSource(LAYER_IDS.SELECTED_BUILDINGS);
    if (
      selectedSource instanceof GeoJSONSource &&
      selectedSource.type === "geojson"
    ) {
      selectedSource.setData({
        type: "FeatureCollection",
        features: [],
      });
    }
  };

  const { activeMode, changeMode, clearAll } = useTerraDraw({
    mapRef,
    isLoaded,
    onPolygonsChange,
    onDrawEnd,
    onClear,
  });

  useGeoJSONLayer({ mapRef, layerId: LAYER_IDS.SELECTED_BUILDINGS });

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
