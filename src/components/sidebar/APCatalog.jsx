import { X } from 'lucide-react';
import { AP_CATALOG } from '../../constants/accessPoints';
import { TOOLS } from '../../constants/tools';

function APModelButton({ model, isSelected, onSelect, onDelete }) {
  return (
    <div className="relative group">
      <button
        onClick={onSelect}
        className={`w-full text-left p-2 rounded border transition-colors ${
          isSelected
            ? 'border-blue-400 bg-blue-50'
            : 'border-gray-200 bg-white hover:bg-gray-50'
        }`}
      >
        <div className="flex items-center gap-2 pr-4">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: model.color }}
          />
          <div className="text-xs font-medium text-gray-800 truncate">{model.name}</div>
        </div>
        <div className="text-[10px] text-gray-500 mt-0.5 ml-5">
          {model.standard} | TX: {Object.values(model.txPower)[0]} dBm |{' '}
          {model.frequencies.map((f) => `${f} GHz`).join(', ')}
        </div>
      </button>
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute top-1 right-1 p-0.5 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
          title="Supprimer ce modèle"
        >
          <X size={10} />
        </button>
      )}
    </div>
  );
}

export default function APCatalog({ selectedModel, customAPModels, dispatch }) {
  const customModels = Object.values(customAPModels ?? {});

  const selectModel = (id) => {
    dispatch({ type: 'SET_SELECTED_AP_MODEL', payload: id });
    dispatch({ type: 'SET_TOOL', payload: TOOLS.AP });
  };

  return (
    <div className="mb-4 border-t border-gray-200 pt-3">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Bornes Wi-Fi</div>
      <div className="space-y-1.5">
        {Object.values(AP_CATALOG).map((model) => (
          <APModelButton
            key={model.id}
            model={model}
            isSelected={selectedModel === model.id}
            onSelect={() => selectModel(model.id)}
          />
        ))}

        {customModels.length > 0 && (
          <>
            <div className="text-[10px] text-gray-400 uppercase pt-1 border-t border-gray-100">
              Personnalisées
            </div>
            {customModels.map((model) => (
              <APModelButton
                key={model.id}
                model={model}
                isSelected={selectedModel === model.id}
                onSelect={() => selectModel(model.id)}
                onDelete={() =>
                  dispatch({ type: 'DELETE_CUSTOM_AP_MODEL', payload: model.id })
                }
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
