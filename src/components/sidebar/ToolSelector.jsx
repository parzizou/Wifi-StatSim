import { MousePointer2, Minus, Wifi, Trash2, Ruler, Pentagon } from 'lucide-react';
import { TOOLS } from '../../constants/tools';

const tools = [
  { id: TOOLS.SELECT, label: 'Sélection', icon: MousePointer2, shortcut: 'V' },
  { id: TOOLS.CONTOUR, label: 'Contour', icon: Pentagon, shortcut: 'C' },
  { id: TOOLS.WALL, label: 'Mur', icon: Minus, shortcut: 'W' },
  { id: TOOLS.AP, label: 'Borne', icon: Wifi, shortcut: 'A' },
  { id: TOOLS.DELETE, label: 'Supprimer', icon: Trash2, shortcut: 'Suppr' },
  { id: TOOLS.CALIBRATE, label: 'Calibrer', icon: Ruler, shortcut: '' },
];

export default function ToolSelector({ activeTool, onToolChange }) {
  return (
    <div className="mb-4">
      <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Outils</div>
      <div className="flex flex-wrap gap-1">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              onClick={() => onToolChange(tool.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              title={`${tool.label}${tool.shortcut ? ` (${tool.shortcut})` : ''}`}
            >
              <Icon size={14} />
              {tool.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
