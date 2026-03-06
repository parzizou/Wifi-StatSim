import { MATERIALS } from '../constants/materials';
import { AP_CATALOG } from '../constants/accessPoints';
import { segmentIntersection, pointInPolygon } from './geometry';

// Indoor path loss exponent (ITU-R P.1238: 2.8 for office, 3.0 for residential)
const PATH_LOSS_EXPONENT = 2.8;

// Diffraction/scattering penalty (dB): radio waves diffract around corners, so
// even without line-of-sight, signal exists — just penalized by this amount.
// This prevents unrealistic hard shadow zones right next to the AP.
const DIFFRACTION_PENALTY_DB = 20;

export function fspl(distanceMeters, frequencyGHz) {
  if (distanceMeters < 0.1) return 0;
  const fMHz = frequencyGHz * 1000;
  const plRef = 20 * Math.log10(fMHz) - 27.55;
  return plRef + 10 * PATH_LOSS_EXPONENT * Math.log10(distanceMeters);
}

export function wallAttenuation(x1, y1, x2, y2, walls) {
  let total = 0;
  for (const wall of walls) {
    const hit = segmentIntersection(x1, y1, x2, y2, wall.p1.x, wall.p1.y, wall.p2.x, wall.p2.y);
    if (hit.intersects) {
      const mat = MATERIALS[wall.material];
      total += mat ? mat.attenuation : 3;
    }
  }
  return total;
}

function resolveModel(ap) {
  return ap.customModel ?? AP_CATALOG[ap.modelId] ?? null;
}

function signalAtPoint(px, py, ap, walls, pixelsPerMeter) {
  const model = resolveModel(ap);
  if (!model) return -95;

  const dx = px - ap.x;
  const dy = py - ap.y;
  const distM = Math.sqrt(dx * dx + dy * dy) / pixelsPerMeter;

  if (distM < 0.1) return -20;

  const freq = parseFloat(ap.frequency);
  const pathLoss = fspl(distM, freq);
  const attenuation = wallAttenuation(ap.x, ap.y, px, py, walls);

  const txPower = (model.txPower[ap.frequency] || 20) + (ap.txPowerOffset || 0);
  const gain = model.antennaGain[ap.frequency] || 3;
  const freeSignal = txPower + gain - pathLoss;

  // Direct path through walls
  const rxDirect = freeSignal - attenuation;

  // Diffraction floor: even without LOS, signal wraps around corners/edges.
  // Capped at DIFFRACTION_PENALTY_DB below free-space — walls can never make
  // the signal worse than "no wall but 20 dB extra loss".
  const rxDiffraction = freeSignal - DIFFRACTION_PENALTY_DB;

  return Math.max(-95, Math.min(-20, Math.max(rxDirect, rxDiffraction)));
}

export function runSimulation(walls, accessPoints, pixelsPerMeter, canvasWidth, canvasHeight, zoom, pan, onProgress, contour) {
  const step = 3;
  const activeAPs = accessPoints.filter((ap) => ap.enabled !== false);

  if (activeAPs.length === 0 || !pixelsPerMeter) {
    return Promise.resolve(null);
  }

  const worldWidth = canvasWidth / zoom;
  const worldHeight = canvasHeight / zoom;
  const offsetX = -pan.x / zoom;
  const offsetY = -pan.y / zoom;

  const gridW = Math.ceil(worldWidth / step);
  const gridH = Math.ceil(worldHeight / step);
  const grid = new Float32Array(gridW * gridH).fill(-95);

  const totalPoints = gridW * gridH;
  const chunkSize = 5000;

  return new Promise((resolve) => {
    let idx = 0;

    function processChunk() {
      const end = Math.min(idx + chunkSize, totalPoints);

      const hasContour = contour && contour.length >= 3;
      for (let i = idx; i < end; i++) {
        const gx = i % gridW;
        const gy = Math.floor(i / gridW);
        const wx = offsetX + gx * step;
        const wy = offsetY + gy * step;

        // Skip points outside contour
        if (hasContour && !pointInPolygon(wx, wy, contour)) continue;

        let bestSignal = -95;
        for (const ap of activeAPs) {
          const sig = signalAtPoint(wx, wy, ap, walls, pixelsPerMeter);
          if (sig > bestSignal) bestSignal = sig;
        }
        grid[i] = bestSignal;
      }

      idx = end;
      if (onProgress) onProgress(Math.round((idx / totalPoints) * 100));

      if (idx < totalPoints) {
        setTimeout(processChunk, 0);
      } else {
        resolve({ grid, gridW, gridH, step, offsetX, offsetY });
      }
    }

    processChunk();
  });
}
