import { Trash2 } from 'lucide-react';
import { MATERIALS } from '../../constants/materials';
import { distance } from '../../utils/geometry';

export default function WallProperties({ wall, scale, dispatch }) {
  if (!wall) return null;

  const material = MATERIALS[wall.material] || MATERIALS.plaster;
  const lengthPx = distance(wall.p1, wall.p2);
  const lengthM = scale ? (lengthPx / scale.pixelsPerMeter).toFixed(2) : null;

  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Propriétés du mur</div>

      <label className="text-xs text-gray-600 block mb-1">Matériau</label>
      <select
        value={wall.material}
        onChange={(e) =>
          dispatch({
            type: 'UPDATE_WALL',
            payload: {
              id: wall.id,
              changes: {
                material: e.target.value,
                thickness: MATERIALS[e.target.value].thickness,
              },
            },
          })
        }
        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs mb-2"
      >
        {Object.entries(MATERIALS).map(([key, mat]) => (
          <option key={key} value={key}>
            {mat.name} ({mat.attenuation} dB)
          </option>
        ))}
      </select>

      <label className="text-xs text-gray-600 block mb-1">Épaisseur (cm)</label>
      <input
        type="number"
        min="0.1"
        step="0.5"
        value={wall.thickness}
        onChange={(e) =>
          dispatch({
            type: 'UPDATE_WALL',
            payload: { id: wall.id, changes: { thickness: parseFloat(e.target.value) || 1 } },
          })
        }
        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs mb-2"
      />

      <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
        <span>Atténuation : {material.attenuation} dB</span>
        {lengthM && <span>Longueur : {lengthM}m</span>}
      </div>

      <div
        className="w-full h-2 rounded mb-2"
        style={{ backgroundColor: material.color }}
      />

      <button
        onClick={() => dispatch({ type: 'DELETE_WALL', payload: wall.id })}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-red-50 text-red-700 rounded text-xs font-medium hover:bg-red-100 w-full justify-center"
      >
        <Trash2 size={14} />
        Supprimer le mur
      </button>
    </div>
  );
}
