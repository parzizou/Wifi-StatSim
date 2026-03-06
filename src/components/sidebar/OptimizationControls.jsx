import { useState, useMemo } from 'react';
import { Play, Square, Check } from 'lucide-react';
import { AP_CATALOG } from '../../constants/accessPoints';

const THRESHOLDS = [
  { value: -50, label: '-50 dBm — Excellente' },
  { value: -60, label: '-60 dBm — Bonne' },
  { value: -67, label: '-67 dBm — Correcte' },
  { value: -70, label: '-70 dBm — Moyenne' },
  { value: -80, label: '-80 dBm — Faible' },
];

export default function OptimizationControls({ state, dispatch, optState, onRun, onStop, onApply }) {
  const [modelId, setModelId] = useState(Object.keys(AP_CATALOG)[0]);
  const [frequency, setFrequency] = useState('2.4');
  const [threshold, setThreshold] = useState(-67);
  const [targetCoverage, setTargetCoverage] = useState(90);
  const [maxAPs, setMaxAPs] = useState(5);

  const allModels = useMemo(() => {
    return [...Object.values(AP_CATALOG), ...Object.values(state.customAPModels ?? {})];
  }, [state.customAPModels]);

  const selectedModel = useMemo(() => {
    return AP_CATALOG[modelId] ?? state.customAPModels?.[modelId] ?? null;
  }, [modelId, state.customAPModels]);

  const availableFreqs = selectedModel?.frequencies ?? ['2.4'];

  const handleModelChange = (id) => {
    setModelId(id);
    const m = AP_CATALOG[id] ?? state.customAPModels?.[id];
    if (m && !m.frequencies.includes(frequency)) {
      setFrequency(m.frequencies[0]);
    }
  };

  const handleRun = () => {
    if (!state.scale || !selectedModel) return;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    // Use contour bounds if available, otherwise walls
    const contour = state.contour ?? [];
    if (contour.length >= 3) {
      for (const pt of contour) {
        minX = Math.min(minX, pt.x);
        minY = Math.min(minY, pt.y);
        maxX = Math.max(maxX, pt.x);
        maxY = Math.max(maxY, pt.y);
      }
    } else {
      for (const wall of state.walls) {
        minX = Math.min(minX, wall.p1.x, wall.p2.x);
        minY = Math.min(minY, wall.p1.y, wall.p2.y);
        maxX = Math.max(maxX, wall.p1.x, wall.p2.x);
        maxY = Math.max(maxY, wall.p1.y, wall.p2.y);
      }
    }
    if (!isFinite(minX)) {
      const half = 10 * state.scale.pixelsPerMeter;
      minX = -half; minY = -half; maxX = half; maxY = half;
    }
    const pad = 20;
    const bounds = { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };

    onRun({
      walls: state.walls,
      pixelsPerMeter: state.scale.pixelsPerMeter,
      bounds,
      model: selectedModel,
      frequency,
      targetCoverage: targetCoverage / 100,
      signalThreshold: threshold,
      maxAPs,
      contour,
    });
  };

  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Optimisation</div>

      <div className="mb-2">
        <label className="text-[10px] text-gray-500">Modèle de borne</label>
        <select
          value={modelId}
          onChange={(e) => handleModelChange(e.target.value)}
          className="w-full mt-0.5 text-xs border border-gray-200 rounded px-1.5 py-1 bg-white"
        >
          {allModels.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      <div className="mb-2">
        <label className="text-[10px] text-gray-500">Fréquence</label>
        <div className="flex gap-1 mt-0.5">
          {availableFreqs.map((f) => (
            <button
              key={f}
              onClick={() => setFrequency(f)}
              className={`flex-1 py-0.5 text-[10px] rounded border ${
                frequency === f ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              {f} GHz
            </button>
          ))}
        </div>
      </div>

      <div className="mb-2">
        <label className="text-[10px] text-gray-500">Qualité de signal cible</label>
        <select
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="w-full mt-0.5 text-xs border border-gray-200 rounded px-1.5 py-1 bg-white"
        >
          {THRESHOLDS.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      <div className="mb-2">
        <label className="text-[10px] text-gray-500">Couverture cible : {targetCoverage}%</label>
        <input
          type="range"
          min={50}
          max={100}
          step={5}
          value={targetCoverage}
          onChange={(e) => setTargetCoverage(Number(e.target.value))}
          className="w-full mt-0.5 accent-purple-600"
        />
      </div>

      <div className="mb-3">
        <label className="text-[10px] text-gray-500">Nombre max de bornes</label>
        <input
          type="number"
          min={1}
          max={10}
          value={maxAPs}
          onChange={(e) => setMaxAPs(Math.max(1, Math.min(10, Number(e.target.value))))}
          className="w-full mt-0.5 text-xs border border-gray-200 rounded px-1.5 py-1"
        />
      </div>

      {!optState.running ? (
        <button
          onClick={handleRun}
          disabled={!state.scale}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-xs font-medium disabled:opacity-40"
        >
          <Play size={12} /> Lancer l'optimisation
        </button>
      ) : (
        <button
          onClick={onStop}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-medium"
        >
          <Square size={12} /> Arrêter
        </button>
      )}

      {(optState.running || optState.result) && (
        <div className="mt-2">
          <div className="flex justify-between text-[10px] text-gray-500 mb-0.5">
            <span>
              {optState.running ? `Test de ${optState.currentN} borne(s)…` : 'Terminé'}
            </span>
            <span>{Math.round((optState.coverage ?? 0) * 100)}% couverts</span>
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-200"
              style={{ width: `${optState.progress}%` }}
            />
          </div>
        </div>
      )}

      {optState.result && !optState.running && (
        <div className="mt-2 p-2 bg-purple-50 rounded border border-purple-200">
          <div className="text-[10px] text-purple-700 mb-1.5">
            {optState.result.reachedTarget
              ? `Objectif atteint avec ${optState.result.n} borne(s)`
              : `Meilleur résultat : ${optState.result.n} borne(s) — ${Math.round(optState.result.coverage * 100)}% couverts`}
          </div>
          <button
            onClick={() => onApply(optState.result.positions, modelId, frequency)}
            className="w-full flex items-center justify-center gap-1 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded text-[10px] font-medium"
          >
            <Check size={10} /> Appliquer ce placement
          </button>
        </div>
      )}

      {!state.scale && (
        <p className="mt-1 text-[10px] text-amber-600">
          Définissez d'abord une échelle pour lancer l'optimisation.
        </p>
      )}
    </div>
  );
}
