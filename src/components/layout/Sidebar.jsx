import { RotateCcw, RotateCw, Maximize, Trash2 } from 'lucide-react';
import PersistenceControls from '../sidebar/PersistenceControls';
import ToolSelector from '../sidebar/ToolSelector';
import FloorPlanControls from '../sidebar/FloorPlanControls';
import MaterialSelector from '../sidebar/MaterialSelector';
import WallProperties from '../sidebar/WallProperties';
import GridSettings from '../sidebar/GridSettings';
import APCatalog from '../sidebar/APCatalog';
import APProperties from '../sidebar/APProperties';
import CustomAPForm from '../sidebar/CustomAPForm';
import PlacedAPList from '../sidebar/PlacedAPList';
import SimulationControls from '../sidebar/SimulationControls';
import OptimizationControls from '../sidebar/OptimizationControls';
import { TOOLS } from '../../constants/tools';

export default function Sidebar({
  state,
  dispatch,
  onRunSimulation,
  onExportPng,
  onResetView,
  undo,
  redo,
  canUndo,
  canRedo,
  optState,
  onRunOptimization,
  onStopOptimization,
  onApplyOptResult,
}) {
  const selectedWall =
    state.selectedElementType === 'wall'
      ? state.walls.find((w) => w.id === state.selectedElementId)
      : null;

  const selectedAP =
    state.selectedElementType === 'ap'
      ? state.accessPoints.find((ap) => ap.id === state.selectedElementId)
      : null;

  return (
    <div className="w-[300px] h-full bg-white border-r border-gray-200 flex flex-col overflow-hidden">
      <div className="p-3 border-b border-gray-200 bg-gray-50">
        <h1 className="text-sm font-bold text-gray-800">WiFi Planner</h1>
        <p className="text-[10px] text-gray-500">Simulation de couverture Wi-Fi</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <PersistenceControls state={state} dispatch={dispatch} onExportPng={onExportPng} />

        {/* Undo/Redo + Reset */}
        <div className="flex gap-1 mb-3">
          <button
            onClick={undo}
            disabled={!canUndo}
            className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 disabled:opacity-30"
            title="Annuler (Ctrl+Z)"
          >
            <RotateCcw size={12} />
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 disabled:opacity-30"
            title="Rétablir (Ctrl+Y)"
          >
            <RotateCw size={12} />
          </button>
          <button
            onClick={onResetView}
            className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs hover:bg-gray-200 ml-auto"
            title="Réinitialiser la vue"
          >
            <Maximize size={12} />
            Reset vue
          </button>
        </div>

        <ToolSelector
          activeTool={state.activeTool}
          onToolChange={(tool) => dispatch({ type: 'SET_TOOL', payload: tool })}
        />

        {state.contour && state.contour.length >= 3 && (
          <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200 flex items-center justify-between">
            <span className="text-[10px] text-blue-700">
              Contour défini ({state.contour.length} points)
            </span>
            <button
              onClick={() => dispatch({ type: 'CLEAR_CONTOUR' })}
              className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] text-red-600 hover:bg-red-50 rounded"
              title="Effacer le contour"
            >
              <Trash2 size={10} /> Effacer
            </button>
          </div>
        )}

        <FloorPlanControls state={state} dispatch={dispatch} />

        {state.activeTool === TOOLS.WALL && (
          <MaterialSelector selectedMaterial={state.selectedMaterial} dispatch={dispatch} />
        )}

        {selectedWall && (
          <WallProperties wall={selectedWall} scale={state.scale} dispatch={dispatch} />
        )}

        {selectedAP && <APProperties ap={selectedAP} dispatch={dispatch} />}

        <APCatalog
          selectedModel={state.selectedAPModel}
          customAPModels={state.customAPModels}
          dispatch={dispatch}
        />
        <CustomAPForm dispatch={dispatch} />

        <PlacedAPList
          accessPoints={state.accessPoints}
          selectedId={state.selectedElementType === 'ap' ? state.selectedElementId : null}
          dispatch={dispatch}
        />

        <GridSettings state={state} dispatch={dispatch} />

        <SimulationControls
          state={state}
          dispatch={dispatch}
          onRunSimulation={onRunSimulation}
        />

        <OptimizationControls
          state={state}
          dispatch={dispatch}
          optState={optState}
          onRun={onRunOptimization}
          onStop={onStopOptimization}
          onApply={onApplyOptResult}
        />
      </div>
    </div>
  );
}
