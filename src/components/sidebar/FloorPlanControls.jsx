import { useRef, useState } from 'react';
import { Upload, Trash2, Ruler, RotateCcw, RotateCw } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { TOOLS } from '../../constants/tools';
import { distance } from '../../utils/geometry';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

const PDF_SCALE = 2;
const PAGE_GAP = 20; // px between pages on the composite canvas

export default function FloorPlanControls({ state, dispatch }) {
  const fileInputRef = useRef(null);
  const [calibrationDistance, setCalibrationDistance] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);

  const loadImageFromDataUrl = (dataUrl) => {
    const img = new Image();
    img.onload = () => {
      dispatch({
        type: 'SET_BACKGROUND_IMAGE',
        payload: { dataUrl, img, x: 0, y: 0, width: img.width, height: img.height, scaleX: 1, scaleY: 1, rotation: 0 },
      });
    };
    img.src = dataUrl;
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';

    if (file.type === 'application/pdf') {
      setPdfLoading(true);
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const numPages = pdf.numPages;

        // Render every page to an offscreen canvas
        const pageCanvases = [];
        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: PDF_SCALE });
          const c = document.createElement('canvas');
          c.width = viewport.width;
          c.height = viewport.height;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          pageCanvases.push(c);
        }

        // Composite: pages side by side with a gap
        const totalWidth =
          pageCanvases.reduce((s, c) => s + c.width, 0) + PAGE_GAP * (numPages - 1);
        const maxHeight = Math.max(...pageCanvases.map((c) => c.height));

        const composite = document.createElement('canvas');
        composite.width = totalWidth;
        composite.height = maxHeight;
        const compCtx = composite.getContext('2d');
        compCtx.fillStyle = '#ffffff';
        compCtx.fillRect(0, 0, totalWidth, maxHeight);

        let offsetX = 0;
        for (const pc of pageCanvases) {
          compCtx.drawImage(pc, offsetX, 0);
          offsetX += pc.width + PAGE_GAP;
        }

        loadImageFromDataUrl(composite.toDataURL('image/png'));
      } catch (err) {
        alert('Erreur lors du chargement du PDF : ' + err.message);
      } finally {
        setPdfLoading(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => loadImageFromDataUrl(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleRotate = (delta) => {
    const current = state.backgroundImage?.rotation ?? 0;
    dispatch({
      type: 'UPDATE_BACKGROUND_POSITION',
      payload: { rotation: (current + delta + 360) % 360 },
    });
  };

  const handleCalibrate = () => {
    const dist = parseFloat(calibrationDistance);
    if (isNaN(dist) || dist <= 0 || state.calibrationPoints.length < 2) return;

    const pixelDist = distance(state.calibrationPoints[0], state.calibrationPoints[1]);
    dispatch({
      type: 'SET_SCALE',
      payload: { pixelsPerMeter: pixelDist / dist },
    });
    dispatch({ type: 'SET_CALIBRATION_POINTS', payload: [] });
    dispatch({ type: 'SET_TOOL', payload: TOOLS.SELECT });
    setCalibrationDistance('');
  };

  return (
    <div className="mb-4">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Plan de fond</div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,application/pdf,.pdf"
        className="hidden"
        onChange={handleImport}
      />

      <div className="flex gap-1 mb-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={pdfLoading}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-blue-50 text-blue-700 rounded text-xs font-medium hover:bg-blue-100 disabled:opacity-60"
        >
          <Upload size={14} />
          {pdfLoading ? 'Chargement PDF...' : 'Importer un plan'}
        </button>

        {state.backgroundImage && (
          <button
            onClick={() => dispatch({ type: 'REMOVE_BACKGROUND_IMAGE' })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-red-50 text-red-700 rounded text-xs font-medium hover:bg-red-100"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {state.backgroundImage && (
        <>
          <div className="mb-2">
            <label className="text-xs text-gray-600 block mb-1">
              Opacité : {Math.round(state.backgroundOpacity * 100)}%
            </label>
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={state.backgroundOpacity}
              onChange={(e) =>
                dispatch({ type: 'SET_BACKGROUND_OPACITY', payload: parseFloat(e.target.value) })
              }
              className="w-full h-1.5 accent-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 mb-2">
            <span className="text-[10px] text-gray-500 mr-auto">
              Rotation : {state.backgroundImage.rotation ?? 0}°
            </span>
            <button
              onClick={() => handleRotate(-45)}
              className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px] hover:bg-gray-200"
              title="Tourner de -45°"
            >
              <RotateCcw size={11} /> -45°
            </button>
            <button
              onClick={() => handleRotate(45)}
              className="flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded text-[10px] hover:bg-gray-200"
              title="Tourner de +45°"
            >
              <RotateCw size={11} /> +45°
            </button>
          </div>
        </>
      )}

      {/* Calibration */}
      <div className="border-t border-gray-200 pt-2 mt-2">
        <div className="text-xs text-gray-600 mb-1">Calibration de l'échelle</div>
        {state.activeTool === TOOLS.CALIBRATE ? (
          <div className="text-xs text-blue-600 mb-2">
            {state.calibrationPoints.length === 0
              ? 'Cliquez le premier point...'
              : state.calibrationPoints.length === 1
              ? 'Cliquez le second point...'
              : 'Entrez la distance réelle :'}
          </div>
        ) : (
          <button
            onClick={() => {
              dispatch({ type: 'SET_CALIBRATION_POINTS', payload: [] });
              dispatch({ type: 'SET_TOOL', payload: TOOLS.CALIBRATE });
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-orange-50 text-orange-700 rounded text-xs font-medium hover:bg-orange-100 mb-2"
          >
            <Ruler size={14} />
            Calibrer l'échelle
          </button>
        )}

        {state.calibrationPoints.length === 2 && (
          <div className="flex gap-1">
            <input
              type="number"
              min="0.1"
              step="0.1"
              placeholder="Distance (m)"
              value={calibrationDistance}
              onChange={(e) => setCalibrationDistance(e.target.value)}
              className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleCalibrate()}
            />
            <button
              onClick={handleCalibrate}
              className="px-2.5 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700"
            >
              OK
            </button>
          </div>
        )}

        {state.scale && (
          <div className="text-xs text-green-700 mt-1">
            Échelle : 1m = {Math.round(state.scale.pixelsPerMeter)}px
          </div>
        )}
      </div>
    </div>
  );
}
