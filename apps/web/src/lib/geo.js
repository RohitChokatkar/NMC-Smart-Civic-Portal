/**
 * Geo helpers.
 */

/**
 * Check if a [lat, lng] point is roughly inside India.
 * The frontend must reject points outside India (lat 8–37, lng 68–98).
 */
export function isInsideIndia(lat, lng) {
  return lat >= 8 && lat <= 37 && lng >= 68 && lng <= 98
}

/**
 * Convert Leaflet's {lat, lng} to GeoJSON [longitude, latitude].
 * The API wants coordinates: [lng, lat] (longitude first).
 */
export function toGeoJSON(latLng) {
  return {
    type: 'Point',
    coordinates: [latLng.lng, latLng.lat],
  }
}

/**
 * Convert GeoJSON [lng, lat] back to Leaflet's [lat, lng].
 */
export function fromGeoJSON(geoJsonCoords) {
  return [geoJsonCoords[1], geoJsonCoords[0]]
}
