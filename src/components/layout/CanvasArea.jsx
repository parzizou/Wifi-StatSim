import { useRef, useState, useCallback, useEffect } from 'react';
import MainCanvas from '../canvas/MainCanvas';
import HeatmapCanvas from '../canvas/HeatmapCanvas';
import HeatmapLegend from '../canvas/HeatmapLegend';
import CoordinateDisplay from '../canvas/CoordinateDisplay';
import ScaleIndicator from '../canvas/ScaleIndicator';
import Tooltip from '../canvas/Tooltip';
import { TOOLS, TOOL_CURSORS } from '../../constants/tools';
import { MATERIALS } from '../../constants/materials';
import {
  findSnapPoint,
  snapToGrid as snapToGridFn,
  findNearestWall,
  findNearestEndpoint,
  findNearestAP,
} from '../../utils/geometry';

export default function CanvasArea({
  state,
  dispatch,
  zoom,
  pan,
  screenToWorld,
  worldToScreen,
  handleWheel,
  startPan,
  movePan,
  endPan,
  isPanning,
  mainCanvasRef,
  heatmapCanvasRef,
  optPreview,
}) {
  const containerRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [mouseWorldPos, setMouseWorldPos] = useState(null);
  const [mouseScreenPos, setMouseScreenPos] = useState(null);
  const [hoveredAP, setHoveredAP] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTarget, setDragTarget] = useState(null);
  const [spaceHeld, setSpaceHeld] = useState(false);

  // Resize observer
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setCanvasSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Space key for panning
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && !e.repeat && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSpaceHeld(true);
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space') setSpaceHeld(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const getWorldPos = useCallback(
    (e) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return null;
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      return screenToWorld(sx, sy);
    },
    [screenToWorld]
  );

  const applySnap = useCallback(
    (pos) => {
      // Snap to wall endpoints first
      const snapPt = findSnapPoint(pos.x, pos.y, state.walls, 10 / zoom);
      if (snapPt) return snapPt;

      // Snap to grid
      if (state.snapToGrid && state.gridEnabled) {
        return snapToGridFn(pos.x, pos.y, state.gridSpacing);
      }
      return pos;
    },
    [state.walls, state.snapToGrid, state.gridEnabled, state.gridSpacing, zoom]
  );

  const handleMouseDown = useCallback(
    (e) => {
      // Middle click, right click, or space+click for panning
      if (e.button === 1 || e.button === 2 || (spaceHeld && e.button === 0)) {
        startPan(e);
        return;
      }

      if (e.button !== 0) return;

      const worldPos = getWorldPos(e);
      if (!worldPos) return;

      const tool = state.activeTool;

      if (tool === TOOLS.SELECT) {
        // Check if clicking an AP
        const nearAP = findNearestAP(worldPos.x, worldPos.y, state.accessPoints, 20 / zoom);
        if (nearAP) {
          dispatch({ type: 'SELECT_ELEMENT', payload: { id: nearAP.id, type: 'ap' } });
          setIsDragging(true);
          setDragTarget({ type: 'ap', id: nearAP.id });
          return;
        }

        // Check if clicking a wall endpoint
        const nearEndpoint = findNearestEndpoint(worldPos.x, worldPos.y, state.walls, 10 / zoom);
        if (nearEndpoint) {
          dispatch({ type: 'SELECT_ELEMENT', payload: { id: nearEndpoint.wallId, type: 'wall' } });
          setIsDragging(true);
          setDragTarget({ type: 'wallEndpoint', point: { ...nearEndpoint.point } });
          return;
        }

        // Check if clicking a wall
        const nearWall = findNearestWall(worldPos.x, worldPos.y, state.walls, 8 / zoom);
        if (nearWall) {
          dispatch({ type: 'SELECT_ELEMENT', payload: { id: nearWall.id, type: 'wall' } });
          return;
        }

        dispatch({ type: 'DESELECT' });
      } else if (tool === TOOLS.WALL) {
        const snapped = applySnap(worldPos);

        if (!state.wallDrawing) {
          dispatch({
            type: 'SET_WALL_DRAWING',
            payload: { points: [snapped] },
          });
        } else {
          // Add wall segment
          const lastPt = state.wallDrawing.points[state.wallDrawing.points.length - 1];
          dispatch({
            type: 'ADD_WALL',
            payload: {
              p1: { ...lastPt },
              p2: { ...snapped },
              material: state.selectedMaterial,
              thickness: MATERIALS[state.selectedMaterial].thickness,
            },
          });
          dispatch({
            type: 'SET_WALL_DRAWING',
            payload: { points: [...state.wallDrawing.points, snapped] },
          });
        }
      } else if (tool === TOOLS.AP) {
        const model = state.selectedAPModel;
        dispatch({
          type: 'ADD_AP',
          payload: {
            modelId: model,
            x: worldPos.x,
            y: worldPos.y,
            frequency: '2.4',
            txPowerOffset: 0,
            enabled: true,
          },
        });
      } else if (tool === TOOLS.DELETE) {
        const nearAP = findNearestAP(worldPos.x, worldPos.y, state.accessPoints, 20 / zoom);
        if (nearAP) {
          dispatch({ type: 'DELETE_AP', payload: nearAP.id });
          return;
        }
        const nearWall = findNearestWall(worldPos.x, worldPos.y, state.walls, 8 / zoom);
        if (nearWall) {
          dispatch({ type: 'DELETE_WALL', payload: nearWall.id });
        }
      } else if (tool === TOOLS.CONTOUR) {
        const drawing = state.contourDrawing || [];
        // Close polygon if clicking near first point
        if (drawing.length >= 3) {
          const first = drawing[0];
          const dist = Math.hypot(worldPos.x - first.x, worldPos.y - first.y);
          if (dist < 15 / zoom) {
            dispatch({ type: 'SET_CONTOUR', payload: [...drawing] });
            return;
          }
        }
        dispatch({ type: 'SET_CONTOUR_DRAWING', payload: [...drawing, worldPos] });
      } else if (tool === TOOLS.CALIBRATE) {
        if (state.calibrationPoints.length < 2) {
          dispatch({
            type: 'SET_CALIBRATION_POINTS',
            payload: [...state.calibrationPoints, worldPos],
          });
        }
      }
    },
    [state, dispatch, getWorldPos, applySnap, zoom, spaceHeld, startPan]
  );

  const handleMouseMove = useCallback(
    (e) => {
      const worldPos = getWorldPos(e);
      setMouseWorldPos(worldPos);
      setMouseScreenPos({ x: e.clientX - (containerRef.current?.getBoundingClientRect().left || 0), y: e.clientY - (containerRef.current?.getBoundingClientRect().top || 0) });

      if (isPanning.current) {
        movePan(e);
        return;
      }

      if (isDragging && dragTarget && worldPos) {
        if (dragTarget.type === 'ap') {
          dispatch({ type: 'MOVE_AP', payload: { id: dragTarget.id, x: worldPos.x, y: worldPos.y } });
        } else if (dragTarget.type === 'wallEndpoint') {
          const snapped = applySnap(worldPos);
          dispatch({
            type: 'MOVE_WALL_POINT',
            payload: { originalPoint: dragTarget.point, newPoint: snapped },
          });
          setDragTarget({ ...dragTarget, point: { ...snapped } });
        }
        return;
      }

      // Hover detection for tooltips
      if (worldPos) {
        const nearAP = findNearestAP(worldPos.x, worldPos.y, state.accessPoints, 20 / zoom);
        setHoveredAP(nearAP);
      }
    },
    [getWorldPos, isPanning, movePan, isDragging, dragTarget, dispatch, applySnap, state.accessPoints, zoom]
  );

  const handleMouseUp = useCallback(() => {
    endPan();
    setIsDragging(false);
    setDragTarget(null);
  }, [endPan]);

  const handleDoubleClick = useCallback(() => {
    // End wall drawing
    if (state.activeTool === TOOLS.WALL && state.wallDrawing) {
      dispatch({ type: 'SET_WALL_DRAWING', payload: null });
    }
    // Close contour polygon
    if (state.activeTool === TOOLS.CONTOUR && state.contourDrawing && state.contourDrawing.length >= 3) {
      dispatch({ type: 'SET_CONTOUR', payload: [...state.contourDrawing] });
    }
  }, [state.activeTool, state.wallDrawing, state.contourDrawing, dispatch]);

  const cursor = spaceHeld || isPanning.current ? 'grab' : TOOL_CURSORS[state.activeTool] || 'default';

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden bg-gray-100"
      style={{ cursor }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <MainCanvas
        state={state}
        zoom={zoom}
        pan={pan}
        canvasSize={canvasSize}
        mouseWorldPos={mouseWorldPos}
        canvasRef={mainCanvasRef}
        optPreview={optPreview}
      />

      <HeatmapCanvas
        simResult={state.heatmapData}
        canvasSize={canvasSize}
        zoom={zoom}
        pan={pan}
        opacity={state.heatmapOpacity}
      />

      <ScaleIndicator scale={state.scale} />
      <CoordinateDisplay mouseWorldPos={mouseWorldPos} scale={state.scale} zoom={zoom} />
      <HeatmapLegend visible={!!state.heatmapData} />

      {hoveredAP && !isDragging && mouseScreenPos && (
        <Tooltip ap={hoveredAP} position={mouseScreenPos} />
      )}
    </div>
  );
}
