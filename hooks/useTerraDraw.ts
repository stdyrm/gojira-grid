import {
  useEffect,
  useRef,
  useState,
  useCallback,
  type RefObject,
} from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import {
  TerraDraw,
  TerraDrawPolygonMode,
  TerraDrawSelectMode,
  type GeoJSONStoreFeatures,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";

export type DrawMode = "polygon" | "select" | "static";

type DrawnPolygon = GeoJSONStoreFeatures<GeoJSON.Polygon>;

interface UseTerraDrawOptions {
  mapRef: RefObject<MapLibreMap | null>;
  isLoaded: boolean;
  onPolygonsChange: (polygons: GeoJSON.Feature<GeoJSON.Polygon>[]) => void;
}

export function useTerraDraw({
  mapRef,
  isLoaded,
  onPolygonsChange,
}: UseTerraDrawOptions) {
  const drawRef = useRef<TerraDraw | null>(null);
  const [activeMode, setActiveMode] = useState<DrawMode>("polygon");

  // Keep latest callback in a ref so TerraDraw's event listener never goes stale
  const onChangeRef = useRef(onPolygonsChange);

  useEffect(() => {
    onChangeRef.current = onPolygonsChange;
  }, [onPolygonsChange]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isLoaded || drawRef.current) return;

    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      modes: [
        new TerraDrawPolygonMode(),
        new TerraDrawSelectMode({
          flags: {
            polygon: {
              feature: {
                draggable: true,
                coordinates: {
                  midpoints: true,
                  draggable: true,
                  deletable: true,
                },
              },
            },
          },
        }),
      ],
    });

    draw.start();
    draw.setMode("polygon");

    draw.on("change", () => {
      const polygons = draw
        .getSnapshot()
        .filter((f): f is DrawnPolygon => f.geometry.type === "Polygon");
      onChangeRef.current(polygons);
    });

    drawRef.current = draw;

    return () => {
      draw.stop();
      drawRef.current = null;
    };
  }, [mapRef, isLoaded]);

  const changeMode = useCallback((mode: DrawMode) => {
    setActiveMode(mode);
    drawRef.current?.setMode(mode);
  }, []);

  const clearAll = useCallback(() => {
    drawRef.current?.clear();
    onChangeRef.current([]);
  }, []);

  return { activeMode, changeMode, clearAll };
}
