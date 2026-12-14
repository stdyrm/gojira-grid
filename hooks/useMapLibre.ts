"use client";

import { useState, useEffect, useRef } from "react";
import {
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
  type MapOptions,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export function useMapLibre(options: Omit<MapOptions, "container">) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Store initial options in a ref so the mount effect doesn't re-run on object identity changes
  const initialOptionsRef = useRef(options);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    setWorkerUrl("/maplibre-gl-worker.mjs");

    const map = new MapLibreMap({
      container: containerRef.current,
      ...initialOptionsRef.current,
    });

    map.addControl(new NavigationControl(), "bottom-right");

    map.on("load", () => {
      setIsLoaded(true);
    });

    map.on("error", (e) => {
      if (e.error && "status" in e.error && e.error.status === 404) return;
      console.warn("MapLibre warning:", e.error);
    });

    mapRef.current = map;

    return () => {
      setIsLoaded(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return { containerRef, mapRef, isLoaded };
}
