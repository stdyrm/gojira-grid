import { flatten, booleanIntersects } from "@turf/turf";

// Vanilla TS + turf only
// Keep decoupled from MapLibre instances/methods

export function getBboxCorners([
  minLon,
  minLat,
  maxLon,
  maxLat,
]: GeoJSON.BBox): [number, number][] {
  return [
    [minLon, minLat], // SW
    [maxLon, minLat], // SE
    [maxLon, maxLat], // NE
    [minLon, maxLat], // NW
  ];
}

export function getCartesianBounds(
  points: { x: number; y: number }[],
): [[number, number], [number, number]] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);

  return [
    [Math.min(...xs), Math.min(...ys)],
    [Math.max(...xs), Math.max(...ys)],
  ];
}

function getFeatureKey(feature: GeoJSON.Feature): string {
  if (feature.id !== undefined) {
    return String(feature.id);
  }
  // Fallback for vector tile features without top-level IDs
  return JSON.stringify(feature.geometry);
}

export function dedupeFeatures(features: GeoJSON.Feature[]): GeoJSON.Feature[] {
  const seen = new Set<string>();
  const uniqueFeatures: GeoJSON.Feature[] = [];

  for (const feature of features) {
    const key = getFeatureKey(feature);
    if (!seen.has(key)) {
      seen.add(key);
      uniqueFeatures.push(feature);
    }
  }

  return uniqueFeatures;
}

export function findIntersectingFeatures(
  queryPolygon: GeoJSON.Feature<GeoJSON.Polygon>,
  candidateFeatures: GeoJSON.Feature[],
): GeoJSON.Feature[] {
  const intersectingFeatures: GeoJSON.Feature[] = [];

  for (const feature of candidateFeatures) {
    // flatten into single features to return accurate intersections for multi-features
    const flattened = flatten(feature);

    for (const feature of flattened.features) {
      if (booleanIntersects(queryPolygon, feature)) {
        intersectingFeatures.push({
          type: "Feature",
          geometry: feature.geometry,
          properties: {},
        });
      }
    }
  }

  return intersectingFeatures;
}
