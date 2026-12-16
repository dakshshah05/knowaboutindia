const CODES = [
  [0, 'Clear sky'], [2, 'Partly cloudy'], [3, 'Overcast'], [48, 'Fog'], [57, 'Drizzle'], [65, 'Rain'],
  [67, 'Freezing rain'], [77, 'Snow'], [82, 'Rain showers'], [86, 'Snow showers'], [99, 'Thunderstorm'],
];
export const skyText = (code) => CODES.find(([max]) => code <= max)?.[1] ?? 'Unknown';

// Open-Meteo is free and needs no key.
export const weatherUrl = (places) =>
  'https://api.open-meteo.com/v1/forecast?' +
  new URLSearchParams({
    latitude: places.map((p) => p[0]).join(),
    longitude: places.map((p) => p[1]).join(),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'temperature_2m_max,temperature_2m_min,weather_code',
    timezone: 'Asia/Kolkata',
    forecast_days: 4,
  });
