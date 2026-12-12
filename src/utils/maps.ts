import type { PlaceItem } from '../types/trip';

export type MapsTarget = Pick<PlaceItem, 'googleMapsQuery' | 'googleMapsPlaceId' | 'coords'>;

/**
 * Standard Google Maps Universal URL (api=1, zero paid API key / zero Gemini dependency).
 * Opens the exact pinned venue on mobile/desktop Google Maps using Place ID when available.
 * Ref: https://developers.google.com/maps/documentation/urls/get-started
 */
export function buildGoogleMapsSearchUrl(place: MapsTarget): string {
  const q = place.googleMapsQuery
    ? place.googleMapsQuery
    : place.coords
    ? `${place.coords.lat},${place.coords.lng}`
    : '';
  if (!q) return 'https://www.google.com/maps';
  let url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  if (place.googleMapsPlaceId) {
    url += `&query_place_id=${encodeURIComponent(place.googleMapsPlaceId)}`;
  }
  return url;
}

/**
 * Standard Google Maps Directions URL starting from user's live GPS location (origin omitted).
 * Uses destination_place_id when an exact Place ID is known.
 */
export function buildGoogleMapsDirectionsUrl(
  place: MapsTarget,
  travelMode?: 'driving' | 'transit' | 'walking'
): string {
  const dest = place.googleMapsQuery
    ? place.googleMapsQuery
    : place.coords
    ? `${place.coords.lat},${place.coords.lng}`
    : '';
  if (!dest) return 'https://www.google.com/maps';
  let url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;
  if (place.googleMapsPlaceId) {
    url += `&destination_place_id=${encodeURIComponent(place.googleMapsPlaceId)}`;
  }
  if (travelMode) {
    url += `&travelmode=${travelMode}`;
  }
  return url;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
