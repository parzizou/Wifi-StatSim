import { AP_CATALOG } from '../../constants/accessPoints';

export default function Tooltip({ ap, position }) {
  if (!ap || !position) return null;

  const model = ap.customModel ?? AP_CATALOG[ap.modelId];
  if (!model) return null;

  const effectiveTx = (model.txPower[ap.frequency] || 20) + (ap.txPowerOffset || 0);

  return (
    <div
      className="absolute bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg pointer-events-none z-50"
      style={{ left: position.x + 15, top: position.y - 10 }}
    >
      <div className="font-bold">{model.name}</div>
      <div>Fréquence : {ap.frequency} GHz</div>
      <div>Puissance TX : {effectiveTx} dBm</div>
      <div>Standard : {model.standard}</div>
    </div>
  );
}
