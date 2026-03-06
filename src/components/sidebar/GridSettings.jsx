import { Grid3x3 } from 'lucide-react';

export default function GridSettings({ state, dispatch }) {
  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Grille</div>

      <div className="flex items-center justify-between mb-2">
        <label className="flex items-center gap-1.5 text-xs text-gray-700">
          <Grid3x3 size={14} />
          Afficher la grille
        </label>
        <input
          type="checkbox"
          checked={state.gridEnabled}
          onChange={(e) => dispatch({ type: 'SET_GRID_ENABLED', payload: e.target.checked })}
          className="accent-blue-600"
        />
      </div>

      {state.gridEnabled && (
        <>
          <label className="text-xs text-gray-600 block mb-1">Espacement (px)</label>
          <input
            type="number"
            min="5"
            max="100"
            value={state.gridSpacing}
            onChange={(e) =>
              dispatch({ type: 'SET_GRID_SPACING', payload: parseInt(e.target.value) || 20 })
            }
            className="w-full px-2 py-1 border border-gray-300 rounded text-xs mb-2"
          />

          <div className="flex items-center justify-between">
            <label className="text-xs text-gray-700">Snap to grid</label>
            <input
              type="checkbox"
              checked={state.snapToGrid}
              onChange={(e) => dispatch({ type: 'SET_SNAP_TO_GRID', payload: e.target.checked })}
              className="accent-blue-600"
            />
          </div>
        </>
      )}
    </div>
  );
}
