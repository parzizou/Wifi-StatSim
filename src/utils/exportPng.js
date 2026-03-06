import { SIGNAL_LEVELS } from '../constants/signalLevels';

export function exportToPng(mainCanvas, heatmapCanvas, heatmapOpacity) {
  const width = mainCanvas.width;
  const height = mainCanvas.height;

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d');

  // Draw main canvas (background + walls + APs)
  ctx.drawImage(mainCanvas, 0, 0);

  // Draw heatmap overlay
  if (heatmapCanvas) {
    ctx.globalAlpha = heatmapOpacity;
    ctx.drawImage(heatmapCanvas, 0, 0);
    ctx.globalAlpha = 1;
  }

  // Draw legend
  drawLegend(ctx, width, height);

  offscreen.toBlob((blob) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wifi-coverage.png';
    a.click();
    URL.revokeObjectURL(url);
  });
}

function drawLegend(ctx, canvasWidth, canvasHeight) {
  const x = 20;
  const y = canvasHeight - 180;
  const w = 180;
  const h = 160;

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#333';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('Signal Wi-Fi', x + 10, y + 20);

  SIGNAL_LEVELS.forEach((level, i) => {
    const ly = y + 35 + i * 20;
    ctx.fillStyle = level.hex;
    ctx.fillRect(x + 10, ly, 14, 14);
    ctx.fillStyle = '#333';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${level.label} (${level.min} à ${level.max} dBm)`, x + 30, ly + 11);
  });
}
