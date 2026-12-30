// The stored coordinates are only approximate, so Google Maps is asked for the place by name.
export function directionsUrl({ name, district }: { name: string; district: string }) {
  const destination = encodeURIComponent(`${name}, ${district}, Sri Lanka`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
