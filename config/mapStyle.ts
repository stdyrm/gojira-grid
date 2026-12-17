import type { StyleSpecification } from "maplibre-gl";

export const LAYER_IDS = {
  BASE: "base-map",
  FLOOD: "flood-hazard",
  BUILDINGS: "3d-buildings",
  SELECTED_BUILDINGS: "selected-buildings",
} as const;

export const INITIAL_VIEW = {
  center: [139.88, 35.75] as [number, number], // Edogawa / Matsudo border
  zoom: 13.5,
  pitch: 45,
  bearing: -15,
};

export function createBaseStyle(
  initialFloodOpacity: number,
): StyleSpecification {
  return {
    version: 8,
    sources: {
      "gsi-pale": {
        type: "raster",
        tiles: ["https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "© GSI Japan",
      },
      "mlit-flood": {
        type: "raster",
        tiles: [
          "https://disaportaldata.gsi.go.jp/raster/01_flood_l2_shinsuishin_data/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        maxzoom: 17,
        attribution: "© MLIT Hazard Map Portal",
      },
      openfreemap: {
        type: "vector",
        url: "https://tiles.openfreemap.org/planet",
      },
    },
    layers: [
      { id: LAYER_IDS.BASE, type: "raster", source: "gsi-pale" },
      {
        id: LAYER_IDS.FLOOD,
        type: "raster",
        source: "mlit-flood",
        paint: { "raster-opacity": initialFloodOpacity },
      },
      {
        id: LAYER_IDS.BUILDINGS,
        source: "openfreemap",
        "source-layer": "building",
        type: "fill-extrusion",
        minzoom: 13,
        paint: {
          "fill-extrusion-color": "#cbd5e1",
          "fill-extrusion-height": ["coalesce", ["get", "render_height"], 10],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.85,
        },
      },
    ],
  };
}
