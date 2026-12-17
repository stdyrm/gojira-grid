import { useEffect, type RefObject } from "react";
import { Map as MapLibreMap } from "maplibre-gl";
import { LAYER_IDS } from "@/config/mapStyle";

interface UseGeoJSONLayerOptions {
  mapRef: RefObject<MapLibreMap | null>;
  layerId: (typeof LAYER_IDS)[keyof typeof LAYER_IDS];
}

export function useGeoJSONLayer({ mapRef, layerId }: UseGeoJSONLayerOptions) {
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const fillLayerId = `${layerId}-fill`;
    const outlineLayerId = `${layerId}-outline`;

    const initLayer = () => {
      if (map.getSource(layerId)) return;

      map.addSource(layerId, {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
      });

      map.addLayer({
        id: fillLayerId,
        type: "fill",
        source: layerId,
        paint: {
          "fill-color": "#ff9800",
          "fill-opacity": 0.65,
        },
      });

      map.addLayer({
        id: outlineLayerId,
        type: "line",
        source: layerId,
        paint: {
          "line-color": "#e65100",
          "line-width": 2,
        },
      });
    };

    if (map.isStyleLoaded()) {
      initLayer();
    } else {
      map.once("load", initLayer);
    }

    return () => {
      if (map.getLayer(fillLayerId)) {
        map.removeLayer(fillLayerId);
      }
      if (map.getLayer(outlineLayerId)) {
        map.removeLayer(outlineLayerId);
      }
    };
  }, [mapRef, layerId]);
}
