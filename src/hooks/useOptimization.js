import { useRef, useState, useCallback } from 'react';

export function useOptimization() {
  const workerRef = useRef(null);
  const [optState, setOptState] = useState({
    running: false,
    progress: 0,
    currentN: 0,
    coverage: 0,
    previewPositions: null,
    previewModel: null,
    result: null,
  });

  const stop = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.postMessage({ type: 'STOP' });
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setOptState((s) => ({ ...s, running: false }));
  }, []);

  const run = useCallback((params) => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }
    setOptState({
      running: true,
      progress: 0,
      currentN: 1,
      coverage: 0,
      previewPositions: null,
      previewModel: params.model,
      result: null,
    });

    const worker = new Worker(new URL('../utils/optimizationWorker.js', import.meta.url), { type: 'module' });
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const msg = e.data;
      if (msg.type === 'PROGRESS') {
        setOptState((s) => ({
          ...s,
          progress: msg.progress,
          currentN: msg.n,
          coverage: msg.coverage,
          previewPositions: msg.positions,
        }));
      } else if (msg.type === 'RESULT') {
        worker.terminate();
        workerRef.current = null;
        setOptState((s) => ({
          ...s,
          running: false,
          progress: 100,
          currentN: msg.n,
          coverage: msg.coverage,
          previewPositions: msg.positions,
          result: msg,
        }));
      }
    };

    worker.onerror = (err) => {
      console.error('Optimization worker error:', err);
      worker.terminate();
      workerRef.current = null;
      setOptState((s) => ({ ...s, running: false }));
    };

    worker.postMessage(params);
  }, []);

  const applyResult = useCallback((dispatch, positions, modelId, frequency) => {
    for (const pos of positions) {
      dispatch({
        type: 'ADD_AP',
        payload: { modelId, x: pos.x, y: pos.y, frequency, txPowerOffset: 0, enabled: true },
      });
    }
    setOptState((s) => ({ ...s, result: null, previewPositions: null }));
  }, []);

  return { optState, runOptimization: run, stopOptimization: stop, applyOptResult: applyResult };
}
