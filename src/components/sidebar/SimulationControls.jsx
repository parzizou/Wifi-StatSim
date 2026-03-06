import { Play, RefreshCw } from 'lucide-react';

export default function SimulationControls({
  state,
  dispatch,
  onRunSimulation,
}) {
  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Simulation</div>

      <button
        onClick={onRunSimulation}
        disabled={state.simulationRunning || !state.scale || state.accessPoints.filter(a => a.enabled !== false).length === 0}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed mb-2"
      >
        <Play size={16} />
        {state.simulationRunning ? 'Calcul en cours...' : 'Lancer la simulation'}
      </button>

      {state.simulationRunning && (
        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all"
            style={{ width: `${state.simulationProgress}%` }}
          />
        </div>
      )}

      <div className="flex items-center justify-between mb-2">
        <label className="flex items-center gap-1.5 text-xs text-gray-700">
          <RefreshCw size={12} />
          Recalcul auto
        </label>
        <input
          type="checkbox"
          checked={state.autoRecalc}
          onChange={(e) => dispatch({ type: 'SET_AUTO_RECALC', payload: e.target.checked })}
          className="accent-blue-600"
        />
      </div>

      {state.heatmapData && (
        <div>
          <label className="text-xs text-gray-600 block mb-1">
            Opacité heatmap : {Math.round(state.heatmapOpacity * 100)}%
          </label>
          <input
            type="range"
            min="0.3"
            max="0.9"
            step="0.05"
            value={state.heatmapOpacity}
            onChange={(e) =>
              dispatch({ type: 'SET_HEATMAP_OPACITY', payload: parseFloat(e.target.value) })
            }
            className="w-full h-1.5 accent-green-600"
          />
        </div>
      )}

      {!state.scale && (
        <div className="text-[10px] text-orange-600 mt-1">
          Calibrez l'échelle avant de lancer la simulation.
        </div>
      )}
    </div>
  );
}
