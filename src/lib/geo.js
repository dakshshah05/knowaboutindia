// The map outline is a plain Mercator projection, so real coordinates can be placed on it.
const K = 20.9387;
const LON0 = 68.18401;
const merc = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const TOP = merc(37.084109);

export const toMap = (lat, lon) => [(lon - LON0) * K, (TOP - merc(lat)) * K];
