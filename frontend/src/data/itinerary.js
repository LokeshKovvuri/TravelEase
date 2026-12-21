// Local planning geometry only: no live vehicle data or routed transport estimates.
const rad = degrees => degrees * Math.PI / 180;
export function straightLineKm(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}
export function addStop(stops, destination) {
  if (!destination || !Number.isFinite(destination.lat) || !Number.isFinite(destination.lng) ||
      stops.some(stop => (stop.id || stop.name) === (destination.id || destination.name)) || stops.length >= 12) return stops;
  return [...stops, destination];
}
export function moveStop(stops, index, delta) {
  const target = index + delta;
  if (index < 0 || index >= stops.length || target < 0 || target >= stops.length) return stops;
  const ordered = [...stops];
  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  return ordered;
}
export function itineraryDistance(stops) {
  return stops.slice(1).reduce((total, stop, index) => total + straightLineKm(stops[index], stop), 0);
}
