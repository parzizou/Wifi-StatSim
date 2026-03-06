import { useRef } from 'react';
import { Save, FolderOpen, Image } from 'lucide-react';
import { saveProject, loadProject } from '../../utils/serialization';

export default function PersistenceControls({ state, dispatch, onExportPng }) {
  const fileInputRef = useRef(null);

  const handleLoad = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const buildPayload = (data, bgImage) => ({
      walls: data.walls ?? [],
      accessPoints: data.accessPoints ?? [],
      scale: data.scale ?? null,
      gridEnabled: data.gridEnabled ?? false,
      gridSpacing: data.gridSpacing ?? 20,
      snapToGrid: data.snapToGrid ?? false,
      backgroundOpacity: data.backgroundOpacity ?? 0.7,
      nextWallId: data.nextWallId ?? 1,
      nextAPId: data.nextAPId ?? 1,
      backgroundImage: bgImage,
      heatmapData: null,
      simulationRunning: false,
      simulationProgress: 0,
      selectedElementId: null,
      selectedElementType: null,
      wallDrawing: null,
      calibrationPoints: [],
      activeTool: 'SELECT',
      autoRecalc: false,
      heatmapOpacity: data.heatmapOpacity ?? 0.6,
      customAPModels: data.customAPModels ?? {},
      contour: data.contour ?? [],
      contourDrawing: [],
    });

    try {
      const data = await loadProject(file);

      if (data.backgroundImage && data.backgroundImage.dataUrl) {
        const img = new window.Image();
        img.onload = () => {
          dispatch({
            type: 'LOAD_PROJECT',
            payload: buildPayload(data, { ...data.backgroundImage, img }),
          });
        };
        img.onerror = () => {
          dispatch({
            type: 'LOAD_PROJECT',
            payload: buildPayload(data, null),
          });
        };
        img.src = data.backgroundImage.dataUrl;
      } else {
        dispatch({
          type: 'LOAD_PROJECT',
          payload: buildPayload(data, null),
        });
      }
    } catch (err) {
      alert(`Erreur lors du chargement : ${err.message}`);
    }
    e.target.value = '';
  };

  return (
    <div className="mb-4">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Projet</div>
      <div className="flex gap-1 flex-wrap">
        <button
          onClick={() => saveProject(state)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 text-gray-700 rounded text-xs font-medium hover:bg-gray-200"
        >
          <Save size={14} />
          Sauvegarder
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".wifiplan,.json,application/octet-stream,application/json,text/plain"
          className="hidden"
          onChange={handleLoad}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 text-gray-700 rounded text-xs font-medium hover:bg-gray-200"
        >
          <FolderOpen size={14} />
          Ouvrir
        </button>

        <button
          onClick={onExportPng}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 text-gray-700 rounded text-xs font-medium hover:bg-gray-200"
        >
          <Image size={14} />
          Export PNG
        </button>
      </div>
    </div>
  );
}
