export function getVerifiedCoordinates(destination) {
  if (!destination?.locationVerified) return null;
  const latitude = Number(destination.latitude);
  const longitude = Number(destination.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return [latitude, longitude];
}

export function getPendingMappingMessage() {
  return 'Location mapping pending verification.';
}
