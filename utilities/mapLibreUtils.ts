import {
  Map as MapLibreMap,
  QueryRenderedFeaturesOptions,
  type PointLike,
} from "maplibre-gl";
import { getBboxCorners, getCartesianBounds } from "@/utilities/geoUtils";

// Directly reference MapLibre instances, properites, methods

export function queryFeaturesInBbox(
  map: MapLibreMap,
  bbox: GeoJSON.BBox,
  options?: QueryRenderedFeaturesOptions,
) {
  const corners = getBboxCorners(bbox).map((c) => map.project(c));
  const bboxPixels = getCartesianBounds(corners) as [PointLike, PointLike];
  return map.queryRenderedFeatures(bboxPixels, options);
}
