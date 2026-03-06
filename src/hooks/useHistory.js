import { useReducer, useCallback, useRef } from 'react';

const MAX_HISTORY = 30;

export function useHistory(reducerFn, initialState) {
  const [state, baseDispatch] = useReducer(reducerFn, initialState);
  const history = useRef([JSON.parse(JSON.stringify(initialState))]);
  const historyIndex = useRef(0);

  const trackingActions = useRef(new Set([
    'ADD_WALL', 'UPDATE_WALL', 'DELETE_WALL', 'MOVE_WALL_POINT',
    'ADD_AP', 'UPDATE_AP', 'DELETE_AP', 'MOVE_AP', 'TOGGLE_AP',
    'SET_SCALE', 'REMOVE_BACKGROUND_IMAGE',
  ]));

  const getSnapshot = useCallback((s) => {
    return {
      walls: JSON.parse(JSON.stringify(s.walls)),
      accessPoints: JSON.parse(JSON.stringify(s.accessPoints)),
      scale: s.scale ? { ...s.scale } : null,
      nextWallId: s.nextWallId,
      nextAPId: s.nextAPId,
    };
  }, []);

  const dispatch = useCallback(
    (action) => {
      baseDispatch(action);

      if (trackingActions.current.has(action.type)) {
        // We need the next state, so we compute it manually
        const nextState = reducerFn(state, action);
        const snapshot = getSnapshot(nextState);

        // Truncate redo history
        history.current = history.current.slice(0, historyIndex.current + 1);
        history.current.push(snapshot);

        if (history.current.length > MAX_HISTORY) {
          history.current.shift();
        } else {
          historyIndex.current++;
        }
      }
    },
    [state, reducerFn, getSnapshot]
  );

  const undo = useCallback(() => {
    if (historyIndex.current > 0) {
      historyIndex.current--;
      const snapshot = history.current[historyIndex.current];
      baseDispatch({ type: 'LOAD_PROJECT', payload: { ...state, ...JSON.parse(JSON.stringify(snapshot)) } });
    }
  }, [state]);

  const redo = useCallback(() => {
    if (historyIndex.current < history.current.length - 1) {
      historyIndex.current++;
      const snapshot = history.current[historyIndex.current];
      baseDispatch({ type: 'LOAD_PROJECT', payload: { ...state, ...JSON.parse(JSON.stringify(snapshot)) } });
    }
  }, [state]);

  const canUndo = historyIndex.current > 0;
  const canRedo = historyIndex.current < history.current.length - 1;

  return { state, dispatch, undo, redo, canUndo, canRedo };
}
