import { ACTIONS } from './actions';
import { AP_CATALOG } from '../constants/accessPoints';

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_TOOL:
      return { ...state, activeTool: action.payload, wallDrawing: null };

    case ACTIONS.SET_SELECTED_MATERIAL:
      return { ...state, selectedMaterial: action.payload };

    case ACTIONS.SET_SELECTED_AP_MODEL:
      return { ...state, selectedAPModel: action.payload };

    // Background
    case ACTIONS.SET_BACKGROUND_IMAGE:
      return { ...state, backgroundImage: action.payload };

    case ACTIONS.REMOVE_BACKGROUND_IMAGE:
      return { ...state, backgroundImage: null, scale: null, calibrationPoints: [] };

    case ACTIONS.SET_BACKGROUND_OPACITY:
      return { ...state, backgroundOpacity: action.payload };

    case ACTIONS.UPDATE_BACKGROUND_POSITION:
      return {
        ...state,
        backgroundImage: { ...state.backgroundImage, ...action.payload },
      };

    // Scale
    case ACTIONS.SET_SCALE:
      return { ...state, scale: action.payload };

    case ACTIONS.SET_CALIBRATION_POINTS:
      return { ...state, calibrationPoints: action.payload };

    case ACTIONS.CLEAR_CALIBRATION:
      return { ...state, calibrationPoints: [], scale: null };

    // Walls
    case ACTIONS.ADD_WALL:
      return {
        ...state,
        walls: [...state.walls, { ...action.payload, id: state.nextWallId }],
        nextWallId: state.nextWallId + 1,
      };

    case ACTIONS.UPDATE_WALL:
      return {
        ...state,
        walls: state.walls.map((w) =>
          w.id === action.payload.id ? { ...w, ...action.payload.changes } : w
        ),
      };

    case ACTIONS.DELETE_WALL:
      return {
        ...state,
        walls: state.walls.filter((w) => w.id !== action.payload),
        selectedElementId: state.selectedElementId === action.payload ? null : state.selectedElementId,
        selectedElementType: state.selectedElementId === action.payload ? null : state.selectedElementType,
      };

    case ACTIONS.MOVE_WALL_POINT: {
      const { originalPoint, newPoint } = action.payload;
      return {
        ...state,
        walls: state.walls.map((w) => {
          let changed = false;
          const newW = { ...w };
          if (Math.abs(w.p1.x - originalPoint.x) < 1 && Math.abs(w.p1.y - originalPoint.y) < 1) {
            newW.p1 = { ...newPoint };
            changed = true;
          }
          if (Math.abs(w.p2.x - originalPoint.x) < 1 && Math.abs(w.p2.y - originalPoint.y) < 1) {
            newW.p2 = { ...newPoint };
            changed = true;
          }
          return changed ? newW : w;
        }),
      };
    }

    case ACTIONS.SET_WALL_DRAWING:
      return { ...state, wallDrawing: action.payload };

    // Access points
    case ACTIONS.ADD_AP: {
      const customModel = state.customAPModels?.[action.payload.modelId] ?? null;
      return {
        ...state,
        accessPoints: [
          ...state.accessPoints,
          {
            ...action.payload,
            id: state.nextAPId,
            ...(customModel ? { customModel } : {}),
          },
        ],
        nextAPId: state.nextAPId + 1,
      };
    }

    case ACTIONS.UPDATE_AP:
      return {
        ...state,
        accessPoints: state.accessPoints.map((ap) =>
          ap.id === action.payload.id ? { ...ap, ...action.payload.changes } : ap
        ),
      };

    case ACTIONS.DELETE_AP:
      return {
        ...state,
        accessPoints: state.accessPoints.filter((ap) => ap.id !== action.payload),
        selectedElementId: state.selectedElementId === action.payload ? null : state.selectedElementId,
        selectedElementType: state.selectedElementId === action.payload ? null : state.selectedElementType,
      };

    case ACTIONS.MOVE_AP:
      return {
        ...state,
        accessPoints: state.accessPoints.map((ap) =>
          ap.id === action.payload.id ? { ...ap, x: action.payload.x, y: action.payload.y } : ap
        ),
      };

    case ACTIONS.TOGGLE_AP:
      return {
        ...state,
        accessPoints: state.accessPoints.map((ap) =>
          ap.id === action.payload ? { ...ap, enabled: !ap.enabled } : ap
        ),
      };

    case ACTIONS.SET_ALL_AP_FREQUENCY: {
      const freq = action.payload;
      return {
        ...state,
        accessPoints: state.accessPoints.map((ap) => {
          const model = ap.customModel ?? AP_CATALOG[ap.modelId];
          if (!model || !model.frequencies.includes(freq)) return ap;
          return { ...ap, frequency: freq };
        }),
      };
    }

    // Selection
    case ACTIONS.SELECT_ELEMENT:
      return {
        ...state,
        selectedElementId: action.payload.id,
        selectedElementType: action.payload.type,
      };

    case ACTIONS.DESELECT:
      return { ...state, selectedElementId: null, selectedElementType: null };

    // Grid
    case ACTIONS.SET_GRID_ENABLED:
      return { ...state, gridEnabled: action.payload };

    case ACTIONS.SET_GRID_SPACING:
      return { ...state, gridSpacing: action.payload };

    case ACTIONS.SET_SNAP_TO_GRID:
      return { ...state, snapToGrid: action.payload };

    // Heatmap
    case ACTIONS.SET_HEATMAP_DATA:
      return { ...state, heatmapData: action.payload, simulationRunning: false, simulationProgress: 100 };

    case ACTIONS.SET_HEATMAP_OPACITY:
      return { ...state, heatmapOpacity: action.payload };

    case ACTIONS.SET_AUTO_RECALC:
      return { ...state, autoRecalc: action.payload };

    case ACTIONS.SET_SIMULATION_RUNNING:
      return { ...state, simulationRunning: action.payload };

    case ACTIONS.SET_SIMULATION_PROGRESS:
      return { ...state, simulationProgress: action.payload };

    // Custom AP models
    case ACTIONS.ADD_CUSTOM_AP_MODEL: {
      const model = action.payload;
      return {
        ...state,
        customAPModels: { ...state.customAPModels, [model.id]: model },
      };
    }

    case ACTIONS.DELETE_CUSTOM_AP_MODEL: {
      const { [action.payload]: _removed, ...rest } = state.customAPModels;
      return { ...state, customAPModels: rest };
    }

    // Contour
    case ACTIONS.SET_CONTOUR:
      return { ...state, contour: action.payload, contourDrawing: [] };

    case ACTIONS.CLEAR_CONTOUR:
      return { ...state, contour: [], contourDrawing: [] };

    case ACTIONS.SET_CONTOUR_DRAWING:
      return { ...state, contourDrawing: action.payload };

    // Persistence
    case ACTIONS.LOAD_PROJECT:
      return { ...action.payload };

    default:
      return state;
  }
}
