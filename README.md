# Wifi-StatSim

A browser-based Wi-Fi coverage simulation tool inspired by NetSpot's Planning mode. Draw a building floor plan, place Wi-Fi access points, and visualize signal coverage as a heatmap — all client-side, no backend required.

## Features

- **Floor plan import** — Import PNG/JPG/SVG images as a tracing background, with adjustable opacity and scale calibration
- **Wall drawing** — Draw walls with material types (concrete, glass, metal, drywall, etc.) each with realistic signal attenuation values
- **Wi-Fi access point placement** — Place pre-configured Zyxel AP models (NWA50AX, NWA110AX, NWA210AX, WAX650S, NWA1123-AC v3) with real-world TX power and antenna gain specs
- **Signal heatmap** — Ray-casting simulation using FSPL + per-wall attenuation, rendered as a smooth interpolated heatmap
- **Save / Load** — Export/import `.wifiplan` JSON files to persist your work
- **PNG export** — Export the canvas with heatmap overlay as a PNG

## Tech Stack

- React (hooks)
- Tailwind CSS
- HTML5 Canvas
- Vite
- No backend — fully client-side

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

## Build

```bash
npm run build
```

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `V` | Selection tool |
| `W` | Wall drawing tool |
| `A` | Access point placement tool |
| `Delete` | Delete selected element |
| `Escape` | Deselect / cancel current action |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |

## Simulation Model

Signal strength at each point is computed as:

```
Rx (dBm) = P_tx + G_antenna - FSPL - sum(wall_attenuations)
```

Where FSPL uses the standard free-space path loss formula and wall attenuation is determined by material type and thickness. The best signal among all active APs is used per pixel (best AP selection).
