export function distance(p1, p2) {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

export function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);

  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  const projX = x1 + t * dx;
  const projY = y1 + t * dy;

  return Math.sqrt((px - projX) ** 2 + (py - projY) ** 2);
}

export function segmentIntersection(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2) {
  const dax = ax2 - ax1;
  const day = ay2 - ay1;
  const dbx = bx2 - bx1;
  const dby = by2 - by1;
  const denom = dax * dby - day * dbx;

  if (Math.abs(denom) < 1e-10) return { intersects: false };

  const t = ((bx1 - ax1) * dby - (by1 - ay1) * dbx) / denom;
  const u = ((bx1 - ax1) * day - (by1 - ay1) * dax) / denom;

  if (t > 0.001 && t < 0.999 && u >= 0 && u <= 1) {
    return {
      intersects: true,
      t,
      u,
      x: ax1 + t * dax,
      y: ay1 + t * day,
    };
  }
  return { intersects: false };
}

export function findSnapPoint(x, y, walls, threshold) {
  let bestDist = threshold;
  let bestPoint = null;

  for (const wall of walls) {
    for (const p of [wall.p1, wall.p2]) {
      const d = Math.sqrt((p.x - x) ** 2 + (p.y - y) ** 2);
      if (d < bestDist) {
        bestDist = d;
        bestPoint = { x: p.x, y: p.y };
      }
    }
  }
  return bestPoint;
}

export function snapToGrid(x, y, gridSpacing) {
  return {
    x: Math.round(x / gridSpacing) * gridSpacing,
    y: Math.round(y / gridSpacing) * gridSpacing,
  };
}

export function findNearestWall(x, y, walls, threshold) {
  let bestDist = threshold;
  let bestWall = null;

  for (const wall of walls) {
    const d = pointToSegmentDistance(x, y, wall.p1.x, wall.p1.y, wall.p2.x, wall.p2.y);
    if (d < bestDist) {
      bestDist = d;
      bestWall = wall;
    }
  }
  return bestWall;
}

export function findNearestEndpoint(x, y, walls, threshold) {
  let bestDist = threshold;
  let bestPoint = null;
  let bestWallId = null;
  let bestEnd = null;

  for (const wall of walls) {
    const d1 = Math.sqrt((wall.p1.x - x) ** 2 + (wall.p1.y - y) ** 2);
    const d2 = Math.sqrt((wall.p2.x - x) ** 2 + (wall.p2.y - y) ** 2);
    if (d1 < bestDist) {
      bestDist = d1;
      bestPoint = wall.p1;
      bestWallId = wall.id;
      bestEnd = 'p1';
    }
    if (d2 < bestDist) {
      bestDist = d2;
      bestPoint = wall.p2;
      bestWallId = wall.id;
      bestEnd = 'p2';
    }
  }
  return bestPoint ? { point: bestPoint, wallId: bestWallId, end: bestEnd } : null;
}

export function mirrorPointAcrossLine(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-10) return null;
  const t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return { x: 2 * projX - px, y: 2 * projY - py };
}

export function findNearestAP(x, y, accessPoints, threshold) {
  let bestDist = threshold;
  let bestAP = null;

  for (const ap of accessPoints) {
    const d = Math.sqrt((ap.x - x) ** 2 + (ap.y - y) ** 2);
    if (d < bestDist) {
      bestDist = d;
      bestAP = ap;
    }
  }
  return bestAP;
}

// Point-in-polygon (ray-casting even-odd rule)
export function pointInPolygon(px, py, polygon) {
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
