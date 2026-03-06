import { useRef, useCallback, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import CanvasArea from './components/layout/CanvasArea';
import { useHistory } from './hooks/useHistory';
import { useCanvasTransform } from './hooks/useCanvasTransform';
import { useOptimization } from './hooks/useOptimization';
import { reducer } from './state/reducer';
import { initialState } from './state/initialState';
import { TOOLS } from './constants/tools';
import { runSimulation } from './utils/simulation';
import { exportToPng } from './utils/exportPng';

function App() {
  const { state, dispatch, undo, redo, canUndo, canRedo } = useHistory(reducer, initialState);
  const transform = useCanvasTransform();
  const { optState, runOptimization, stopOptimization, applyOptResult } = useOptimization();
  const mainCanvasRef = useRef(null);
  const heatmapCanvasRef = useRef(null);
  const autoRecalcTimerRef = useRef(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if (e.ctrlKey && e.key === 'y') {
        e.preventDefault();
        redo();
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'v':
          dispatch({ type: 'SET_TOOL', payload: TOOLS.SELECT });
          break;
        case 'w':
          dispatch({ type: 'SET_TOOL', payload: TOOLS.WALL });
          break;
        case 'a':
          dispatch({ type: 'SET_TOOL', payload: TOOLS.AP });
          break;
        case 'c':
          dispatch({ type: 'SET_TOOL', payload: TOOLS.CONTOUR });
          break;
        case 'delete':
          if (state.selectedElementType === 'wall') {
            dispatch({ type: 'DELETE_WALL', payload: state.selectedElementId });
          } else if (state.selectedElementType === 'ap') {
            dispatch({ type: 'DELETE_AP', payload: state.selectedElementId });
          }
          break;
        case 'escape':
          dispatch({ type: 'DESELECT' });
          if (state.wallDrawing) {
            dispatch({ type: 'SET_WALL_DRAWING', payload: null });
          }
          if (state.contourDrawing && state.contourDrawing.length > 0) {
            dispatch({ type: 'SET_CONTOUR_DRAWING', payload: [] });
          }
          if (state.calibrationPoints.length > 0) {
            dispatch({ type: 'SET_CALIBRATION_POINTS', payload: [] });
            dispatch({ type: 'SET_TOOL', payload: TOOLS.SELECT });
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [state, dispatch, undo, redo]);

  // Auto-recalc simulation
  useEffect(() => {
    if (
      !state.autoRecalc ||
      !state.scale ||
      state.accessPoints.filter((a) => a.enabled !== false).length === 0
    ) {
      return;
    }

    if (autoRecalcTimerRef.current) {
      clearTimeout(autoRecalcTimerRef.current);
    }

    autoRecalcTimerRef.current = setTimeout(() => {
      handleRunSimulation();
    }, 500);

    return () => {
      if (autoRecalcTimerRef.current) {
        clearTimeout(autoRecalcTimerRef.current);
      }
    };
  }, [state.walls, state.accessPoints, state.scale, state.autoRecalc]);

  const handleRunSimulation = useCallback(() => {
    if (!state.scale || state.simulationRunning) return;

    const activeAPs = state.accessPoints.filter((a) => a.enabled !== false);
    if (activeAPs.length === 0) return;

    dispatch({ type: 'SET_SIMULATION_RUNNING', payload: true });
    dispatch({ type: 'SET_SIMULATION_PROGRESS', payload: 0 });

    const canvas = mainCanvasRef.current;
    if (!canvas) return;

    runSimulation(
      state.walls,
      state.accessPoints,
      state.scale.pixelsPerMeter,
      canvas.width,
      canvas.height,
      transform.zoom,
      transform.pan,
      (progress) => dispatch({ type: 'SET_SIMULATION_PROGRESS', payload: progress }),
      state.contour
    ).then((result) => {
      dispatch({ type: 'SET_HEATMAP_DATA', payload: result });
    });
  }, [state, dispatch, transform.zoom, transform.pan]);

  const handleExportPng = useCallback(() => {
    const mainCanvas = mainCanvasRef.current;
    const container = mainCanvas?.parentElement;
    const heatmapCanvas = container?.querySelectorAll('canvas')[1] || null;
    exportToPng(mainCanvas, heatmapCanvas, state.heatmapOpacity);
  }, [state.heatmapOpacity]);

  const optPreview =
    optState.previewPositions
      ? { positions: optState.previewPositions, model: optState.previewModel }
      : null;

  return (
    <div className="flex h-full w-full">
      <Sidebar
        state={state}
        dispatch={dispatch}
        onRunSimulation={handleRunSimulation}
        onExportPng={handleExportPng}
        onResetView={transform.resetView}
        undo={undo}
        redo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        optState={optState}
        onRunOptimization={runOptimization}
        onStopOptimization={stopOptimization}
        onApplyOptResult={(positions, modelId, frequency) =>
          applyOptResult(dispatch, positions, modelId, frequency)
        }
      />
      <CanvasArea
        state={state}
        dispatch={dispatch}
        zoom={transform.zoom}
        pan={transform.pan}
        screenToWorld={transform.screenToWorld}
        worldToScreen={transform.worldToScreen}
        handleWheel={transform.handleWheel}
        startPan={transform.startPan}
        movePan={transform.movePan}
        endPan={transform.endPan}
        isPanning={transform.isPanning}
        mainCanvasRef={mainCanvasRef}
        heatmapCanvasRef={heatmapCanvasRef}
        optPreview={optPreview}
      />
    </div>
  );
}

export default App;
