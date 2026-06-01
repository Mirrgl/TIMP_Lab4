export const DEFAULT_MAP_CENTER = [37.615655, 55.768005];
export const DEFAULT_MAP_ZOOM = 19;

export function hasCheckpointMap(checkpoint) {
  return Boolean(checkpoint?.map);
}

export function getInitialMapCenter(checkpoints = []) {
  const checkpointWithMap = checkpoints.find(hasCheckpointMap);
  return checkpointWithMap?.map ?? DEFAULT_MAP_CENTER;
}
