import { useState } from 'react';
import { Plus, ChevronDown, ChevronUp } from 'lucide-react';
import { TOOLS } from '../../constants/tools';

const FREQ_OPTIONS = ['2.4', '5', '6'];

function generateId() {
  return 'custom_' + Math.random().toString(36).slice(2, 9);
}

export default function CustomAPForm({ dispatch }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [standard, setStandard] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [freqs, setFreqs] = useState({ '2.4': true, '5': true, '6': false });
  const [txPower, setTxPower] = useState({ '2.4': 23, '5': 23, '6': 23 });
  const [gain, setGain] = useState({ '2.4': 3, '5': 4, '6': 5 });

  const selectedFreqs = FREQ_OPTIONS.filter((f) => freqs[f]);

  const handleSubmit = () => {
    if (!name.trim() || selectedFreqs.length === 0) return;

    const model = {
      id: generateId(),
      name: name.trim(),
      standard: standard.trim() || 'Custom',
      frequencies: selectedFreqs,
      txPower: Object.fromEntries(selectedFreqs.map((f) => [f, Number(txPower[f]) || 23])),
      antennaGain: Object.fromEntries(selectedFreqs.map((f) => [f, Number(gain[f]) || 3])),
      color,
    };

    dispatch({ type: 'ADD_CUSTOM_AP_MODEL', payload: model });
    dispatch({ type: 'SET_SELECTED_AP_MODEL', payload: model.id });
    dispatch({ type: 'SET_TOOL', payload: TOOLS.AP });

    // Reset form
    setName('');
    setStandard('');
    setColor('#3B82F6');
    setFreqs({ '2.4': true, '5': true, '6': false });
    setTxPower({ '2.4': 23, '5': 23, '6': 23 });
    setGain({ '2.4': 3, '5': 4, '6': 5 });
    setOpen(false);
  };

  return (
    <div className="mb-2">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 text-gray-700 rounded text-xs font-medium hover:bg-gray-200 w-full justify-center"
      >
        <Plus size={12} />
        Nouvelle borne personnalisée
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {open && (
        <div className="mt-2 p-2 border border-gray-200 rounded bg-gray-50 space-y-2">
          {/* Name */}
          <div>
            <label className="text-[10px] text-gray-500 block mb-0.5">Nom *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
              placeholder="Ex: Mon AP custom"
            />
          </div>

          {/* Standard */}
          <div>
            <label className="text-[10px] text-gray-500 block mb-0.5">Standard Wi-Fi</label>
            <input
              type="text"
              value={standard}
              onChange={(e) => setStandard(e.target.value)}
              className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
              placeholder="Ex: Wi-Fi 6 AX1800"
            />
          </div>

          {/* Color */}
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-gray-500">Couleur</label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-8 h-6 border border-gray-300 rounded cursor-pointer p-0"
            />
          </div>

          {/* Frequencies */}
          <div>
            <label className="text-[10px] text-gray-500 block mb-0.5">Fréquences *</label>
            <div className="flex gap-3">
              {FREQ_OPTIONS.map((f) => (
                <label key={f} className="flex items-center gap-1 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={freqs[f]}
                    onChange={(e) => setFreqs((prev) => ({ ...prev, [f]: e.target.checked }))}
                    className="accent-blue-600"
                  />
                  {f} GHz
                </label>
              ))}
            </div>
          </div>

          {/* Per-frequency specs */}
          {selectedFreqs.map((f) => (
            <div key={f} className="border-l-2 border-blue-300 pl-2 space-y-1">
              <div className="text-[10px] font-semibold text-blue-700">{f} GHz</div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-[10px] text-gray-500 block">TX (dBm)</label>
                  <input
                    type="number"
                    value={txPower[f]}
                    onChange={(e) =>
                      setTxPower((prev) => ({ ...prev, [f]: e.target.value }))
                    }
                    className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs"
                    min="0"
                    max="36"
                    step="1"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-[10px] text-gray-500 block">Gain (dBi)</label>
                  <input
                    type="number"
                    value={gain[f]}
                    onChange={(e) =>
                      setGain((prev) => ({ ...prev, [f]: e.target.value }))
                    }
                    className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs"
                    min="0"
                    max="20"
                    step="0.5"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmit}
            disabled={!name.trim() || selectedFreqs.length === 0}
            className="w-full py-1.5 bg-blue-600 text-white rounded text-xs font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Ajouter et sélectionner
          </button>
        </div>
      )}
    </div>
  );
}
