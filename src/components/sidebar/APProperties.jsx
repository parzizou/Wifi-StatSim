import { Trash2 } from 'lucide-react';
import { AP_CATALOG } from '../../constants/accessPoints';

export default function APProperties({ ap, dispatch }) {
  if (!ap) return null;

  const model = ap.customModel ?? AP_CATALOG[ap.modelId];
  if (!model) return null;

  const nominalTx = model.txPower[ap.frequency] || 20;
  const effectiveTx = nominalTx + (ap.txPowerOffset || 0);

  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Propriétés de la borne</div>

      <div className="flex items-center gap-2 mb-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: model.color }} />
        <span className="text-xs font-medium">{model.name}</span>
      </div>

      <label className="text-xs text-gray-600 block mb-1">Fréquence</label>
      <select
        value={ap.frequency}
        onChange={(e) =>
          dispatch({
            type: 'UPDATE_AP',
            payload: { id: ap.id, changes: { frequency: e.target.value } },
          })
        }
        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs mb-2"
      >
        {model.frequencies.map((f) => (
          <option key={f} value={f}>
            {f} GHz
          </option>
        ))}
      </select>

      <label className="text-xs text-gray-600 block mb-1">
        Puissance TX : {effectiveTx} dBm ({ap.txPowerOffset >= 0 ? '+' : ''}
        {ap.txPowerOffset || 0} dBm)
      </label>
      <input
        type="range"
        min="-6"
        max="3"
        step="1"
        value={ap.txPowerOffset || 0}
        onChange={(e) =>
          dispatch({
            type: 'UPDATE_AP',
            payload: { id: ap.id, changes: { txPowerOffset: parseInt(e.target.value) } },
          })
        }
        className="w-full h-1.5 accent-blue-600 mb-2"
      />

      <div className="text-xs text-gray-500 mb-2">
        Standard : {model.standard}
      </div>

      <button
        onClick={() => dispatch({ type: 'DELETE_AP', payload: ap.id })}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-red-50 text-red-700 rounded text-xs font-medium hover:bg-red-100 w-full justify-center"
      >
        <Trash2 size={14} />
        Supprimer la borne
      </button>
    </div>
  );
}
