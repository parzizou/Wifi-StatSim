export default function ScaleIndicator({ scale }) {
  if (!scale) return null;

  return (
    <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono pointer-events-none">
      1m = {Math.round(scale.pixelsPerMeter)}px
    </div>
  );
}
