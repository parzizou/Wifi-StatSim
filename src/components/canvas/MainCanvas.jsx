import { useRef, useEffect, useCallback } from 'react';
import {
  drawGrid,
  drawBackgroundImage,
  drawWalls,
  drawWallPreview,
  drawAccessPoints,
  drawCalibrationLine,
  drawOptimizationPreview,
  drawContour,
} from '../../utils/canvasRenderers';

export default function MainCanvas({
  state,
  zoom,
  pan,
  canvasSize,
  mouseWorldPos,
  canvasRef: externalRef,
  optPreview,
}) {
  const internalRef = useRef(null);
  const canvasRef = externalRef || internalRef;

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

    // Background color
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

    // Grid
    if (state.gridEnabled) {
      drawGrid(ctx, canvasSize.width, canvasSize.height, state.gridSpacing, zoom, pan);
    }

    // Background image
    if (state.backgroundImage) {
      drawBackgroundImage(ctx, state.backgroundImage, state.backgroundOpacity, zoom, pan);
    }

    // Calibration line
    if (state.calibrationPoints.length > 0) {
      drawCalibrationLine(ctx, state.calibrationPoints, zoom, pan);
    }

    // Building contour
    drawContour(ctx, state.contour, state.contourDrawing, mouseWorldPos, zoom, pan);

    // Walls
    drawWalls(ctx, state.walls, state.selectedElementType === 'wall' ? state.selectedElementId : null, zoom, pan);

    // Wall drawing preview
    if (state.wallDrawing && state.wallDrawing.points.length > 0 && mouseWorldPos) {
      drawWallPreview(ctx, state.wallDrawing.points, mouseWorldPos, state.selectedMaterial, zoom, pan);
    }

    // Access points
    drawAccessPoints(
      ctx,
      state.accessPoints,
      state.selectedElementType === 'ap' ? state.selectedElementId : null,
      zoom,
      pan
    );

    // Optimization preview
    if (optPreview?.positions) {
      drawOptimizationPreview(ctx, optPreview.positions, optPreview.model, zoom, pan);
    }
  }, [state, zoom, pan, canvasSize, mouseWorldPos, canvasRef, optPreview]);

  useEffect(() => {
    const frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0"
      style={{ width: canvasSize.width, height: canvasSize.height }}
    />
  );
}
