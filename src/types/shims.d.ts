declare module 'tz-lookup' {
  /** IANA time zone for a coordinate. Offline. */
  export default function tzLookup(latitude: number, longitude: number): string;
}
declare module 'all-the-cities' {
  export interface GeoCity {
    name: string;
    altName: string;
    country: string;
    adminCode: string;
    population: number;
    loc: { type: 'Point'; coordinates: [number, number] };
  }
  const cities: GeoCity[];
  export default cities;
}
