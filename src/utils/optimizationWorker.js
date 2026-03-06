import { MATERIALS } from '../constants/materials.js';
import { segmentIntersection } from './geometry.js';

const PATH_LOSS_EXPONENT = 2.8;
const DIFFRACTION_PENALTY_DB = 20;

// ── Point-in-polygon (even-odd rule) ──────────────
function pointInPolygon(px, py, polygon) {
  let crossings = 0;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const yi = polygon[i].y, yj = polygon[j].y;
    if ((yi > py) === (yj > py)) continue;
    const xi = polygon[i].x, xj = polygon[j].x;
    const xHit = xi + ((py - yi) / (yj - yi)) * (xj - xi);
    if (xHit > px) crossings++;
  }
  return (crossings & 1) === 1;
}

// ── Ray-casting on walls (fallback when no contour) ──────
function rayCrossesSegment(px, py, x1, y1, x2, y2) {
  if ((y1 > py) === (y2 > py)) return false;
  return x1 + ((py - y1) / (y2 - y1)) * (x2 - x1) > px;
}

function isInsideWalls(px, py, walls) {
  let c = 0;
  for (const w of walls) {
    if (rayCrossesSegment(px, py, w.p1.x, w.p1.y, w.p2.x, w.p2.y)) c++;
  }
  return (c & 1) === 1;
}

// ── Pre-process walls: bounding boxes + cached attenuation ─
function prepareWalls(walls) {
  return walls.map((w) => {
    const mat = MATERIALS[w.material];
    return {
      p1x: w.p1.x, p1y: w.p1.y, p2x: w.p2.x, p2y: w.p2.y,
      minX: Math.min(w.p1.x, w.p2.x), maxX: Math.max(w.p1.x, w.p2.x),
      minY: Math.min(w.p1.y, w.p2.y), maxY: Math.max(w.p1.y, w.p2.y),
      atten: mat ? mat.attenuation : 3,
    };
  });
}

// ── Signal model ─────────────────────────────────────────
function fspl(distM, freqGHz) {
  if (distM < 0.1) return 0;
  const fMHz = freqGHz * 1000;
  return 20 * Math.log10(fMHz) - 27.55 + 10 * PATH_LOSS_EXPONENT * Math.log10(distM);
}

// Wall attenuation with AABB pre-filter
function wallAttenuation(x1, y1, x2, y2, pw) {
  const rMinX = Math.min(x1, x2), rMaxX = Math.max(x1, x2);
  const rMinY = Math.min(y1, y2), rMaxY = Math.max(y1, y2);
  let total = 0;
  for (let i = 0; i < pw.length; i++) {
    const w = pw[i];
    if (w.maxX < rMinX || w.minX > rMaxX || w.maxY < rMinY || w.minY > rMaxY) continue;
    const hit = segmentIntersection(x1, y1, x2, y2, w.p1x, w.p1y, w.p2x, w.p2y);
    if (hit.intersects) total += w.atten;
  }
  return total;
}

function signalAt(px, py, apX, apY, apBase, pw, ppm) {
  const distM = Math.hypot(px - apX, py - apY) / ppm;
  if (distM < 0.1) return -20;
  const free = apBase.txPower + apBase.gain - fspl(distM, apBase.freqGHz);
  const atten = wallAttenuation(apX, apY, px, py, pw);
  return Math.max(-95, Math.min(-20, Math.max(free - atten, free - DIFFRACTION_PENALTY_DB)));
}

// ── Full evaluation (used for greedy init) ───────────────
function evaluate(positions, apBase, grid, pw, ppm, threshold) {
  let covered = 0;
  for (let g = 0; g < grid.length; g++) {
    let best = -95;
    for (let a = 0; a < positions.length; a++) {
      const s = signalAt(grid[g].x, grid[g].y, positions[a].x, positions[a].y, apBase, pw, ppm);
      if (s > best) best = s;
      if (best >= threshold) break;
    }
    if (best >= threshold) covered++;
  }
  return covered / grid.length;
}

// ── Grids ────────────────────────────────────────────────
function buildInteriorGrid(bounds, step, walls, contour) {
  const pts = [];
  const hasContour = contour && contour.length >= 3;
  for (let x = bounds.minX; x <= bounds.maxX; x += step)
    for (let y = bounds.minY; y <= bounds.maxY; y += step)
      if (hasContour ? pointInPolygon(x, y, contour) : isInsideWalls(x, y, walls))
        pts.push({ x, y });
  return pts;
}

function buildFullGrid(bounds, step) {
  const pts = [];
  for (let x = bounds.minX; x <= bounds.maxX; x += step)
    for (let y = bounds.minY; y <= bounds.maxY; y += step)
      pts.push({ x, y });
  return pts;
}

// ── Random interior point ────────────────────────────────
function randInterior(candidateGrid, bounds) {
  if (candidateGrid.length > 0) {
    const pt = candidateGrid[Math.floor(Math.random() * candidateGrid.length)];
    return { x: pt.x + (Math.random() - 0.5) * 20, y: pt.y + (Math.random() - 0.5) * 20 };
  }
  return {
    x: bounds.minX + Math.random() * (bounds.maxX - bounds.minX),
    y: bounds.minY + Math.random() * (bounds.maxY - bounds.minY),
  };
}

// ── Clamp to interior ────────────────────────────────────
function clampToInterior(x, y, walls, bounds, contour) {
  x = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  y = Math.max(bounds.minY, Math.min(bounds.maxY, y));
  const hasContour = contour && contour.length >= 3;
  const check = (px, py) => hasContour ? pointInPolygon(px, py, contour) : isInsideWalls(px, py, walls);
  if (check(x, y)) return { x, y };
  for (const r of [10, 25, 50]) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const nx = x + Math.cos(a) * r;
      const ny = y + Math.sin(a) * r;
      if (check(nx, ny)) return { x: nx, y: ny };
    }
  }
  return { x, y };
}

// ── Greedy initial placement ─────────────────────────────
function greedyInit(n, apBase, grid, pw, ppm, threshold, candidateGrid) {
  const positions = [];
  const candidates = candidateGrid.length > 0 ? candidateGrid : grid;
  const sampleStep = Math.max(1, Math.floor(candidates.length / 100));

  for (let k = 0; k < n; k++) {
    let bestPos = null;
    let bestScore = -Infinity;
    for (let i = 0; i < candidates.length; i += sampleStep) {
      const test = [...positions, candidates[i]];
      const score = evaluate(test, apBase, grid, pw, ppm, threshold);
      if (score > bestScore) { bestScore = score; bestPos = { ...candidates[i] }; }
    }
    positions.push(bestPos || candidates[Math.floor(Math.random() * candidates.length)]);
  }
  return positions;
}

// ── Simulated Annealing with incremental evaluation ──────
// Instead of recomputing all AP signals for every neighbor,
// we cache per-AP signal values and only recompute the moved AP.
function runSA(n, apBase, grid, pw, ppm, threshold, bounds, candidateGrid, initPositions, rawWalls, contour, onProgress) {
  const span = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
  const hasInterior = candidateGrid.length > 0;
  const G = grid.length;

  // Positions array (mutable)
  const pos = initPositions.map((p) => ({ ...p }));

  // ── Build signal cache: cache[g * n + a] = signal from AP a at grid point g
  const cache = new Float64Array(G * n);
  for (let g = 0; g < G; g++) {
    for (let a = 0; a < n; a++) {
      cache[g * n + a] = signalAt(grid[g].x, grid[g].y, pos[a].x, pos[a].y, apBase, pw, ppm);
    }
  }

  // Count covered from cache
  function countCovered() {
    let c = 0;
    for (let g = 0; g < G; g++) {
      let best = -95;
      const base = g * n;
      for (let a = 0; a < n; a++) {
        if (cache[base + a] > best) best = cache[base + a];
      }
      if (best >= threshold) c++;
    }
    return c;
  }

  let coveredCount = countCovered();
  let coverage = coveredCount / G;
  let best = pos.map((p) => ({ ...p }));
  let bestCoverage = coverage;

  const T_INIT = 0.1;
  const T_FINAL = 0.003;
  const COOLING = 0.97;
  const STEPS_PER_TEMP = 35 + n * 5;

  let T = T_INIT;
  const totalLevels = Math.ceil(Math.log(T_FINAL / T_INIT) / Math.log(COOLING));
  let level = 0;

  // Temp buffer for old column values
  const oldCol = new Float64Array(G);

  while (T > T_FINAL) {
    for (let s = 0; s < STEPS_PER_TEMP; s++) {
      const idx = Math.floor(Math.random() * n);
      const scale = span * 0.3 * (T / T_INIT);
      const nx = pos[idx].x + (Math.random() - 0.5) * 2 * scale;
      const ny = pos[idx].y + (Math.random() - 0.5) * 2 * scale;
      const clamped = hasInterior
        ? clampToInterior(nx, ny, rawWalls, bounds, contour)
        : { x: Math.max(bounds.minX, Math.min(bounds.maxX, nx)), y: Math.max(bounds.minY, Math.min(bounds.maxY, ny)) };

      // Compute new signals for moved AP and count coverage incrementally
      let newCovered = 0;
      for (let g = 0; g < G; g++) {
        const base = g * n;
        oldCol[g] = cache[base + idx];
        const newSig = signalAt(grid[g].x, grid[g].y, clamped.x, clamped.y, apBase, pw, ppm);
        cache[base + idx] = newSig;

        // Find best signal at this grid point
        let best = -95;
        for (let a = 0; a < n; a++) {
          if (cache[base + a] > best) best = cache[base + a];
        }
        if (best >= threshold) newCovered++;
      }

      const nc = newCovered / G;
      const delta = nc - coverage;

      if (delta > 0 || Math.random() < Math.exp(delta / T)) {
        // Accept: keep cache updates, update position
        pos[idx] = clamped;
        coverage = nc;
        coveredCount = newCovered;
      } else {
        // Reject: restore cache column
        for (let g = 0; g < G; g++) cache[g * n + idx] = oldCol[g];
      }

      if (coverage > bestCoverage) {
        best = pos.map((p) => ({ ...p }));
        bestCoverage = coverage;
      }
    }

    T *= COOLING;
    level++;
    onProgress(level / totalLevels, bestCoverage, best);

    if (bestCoverage >= 0.999) break;
  }

  return { positions: best, coverage: bestCoverage };
}

// ── Worker entry point ───────────────────────────────────
let stopped = false;

self.onmessage = (e) => {
  if (e.data.type === 'STOP') {
    stopped = true;
    return;
  }

  const { walls, pixelsPerMeter, bounds, model, frequency, targetCoverage, signalThreshold, maxAPs, contour } = e.data;
  stopped = false;

  const STEP = 40; // coarser grid for speed (was 20)

  const apBase = {
    freqGHz: parseFloat(frequency),
    txPower: model.txPower[frequency] ?? model.txPower[Object.keys(model.txPower)[0]] ?? 20,
    gain: model.antennaGain[frequency] ?? model.antennaGain[Object.keys(model.antennaGain)[0]] ?? 3,
  };

  // Pre-process walls with bounding boxes + cached attenuation
  const pw = prepareWalls(walls);

  const interiorGrid = buildInteriorGrid(bounds, STEP, walls, contour);
  const grid = interiorGrid.length > 0 ? interiorGrid : buildFullGrid(bounds, STEP);
  const candidateGrid = interiorGrid.length > 0 ? interiorGrid : grid;

  self.postMessage({
    type: 'PROGRESS', n: 0, progress: 0, coverage: 0,
    positions: [],
  });

  let finalResult = null;
  let previousBest = null;

  for (let n = 1; n <= maxAPs && !stopped; n++) {
    let bestCoverageForN = 0;
    let bestPositionsForN = null;
    const restarts = n <= 2 ? 3 : 2;

    for (let r = 0; r < restarts && !stopped; r++) {
      let initPositions;

      if (r === 0) {
        initPositions = greedyInit(n, apBase, grid, pw, pixelsPerMeter, signalThreshold, candidateGrid);
      } else if (r === 1 && previousBest && previousBest.length === n - 1) {
        initPositions = [...previousBest.map((p) => ({ ...p })), randInterior(candidateGrid, bounds)];
      } else {
        initPositions = Array.from({ length: n }, () => randInterior(candidateGrid, bounds));
      }

      const { positions, coverage } = runSA(
        n, apBase, grid, pw, pixelsPerMeter, signalThreshold, bounds, candidateGrid, initPositions, walls, contour,
        (progress, cov, pos) => {
          const globalPct = ((n - 1 + (r + progress) / restarts) / maxAPs) * 100;
          self.postMessage({ type: 'PROGRESS', n, progress: Math.round(globalPct), coverage: cov, positions: pos });
        }
      );

      if (coverage > bestCoverageForN) {
        bestCoverageForN = coverage;
        bestPositionsForN = positions;
      }
    }

    if (bestPositionsForN) {
      previousBest = bestPositionsForN;
      finalResult = { n, coverage: bestCoverageForN, positions: bestPositionsForN };
      if (bestCoverageForN >= targetCoverage) {
        self.postMessage({ type: 'RESULT', ...finalResult, reachedTarget: true });
        return;
      }
    }
  }

  if (finalResult) {
    self.postMessage({ type: 'RESULT', ...finalResult, reachedTarget: false });
  }
};
