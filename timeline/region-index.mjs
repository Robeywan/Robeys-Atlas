// Modern reference areas only. The point records in history.mjs and flight.mjs
// use these exact labels. Both US-DC and US-WA are called Washington on the map.
function pointRegions(id, place, byName) {
  switch (place.region) {
    case 'Washington':
      return ['walla-walla', 'vancouver-barracks', 'nespelem'].includes(id) ? ['US-WA'] : [];
    case 'District of Columbia': return ['US-DC'];
    case 'Oregon and Idaho': return ['US-OR', 'US-ID'];
    case 'Montana and Wyoming': return ['US-MT', 'US-WY'];
    case 'Saskatchewan, Canada': return ['CA-SK'];
    case 'Caribbean':
      return id === 'bahamas' && place.name === 'The Bahamas' ? ['BS'] : [];
    default: return byName.has(place.region) ? [byName.get(place.region)] : [];
  }
}

export function regionIndex(db, reservations, regions) {
  const index = new Map(), byName = new Map(), states = new Map();
  for (const {id, name} of regions) {
    if (index.has(id)) throw Error('Duplicate Timeline region ' + id);
    index.set(id, {name, events: [], places: [], reservations: []});
    // Only a unique modern label can resolve an uncoded point automatically.
    byName.set(name, byName.has(name) ? null : id);
    if (id.startsWith('US-') && id !== 'US-DC') states.set(name, id);
  }
  const stateId = name => {
    if (!states.has(name)) throw Error('Unknown Timeline state ' + name);
    return states.get(name);
  };

  const memberships = new Map();
  for (const [id, place] of Object.entries(db.places)) {
    // The curated regions take precedence over labels such as Michigan
    // Territory. Never infer an area from an event title, a nation or a pin.
    const codes = place.regionIds?.length ? place.regionIds
      : place.code ? [place.code]
      : place.states?.length ? place.states.map(stateId)
      : pointRegions(id, place, byName);
    const rows = new Set();
    for (const code of codes) {
      if (!code) continue;
      if (!index.has(code)) throw Error('Unknown Timeline region ' + code + ' for ' + id);
      rows.add(index.get(code));
    }
    memberships.set(id, rows);
    for (const row of rows) row.places.push(id);
  }

  // Keep the chronology and both roles. The event's places and contextPlaces
  // remain separate in events.json. A later action can concern a treaty area
  // without having taken place there. Count a shared region only once.
  for (const event of db.events) {
    const rows = new Set();
    for (const id of [...event.places, ...(event.contextPlaces || [])]) {
      if (!memberships.has(id)) throw Error('Unknown Timeline place ' + id);
      for (const row of memberships.get(id)) rows.add(row);
    }
    for (const row of rows) row.events.push(event.id);
  }

  // Census reference maps have their own state lists, independent of events.
  for (const {id, properties} of reservations) {
    for (const state of new Set(properties.states)) {
      index.get(stateId(state)).reservations.push(id);
    }
  }
  return Object.fromEntries(index);
}
