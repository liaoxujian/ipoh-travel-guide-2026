import type { PlaceItem } from '../types/trip';

/**
 * Standard Google Maps Universal URL (zero API key / zero cost, opens native app on Android & iOS)
 * Ref: https://developers.google.com/maps/documentation/urls/get-started
 */
export function buildGoogleMapsSearchUrl(place: Pick<PlaceItem, 'googleMapsQuery' | 'coords'>): string {
  if (place.googleMapsQuery) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.googleMapsQuery)}`;
  }
  if (place.coords) {
    return `https://www.google.com/maps/search/?api=1&query=${place.coords.lat},${place.coords.lng}`;
  }
  return 'https://www.google.com/maps';
}

export function buildGoogleMapsDirectionsUrl(
  destinationQuery: string,
  travelMode: 'driving' | 'transit' | 'walking' = 'driving'
): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destinationQuery)}&travelmode=${travelMode}`;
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
