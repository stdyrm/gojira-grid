# GojiraGrid 🦖🗾

An interactive **3D Web GIS & Urban Flood Risk Explorer** for Greater Tokyo and Chiba, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MapLibre GL JS**, and **TerraDraw**.

## Overview

GojiraGrid combines official Japanese national geospatial data (**GSI** and **MLIT Hazard Map Portal**) with **OpenFreeMap** 3D vector building extrusions. Users can inspect projected flood inundation zones across low-lying river basins (such as the Edogawa and Arakawa corridors) and draw or reshape custom Area of Interest (AOI) polygons directly on the WebGL canvas.

## Tech Stack

- **Framework:** Next.js (App Router) & React 19
- **Language:** TypeScript (Strict Mode)
- **Styling:** Tailwind CSS
- **Mapping & WebGL:** MapLibre GL JS (`v6`)
- **Geometry Drawing & Editing:** TerraDraw (`terra-draw-maplibre-gl-adapter`)
- **Data Sources (No API Keys Required):**
  - **Base Map:** Geospatial Information Authority of Japan (GSI) Pale Raster Tiles
  - **Hazard Overlay:** Ministry of Land, Infrastructure, Transport and Tourism (MLIT) Flood Inundation Depth Tiles (*Shinsui Sōtei Kuiki*)
  - **3D Buildings:** OpenFreeMap Vector Tiles (`fill-extrusion` via OpenStreetMap / OpenMapTiles schema)

## Architecture Highlights

- **Imperative / Declarative Separation:** MapLibre and TerraDraw instances are encapsulated inside custom hooks (`useMapLibre`, `useTerraDraw`) via React refs to avoid unnecessary re-renders during 60fps WebGL camera movement and vertex dragging.
- **SSR-Safe WebGL Mounting:** Client-only map rendering via `next/dynamic` (`ssr: false`) with explicit MapLibre worker configuration for Next.js.
- **Modular Style Specification:** Centralized layer IDs, camera presets, and MapLibre style definitions decoupled from UI controls.

## Current Features & Roadmap

- [x] Full-screen 3D MapLibre canvas with GSI base map and OpenFreeMap extruded buildings
- [x] Toggleable MLIT flood hazard overlay with dynamic opacity control
- [x] Interactive polygon drawing, vertex editing, and pan/inspect modes via TerraDraw
- [ ] Client-side spatial risk analysis with Turf.js (AOI area in m² / *tsubo*, perimeter, and intersecting 3D building counts)
- [ ] Dynamic WebGL filtering to highlight affected 3D structures inside drawn hazard zones
- [ ] GeoJSON zone export and Tokyo/Chiba quick-jump camera presets

## Getting Started

```bash
# Install dependencies
pnpm install

# Start the development server (automatically copies MapLibre worker files to public/)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Data Attribution

- Base map & hazard tiles: © [Geospatial Information Authority of Japan (GSI)](https://gsi.go.jp) & [MLIT Hazard Map Portal](https://gsi.go.jp)
- Vector map data: © [OpenFreeMap](https://openfreemap.org) / [OpenMapTiles](https://openmaptiles.org) / [OpenStreetMap](https://openstreetmap.org) contributors
