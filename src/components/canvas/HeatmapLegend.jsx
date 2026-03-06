import { SIGNAL_LEVELS } from '../../constants/signalLevels';

export default function HeatmapLegend({ visible }) {
  if (!visible) return null;

  return (
    <div className="absolute bottom-4 left-4 bg-white/90 border border-gray-300 rounded-lg p-3 shadow-md pointer-events-none">
      <div className="text-xs font-bold text-gray-700 mb-2">Signal Wi-Fi</div>
      {SIGNAL_LEVELS.map((level) => (
        <div key={level.label} className="flex items-center gap-2 mb-1">
          <div
            className="w-3.5 h-3.5 rounded-sm flex-shrink-0"
            style={{ backgroundColor: level.hex }}
          />
          <span className="text-[10px] text-gray-600">
            {level.label} ({level.min} à {level.max} dBm)
          </span>
        </div>
      ))}
    </div>
  );
}
