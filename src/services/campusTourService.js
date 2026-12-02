import { CAMPUS_TOUR_URL } from '../data/campusDestinations.js';

export function getTourSceneUrl(destination) {
  if (destination?.tourUrl) return destination.tourUrl;
  if (!destination?.scene && !destination?.sceneLabel) return CAMPUS_TOUR_URL;
  const scene = destination.sceneLabel || destination.scene;
  return `${CAMPUS_TOUR_URL}#media-name=${encodeURIComponent(scene)}`;
}

export function canEmbedTour() {
  return typeof window !== 'undefined';
}
