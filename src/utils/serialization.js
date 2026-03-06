export function saveProject(state) {
  const data = {
    version: 1,
    walls: state.walls,
    accessPoints: state.accessPoints,
    scale: state.scale,
    gridEnabled: state.gridEnabled,
    gridSpacing: state.gridSpacing,
    snapToGrid: state.snapToGrid,
    backgroundOpacity: state.backgroundOpacity,
    backgroundImage: state.backgroundImage
      ? {
          dataUrl: state.backgroundImage.dataUrl,
          x: state.backgroundImage.x,
          y: state.backgroundImage.y,
          width: state.backgroundImage.width,
          height: state.backgroundImage.height,
          scaleX: state.backgroundImage.scaleX,
          scaleY: state.backgroundImage.scaleY,
        }
      : null,
    nextWallId: state.nextWallId,
    nextAPId: state.nextAPId,
    customAPModels: state.customAPModels ?? {},
    contour: state.contour ?? [],
  };

  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'plan.wifiplan';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function loadProject(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
