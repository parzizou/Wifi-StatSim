import { MATERIALS } from '../constants/materials';
import { AP_CATALOG } from '../constants/accessPoints';

export function drawGrid(ctx, width, height, gridSpacing, zoom, pan) {
  ctx.save();
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 0.5;

  const startX = Math.floor(-pan.x / zoom / gridSpacing) * gridSpacing;
  const startY = Math.floor(-pan.y / zoom / gridSpacing) * gridSpacing;
  const endX = startX + width / zoom + gridSpacing;
  const endY = startY + height / zoom + gridSpacing;

  ctx.beginPath();
  for (let x = startX; x <= endX; x += gridSpacing) {
    const sx = x * zoom + pan.x;
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, height);
  }
  for (let y = startY; y <= endY; y += gridSpacing) {
    const sy = y * zoom + pan.y;
    ctx.moveTo(0, sy);
    ctx.lineTo(width, sy);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawBackgroundImage(ctx, bgImage, opacity, zoom, pan) {
  if (!bgImage || !bgImage.img) return;
  const x = bgImage.x * zoom + pan.x;
  const y = bgImage.y * zoom + pan.y;
  const w = bgImage.width * bgImage.scaleX * zoom;
  const h = bgImage.height * bgImage.scaleY * zoom;
  const rot = ((bgImage.rotation ?? 0) * Math.PI) / 180;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.drawImage(bgImage.img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

export function drawWalls(ctx, walls, selectedId, zoom, pan) {
  for (const wall of walls) {
    const material = MATERIALS[wall.material] || MATERIALS.plaster;
    const isSelected = wall.id === selectedId;

    const x1 = wall.p1.x * zoom + pan.x;
    const y1 = wall.p1.y * zoom + pan.y;
    const x2 = wall.p2.x * zoom + pan.x;
    const y2 = wall.p2.y * zoom + pan.y;

    const visualThickness = Math.max(2, Math.min(12, (wall.thickness / 2) * zoom));

    ctx.save();
    if (isSelected) {
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = visualThickness + 4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.strokeStyle = material.color;
    ctx.lineWidth = visualThickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Draw endpoints
    ctx.fillStyle = isSelected ? '#3b82f6' : material.color;
    for (const p of [wall.p1, wall.p2]) {
      const sx = p.x * zoom + pan.x;
      const sy = p.y * zoom + pan.y;
      ctx.beginPath();
      ctx.arc(sx, sy, isSelected ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawWallPreview(ctx, points, currentMouse, material, zoom, pan) {
  if (!points || points.length === 0) return;
  const mat = MATERIALS[material] || MATERIALS.plaster;

  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = mat.color;
  ctx.lineWidth = 2;

  const lastPoint = points[points.length - 1];
  const sx = lastPoint.x * zoom + pan.x;
  const sy = lastPoint.y * zoom + pan.y;
  const mx = currentMouse.x * zoom + pan.x;
  const my = currentMouse.y * zoom + pan.y;

  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(mx, my);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawAccessPoints(ctx, accessPoints, selectedId, zoom, pan) {
  for (const ap of accessPoints) {
    const model = ap.customModel ?? AP_CATALOG[ap.modelId];
    if (!model) continue;

    const sx = ap.x * zoom + pan.x;
    const sy = ap.y * zoom + pan.y;
    const isSelected = ap.id === selectedId;
    const radius = 14 * Math.min(zoom, 2);

    ctx.save();

    // Selection glow
    if (isSelected) {
      ctx.shadowColor = '#3b82f6';
      ctx.shadowBlur = 12;
    }

    // Main circle
    ctx.fillStyle = ap.enabled !== false ? model.color : '#999';
    ctx.globalAlpha = ap.enabled !== false ? 1 : 0.5;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Wave arcs
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(sx, sy - radius * 0.3, radius * 0.4 * i, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;

    // Label
    ctx.fillStyle = '#333';
    ctx.font = `${Math.max(9, 11 * Math.min(zoom, 1.5))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.globalAlpha = 1;
    ctx.fillText(model.name.replace('Zyxel ', ''), sx, sy + radius + 14);

    ctx.restore();
  }
}

export function drawOptimizationPreview(ctx, positions, model, zoom, pan) {
  if (!positions || positions.length === 0) return;
  const color = model?.color ?? '#9B59B6';
  const radius = 14 * Math.min(zoom, 2);

  ctx.save();
  ctx.globalAlpha = 0.75;

  for (const pos of positions) {
    const sx = pos.x * zoom + pan.x;
    const sy = pos.y * zoom + pan.y;

    // Dashed outline circle
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Filled center dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, radius * 0.4, 0, Math.PI * 2);
    ctx.fill();

    // Wave arcs (same as real AP)
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(sx, sy - radius * 0.3, radius * 0.4 * i, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.75;
  }

  ctx.restore();
}

export function drawContour(ctx, contour, contourDrawing, mouseWorldPos, zoom, pan) {
  // Draw closed contour polygon
  if (contour.length >= 3) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < contour.length; i++) {
      const sx = contour[i].x * zoom + pan.x;
      const sy = contour[i].y * zoom + pan.y;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(59, 130, 246, 0.06)';
    ctx.fill();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    // Vertices
    ctx.fillStyle = '#3b82f6';
    for (const pt of contour) {
      ctx.beginPath();
      ctx.arc(pt.x * zoom + pan.x, pt.y * zoom + pan.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Draw in-progress contour
  if (contourDrawing && contourDrawing.length > 0) {
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < contourDrawing.length; i++) {
      const sx = contourDrawing[i].x * zoom + pan.x;
      const sy = contourDrawing[i].y * zoom + pan.y;
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    if (mouseWorldPos) {
      ctx.lineTo(mouseWorldPos.x * zoom + pan.x, mouseWorldPos.y * zoom + pan.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    // Vertices
    ctx.fillStyle = '#3b82f6';
    for (const pt of contourDrawing) {
      ctx.beginPath();
      ctx.arc(pt.x * zoom + pan.x, pt.y * zoom + pan.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Highlight first point (close target)
    if (contourDrawing.length >= 3) {
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(contourDrawing[0].x * zoom + pan.x, contourDrawing[0].y * zoom + pan.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawCalibrationLine(ctx, points, zoom, pan) {
  if (points.length === 0) return;

  ctx.save();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 4]);

  if (points.length >= 1) {
    const sx = points[0].x * zoom + pan.x;
    const sy = points[0].y * zoom + pan.y;

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();

    if (points.length === 2) {
      const ex = points[1].x * zoom + pan.x;
      const ey = points[1].y * zoom + pan.y;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.setLineDash([]);
  ctx.restore();
}
