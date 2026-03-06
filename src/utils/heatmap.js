import { signalToColor } from '../constants/signalLevels';

export function generateHeatmapImageData(simResult, canvasWidth, canvasHeight, zoom, pan) {
  if (!simResult) return null;

  const { grid, gridW, gridH, step, offsetX, offsetY } = simResult;
  const imageData = new ImageData(canvasWidth, canvasHeight);
  const data = imageData.data;

  for (let cy = 0; cy < canvasHeight; cy++) {
    for (let cx = 0; cx < canvasWidth; cx++) {
      // Convert screen pixel to world coordinate
      const wx = (cx - pan.x) / zoom;
      const wy = (cy - pan.y) / zoom;

      // Convert world coordinate to grid coordinate
      const gx = (wx - offsetX) / step;
      const gy = (wy - offsetY) / step;

      if (gx < 0 || gy < 0 || gx >= gridW - 1 || gy >= gridH - 1) continue;

      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const x1 = Math.min(x0 + 1, gridW - 1);
      const y1 = Math.min(y0 + 1, gridH - 1);

      const fx = gx - x0;
      const fy = gy - y0;

      // Bilinear interpolation of signal values
      const s00 = grid[y0 * gridW + x0];
      const s10 = grid[y0 * gridW + x1];
      const s01 = grid[y1 * gridW + x0];
      const s11 = grid[y1 * gridW + x1];

      const signal =
        s00 * (1 - fx) * (1 - fy) +
        s10 * fx * (1 - fy) +
        s01 * (1 - fx) * fy +
        s11 * fx * fy;

      const [r, g, b, a] = signalToColor(signal);
      const idx = (cy * canvasWidth + cx) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = a;
    }
  }

  return imageData;
}
