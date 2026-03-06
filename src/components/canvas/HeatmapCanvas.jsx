import { useRef, useEffect } from 'react';
import { generateHeatmapImageData } from '../../utils/heatmap';

export default function HeatmapCanvas({ simResult, canvasSize, zoom, pan, opacity }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = canvasSize.width;
    canvas.height = canvasSize.height;

    if (!simResult) {
      ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
      return;
    }

    const imageData = generateHeatmapImageData(simResult, canvasSize.width, canvasSize.height, zoom, pan);
    if (imageData) {
      ctx.putImageData(imageData, 0, 0);
    }
  }, [simResult, canvasSize, zoom, pan]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 pointer-events-none"
      style={{
        width: canvasSize.width,
        height: canvasSize.height,
        opacity: opacity,
      }}
    />
  );
}
