export const SIGNAL_LEVELS = [
  { min: -50, max: -20, label: 'Excellent', color: [0, 200, 0, 255], hex: '#00C800' },
  { min: -60, max: -50, label: 'Bon', color: [100, 200, 0, 255], hex: '#64C800' },
  { min: -67, max: -60, label: 'Correct', color: [200, 200, 0, 255], hex: '#C8C800' },
  { min: -70, max: -67, label: 'Faible', color: [200, 100, 0, 255], hex: '#C86400' },
  { min: -80, max: -70, label: 'Mauvais', color: [200, 0, 0, 255], hex: '#C80000' },
  { min: -95, max: -80, label: 'Hors couverture', color: [80, 0, 0, 60], hex: '#500000' },
];

export function signalToColor(dbm) {
  if (dbm > -50) return [0, 200, 0, 255];
  if (dbm > -60) {
    const t = (dbm - (-60)) / 10;
    return [Math.round(100 - 100 * t), 200, 0, 255];
  }
  if (dbm > -67) {
    const t = (dbm - (-67)) / 7;
    return [Math.round(200 - 100 * t), 200, 0, 255];
  }
  if (dbm > -70) {
    const t = (dbm - (-70)) / 3;
    return [200, Math.round(100 * t), 0, 255];
  }
  if (dbm > -80) {
    const t = (dbm - (-80)) / 10;
    return [200, 0, 0, Math.round(255 * (0.3 + 0.7 * t))];
  }
  return [80, 0, 0, 60];
}
