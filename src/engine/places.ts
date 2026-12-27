/**
 * Offline city search for the intake form: every city and town in two bundled datasets
 * (country-state-city and GeoNames via all-the-cities, about 150,000 places) with
 * latitude, longitude and the IANA time zone (tz-lookup). No network, no paid API.
 * The index is built on first use and kept in memory.
 */
import { createRequire } from 'node:module';
import tzLookup from 'tz-lookup';

export interface PlaceHit {
  /** Shown in the dropdown, e.g. "Tenali, Andhra Pradesh, India". */
  label: string;
  /** Printed on the report (at most 36 characters). */
  placeName: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

interface Entry {
  key: string; // normalised city name
  extra: string; // normalised "state country"
  name: string;
  state: string;
  country: string;
  lat: number;
  lon: number;
  pop: number;
}

const require = createRequire(import.meta.url);
const MAX_PLACE_NAME = 36;

/** Lower-case, accents removed, only letters and digits and single spaces. */
export const normalise = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const plain = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const cell = (lat: number, lon: number): string => `${Math.floor(lat)}:${Math.floor(lon)}`;
const near = (a: { lat: number; lon: number }, b: { lat: number; lon: number }): boolean =>
  Math.abs(a.lat - b.lat) < 0.15 && Math.abs(a.lon - b.lon) < 0.15;

/** Consonant skeleton, so common spelling variants meet: Mancherial / Mancheral, Armoor / Armur, Kamareddy / Kamareddi. */
export const skeleton = (normalised: string): string => {
  const s = normalised.replace(/ /g, '').replace(/ph/g, 'f').replace(/[ckq]/g, 'k').replace(/w/g, 'v').replace(/h/g, '');
  const first = s.slice(0, 1);
  return first + s.slice(1).replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
};

let index: Entry[] | null = null;

function build(): Entry[] {
  const csc = require('country-state-city') as typeof import('country-state-city');
  const loaded = require('all-the-cities') as import('all-the-cities').GeoCity[] | { default: import('all-the-cities').GeoCity[] };
  const geo: import('all-the-cities').GeoCity[] = Array.isArray(loaded) ? loaded : loaded.default;

  const countryName = new Map(csc.Country.getAllCountries().map((c) => [c.isoCode, c.name]));
  const stateName = new Map(csc.State.getAllStates().map((s) => [`${s.countryCode}:${s.isoCode}`, s.name]));

  const entries: Entry[] = [];
  const grid = new Map<string, Entry[]>(); // country + 1-degree cell, for de-duplication and state look-up
  const add = (e: Entry): void => {
    entries.push(e);
    const k = `${e.country}|${cell(e.lat, e.lon)}`;
    const list = grid.get(k);
    if (list) list.push(e);
    else grid.set(k, [e]);
  };
  const around = (country: string, lat: number, lon: number): Entry[] => {
    const out: Entry[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push(...(grid.get(`${country}|${cell(lat + dy, lon + dx)}`) ?? []));
    return out;
  };

  // 1) country-state-city: has state names.
  for (const c of csc.City.getAllCities()) {
    const lat = Number(c.latitude);
    const lon = Number(c.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const name = plain(c.name);
    const key = normalise(name);
    if (!key) continue;
    const e: Entry = {
      key,
      extra: normalise(`${stateName.get(`${c.countryCode}:${c.stateCode}`) ?? ''} ${countryName.get(c.countryCode) ?? c.countryCode}`),
      name,
      state: stateName.get(`${c.countryCode}:${c.stateCode}`) ?? '',
      country: c.countryCode,
      lat,
      lon,
      pop: 0,
    };
    if (around(c.countryCode, lat, lon).some((o) => o.key === key && near(o, e))) continue;
    add(e);
  }

  // 2) GeoNames (two packages): adds population (for ranking) and places the first list lacks.
  const gn = (require('cities.json') as { name: string; lat: string; lng: string; country: string }[]).map((c) => ({
    name: c.name,
    country: c.country,
    population: 0,
    loc: { type: 'Point' as const, coordinates: [Number(c.lng), Number(c.lat)] as [number, number] },
  }));
  for (const g of [...geo, ...gn]) {
    const [lon, lat] = g.loc.coordinates;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const key = normalise(g.name);
    if (!key) continue;
    const probe = { lat, lon };
    const twin = around(g.country, lat, lon).find((o) => o.key === key && near(o, probe));
    if (twin) {
      twin.pop = Math.max(twin.pop, g.population);
      continue;
    }
    // Take the state from the closest places of the first list; if they disagree (a border area) leave it out.
    const nearest = around(g.country, lat, lon)
      .filter((o) => o.state)
      .map((o) => ({ o, d: (o.lat - lat) ** 2 + (o.lon - lon) ** 2 }))
      .filter((x) => x.d < 0.09)
      .sort((x, y) => x.d - y.d)
      .slice(0, 3);
    const state = nearest.length > 0 && nearest.every((x) => x.o.state === nearest[0]!.o.state) ? nearest[0]!.o.state : '';
    add({
      key,
      extra: normalise(`${state} ${countryName.get(g.country) ?? g.country}`),
      name: plain(g.name),
      state,
      country: g.country,
      lat,
      lon,
      pop: g.population,
    });
  }
  // A few well-known towns that none of the lists carry.
  const extra = require('../data/places-extra.json') as { name: string; state: string; country: string; latitude: number; longitude: number; population: number }[];
  for (const x of extra) {
    if (around(x.country, x.latitude, x.longitude).some((o) => o.key === normalise(x.name) && near(o, { lat: x.latitude, lon: x.longitude }))) continue;
    add({ key: normalise(x.name), extra: normalise(`${x.state} ${countryName.get(x.country) ?? x.country}`), name: x.name, state: x.state, country: x.country, lat: x.latitude, lon: x.longitude, pop: x.population });
  }
  return entries.filter((e) => Math.abs(e.lat) <= 66);
}

const countryNames = (): Map<string, string> => {
  const csc = require('country-state-city') as typeof import('country-state-city');
  return new Map(csc.Country.getAllCountries().map((c) => [c.isoCode, c.name]));
};
let countries: Map<string, string> | null = null;

/** Builds the index now (call at start-up so the first visitor does not wait). */
export function warmPlaces(): number {
  index ??= build();
  countries ??= countryNames();
  return index.length;
}

function toHit(e: Entry): PlaceHit | null {
  const country = countries?.get(e.country) ?? e.country;
  let timeZone: string;
  try {
    timeZone = tzLookup(e.lat, e.lon);
    new Intl.DateTimeFormat('en', { timeZone });
  } catch {
    return null;
  }
  const label = [e.name, e.state, country].filter(Boolean).join(', ');
  const tail = e.country === 'IN' ? e.state : country;
  let placeName = tail ? `${e.name}, ${tail}` : e.name;
  if (placeName.length > MAX_PLACE_NAME) placeName = e.name.length <= MAX_PLACE_NAME ? e.name : e.name.slice(0, MAX_PLACE_NAME);
  return { label, placeName, latitude: Math.round(e.lat * 1e4) / 1e4, longitude: Math.round(e.lon * 1e4) / 1e4, timeZone };
}

/**
 * Cities and towns whose name starts with what was typed (or contains it as a word start).
 * "tenali", "Tenali, Andhra" and "hyderabad india" all work. Best matches first, then bigger places.
 */
const ALIASES: Record<string, string> = {
  vizag: 'visakhapatnam', bombay: 'mumbai', madras: 'chennai', bangalore: 'bengaluru', calcutta: 'kolkata', poona: 'pune',
  hyd: 'hyderabad', baroda: 'vadodara', trivandrum: 'thiruvananthapuram', cochin: 'kochi', mysore: 'mysuru', ongol: 'ongole',
};

export function searchPlaces(query: string, limit = 8): PlaceHit[] {
  warmPlaces();
  const list = index!;
  const parts = query.split(',').map(normalise).filter(Boolean);
  if (parts[0] && ALIASES[parts[0]]) parts[0] = ALIASES[parts[0]]!;
  const q = parts[0];
  if (!q || q.length < 2) return [];
  const rest = parts.slice(1).join(' ');
  // "hyderabad india" without a comma: allow extra words to match the state / country text.
  const scored: { e: Entry; score: number }[] = [];
  for (const e of list) {
    let score = -1;
    if (e.key === q) score = 3;
    else if (e.key.startsWith(q)) score = 2;
    else if (e.key.includes(` ${q}`)) score = 1;
    else if (!rest && q.includes(' ')) {
      const [first, ...others] = q.split(' ');
      if (first && e.key.startsWith(first) && others.every((w) => e.extra.split(' ').some((x) => x.startsWith(w)))) score = 2;
    }
    if (score < 0) continue;
    if (rest && !rest.split(' ').every((w) => e.extra.split(' ').some((x) => x.startsWith(w)))) continue;
    scored.push({ e, score });
  }
  // Few exact matches: also offer places that are spelled differently but sound alike.
  if (scored.length < 3 && q.length >= 4) {
    const sk = skeleton(q);
    if (sk.length >= 4) {
      for (const e of list) {
        if (scored.some((x) => x.e === e)) continue;
        if (rest && !rest.split(' ').every((w) => e.extra.split(' ').some((x) => x.startsWith(w)))) continue;
        if (skeleton(e.key).startsWith(sk)) scored.push({ e, score: 0 });
      }
    }
  }
  scored.sort((a, b) => b.score - a.score || b.e.pop - a.e.pop || a.e.key.length - b.e.key.length || a.e.name.localeCompare(b.e.name));
  const out: PlaceHit[] = [];
  const seen = new Set<string>();
  for (const { e } of scored) {
    // A copy without a state next to the same town with one is a duplicate.
    if (!e.state && scored.some((x) => x.e.state && x.e.key === e.key && x.e.country === e.country && Math.abs(x.e.lat - e.lat) < 0.6 && Math.abs(x.e.lon - e.lon) < 0.6)) continue;
    const hit = toHit(e);
    if (!hit || seen.has(hit.label)) continue;
    seen.add(hit.label);
    out.push(hit);
    if (out.length >= limit) break;
  }
  return out;
}
