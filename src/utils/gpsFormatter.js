export const formatSpeed = (speed, unit = 'km/h') => {
  if (speed === null || speed === undefined) return 'N/A';
  
  const speedInKmh = speed * 1.852; // Convert knots to km/h if needed
  
  switch (unit) {
    case 'mph':
      return `${(speedInKmh * 0.621371).toFixed(1)} mph`;
    case 'km/h':
    default:
      return `${speedInKmh.toFixed(1)} km/h`;
  }
};

export const formatDistance = (meters) => {
  if (meters === null || meters === undefined) return 'N/A';
  
  if (meters < 1000) {
    return `${meters.toFixed(0)} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
};

export const formatCoordinates = (lat, lng, decimals = 6) => {
  if (lat === null || lat === undefined || lng === null || lng === undefined) {
    return 'N/A';
  }
  return `${lat.toFixed(decimals)}, ${lng.toFixed(decimals)}`;
};

export const getCardinalDirection = (course) => {
  if (course === null || course === undefined) return 'N/A';
  
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(course / 45) % 8;
  return directions[index];
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};
