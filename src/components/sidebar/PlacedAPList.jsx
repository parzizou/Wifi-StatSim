import { AP_CATALOG } from '../../constants/accessPoints';

export default function PlacedAPList({ accessPoints, selectedId, dispatch }) {
  if (accessPoints.length === 0) return null;

  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
        Bornes posées ({accessPoints.length})
      </div>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-[10px] text-gray-500 whitespace-nowrap">Tout passer en :</span>
        {['2.4', '5', '6'].map((f) => (
          <button
            key={f}
            onClick={() => dispatch({ type: 'SET_ALL_AP_FREQUENCY', payload: f })}
            className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-medium hover:bg-blue-100 hover:text-blue-700"
          >
            {f} GHz
          </button>
        ))}
      </div>

      <div className="space-y-1">
        {accessPoints.map((ap) => {
          const model = ap.customModel ?? AP_CATALOG[ap.modelId];
          if (!model) return null;
          const isSelected = ap.id === selectedId;

          return (
            <div
              key={ap.id}
              onClick={() =>
                dispatch({
                  type: 'SELECT_ELEMENT',
                  payload: { id: ap.id, type: 'ap' },
                })
              }
              className={`flex items-center justify-between p-1.5 rounded cursor-pointer text-xs ${
                isSelected ? 'bg-blue-50 border border-blue-300' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: model.color, opacity: ap.enabled !== false ? 1 : 0.3 }}
                />
                <span className={ap.enabled !== false ? 'text-gray-700' : 'text-gray-400'}>
                  {model.name.replace('Zyxel ', '')} ({ap.frequency}GHz)
                </span>
              </div>
              <input
                type="checkbox"
                checked={ap.enabled !== false}
                onChange={(e) => {
                  e.stopPropagation();
                  dispatch({ type: 'TOGGLE_AP', payload: ap.id });
                }}
                className="accent-blue-600"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
