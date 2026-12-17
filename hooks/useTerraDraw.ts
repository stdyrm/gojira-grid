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
  TerraDrawExtend,
  type GeoJSONStoreFeatures,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";

export type DrawMode = "polygon" | "select" | "static";

type DrawnPolygon = GeoJSONStoreFeatures<GeoJSON.Polygon>;

export interface UseTerraDrawOptions {
  mapRef: RefObject<MapLibreMap | null>;
  isLoaded: boolean;
  onPolygonsChange: (polygons: GeoJSON.Feature<GeoJSON.Polygon>[]) => void;
  onDrawEnd: (
    featureId: TerraDrawExtend.FeatureId,
    polygons: GeoJSON.Feature<GeoJSON.Polygon>[],
  ) => void;
  onClear: () => void;
}

export function useTerraDraw({
  mapRef,
  isLoaded,
  onPolygonsChange,
  onDrawEnd,
  onClear,
}: UseTerraDrawOptions) {
  const drawRef = useRef<TerraDraw | null>(null);
  const [activeMode, setActiveMode] = useState<DrawMode>("polygon");

  // Keep latest callbacks in refs so TerraDraw's event listener never goes stale
  const onChangeRef = useRef(onPolygonsChange);
  const onDrawEndRef = useRef(onDrawEnd);
  const onClearRef = useRef(onClear);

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

    draw.on("change", (_ids, type) => {
      if (type === "delete") {
        // onClear
        const remaining = draw.getSnapshot();
        if (!remaining.length) {
          onClearRef.current();
        }
      } else {
        // onChange
        const polygons = draw
          .getSnapshot()
          .filter((f): f is DrawnPolygon => f.geometry.type === "Polygon");
        onChangeRef.current(polygons);
      }
    });

    draw.on("finish", (id: TerraDrawExtend.FeatureId) => {
      const polygons = draw
        .getSnapshot()
        .filter((f): f is DrawnPolygon => f.geometry.type === "Polygon");
      onDrawEndRef.current(id, polygons);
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
