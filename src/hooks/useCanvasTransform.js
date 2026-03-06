import { useState, useCallback, useRef } from 'react';

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 5;

export function useCanvasTransform() {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const panOrigin = useRef({ x: 0, y: 0 });

  const screenToWorld = useCallback(
    (sx, sy) => ({
      x: (sx - pan.x) / zoom,
      y: (sy - pan.y) / zoom,
    }),
    [zoom, pan]
  );

  const worldToScreen = useCallback(
    (wx, wy) => ({
      x: wx * zoom + pan.x,
      y: wy * zoom + pan.y,
    }),
    [zoom, pan]
  );

  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * delta));
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      // Zoom toward cursor
      const scale = newZoom / zoom;
      setPan((prev) => ({
        x: mx - (mx - prev.x) * scale,
        y: my - (my - prev.y) * scale,
      }));
      setZoom(newZoom);
    },
    [zoom]
  );

  const startPan = useCallback(
    (e) => {
      isPanning.current = true;
      panStart.current = { x: e.clientX, y: e.clientY };
      panOrigin.current = { ...pan };
    },
    [pan]
  );

  const movePan = useCallback((e) => {
    if (!isPanning.current) return;
    setPan({
      x: panOrigin.current.x + (e.clientX - panStart.current.x),
      y: panOrigin.current.y + (e.clientY - panStart.current.y),
    });
  }, []);

  const endPan = useCallback(() => {
    isPanning.current = false;
  }, []);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  return {
    zoom,
    pan,
    screenToWorld,
    worldToScreen,
    handleWheel,
    startPan,
    movePan,
    endPan,
    isPanning,
    resetView,
  };
}
