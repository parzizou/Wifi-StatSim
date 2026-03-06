import { MATERIALS } from '../../constants/materials';

export default function MaterialSelector({ selectedMaterial, dispatch }) {
  return (
    <div className="mb-3">
      <label className="text-xs text-gray-600 block mb-1">Matériau actif</label>
      <select
        value={selectedMaterial}
        onChange={(e) => dispatch({ type: 'SET_SELECTED_MATERIAL', payload: e.target.value })}
        className="w-full px-2 py-1.5 border border-gray-300 rounded text-xs"
      >
        {Object.entries(MATERIALS).map(([key, mat]) => (
          <option key={key} value={key}>
            {mat.name} ({mat.attenuation} dB)
          </option>
        ))}
      </select>
      <div className="flex items-center gap-2 mt-1">
        <div
          className="w-4 h-2 rounded"
          style={{ backgroundColor: MATERIALS[selectedMaterial]?.color }}
        />
        <span className="text-[10px] text-gray-500">
          Épaisseur : {MATERIALS[selectedMaterial]?.thickness} cm
        </span>
      </div>
    </div>
  );
}
