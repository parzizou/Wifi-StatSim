export default function CoordinateDisplay({ mouseWorldPos, scale, zoom }) {
  if (!mouseWorldPos) return null;

  return (
    <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-mono pointer-events-none">
      {scale ? (
        <>
          {(mouseWorldPos.x / scale.pixelsPerMeter).toFixed(2)}m,{' '}
          {(mouseWorldPos.y / scale.pixelsPerMeter).toFixed(2)}m
        </>
      ) : (
        <>
          {Math.round(mouseWorldPos.x)}px, {Math.round(mouseWorldPos.y)}px
        </>
      )}
      <span className="ml-2 text-gray-400">zoom: {zoom.toFixed(1)}x</span>
    </div>
  );
}
