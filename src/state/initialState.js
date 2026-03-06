import { TOOLS } from '../constants/tools';

export const initialState = {
  // Floor plan background
  backgroundImage: null,
  backgroundOpacity: 0.7,

  // Scale calibration
  scale: null,
  calibrationPoints: [],

  // Walls
  walls: [],
  nextWallId: 1,

  // Access points
  accessPoints: [],
  nextAPId: 1,

  // Tool state
  activeTool: TOOLS.SELECT,
  selectedMaterial: 'plaster',
  selectedAPModel: 'NWA50AX',
  selectedElementId: null,
  selectedElementType: null,

  // Wall drawing in progress
  wallDrawing: null,

  // Grid
  gridEnabled: false,
  gridSpacing: 20,
  snapToGrid: false,

  // Custom AP models (user-defined, keyed by id)
  customAPModels: {},

  // Building contour polygon (closed)
  contour: [],
  contourDrawing: [],

  // Heatmap
  heatmapData: null,
  heatmapOpacity: 0.6,
  autoRecalc: false,
  simulationRunning: false,
  simulationProgress: 0,
};
