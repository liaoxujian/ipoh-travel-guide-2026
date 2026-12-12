import flights from '../data/flights.json' with { type: 'json' };

const SOURCE_DOMAINS = [
  'airasia.com', 'airasia.cn', 'malaysiaairports.com.my', 'szairport.com',
  'flightstats.com', 'flightaware.com', 'flightradar24.com',
];
const STATUS = new Set(['scheduled', 'on_time', 'delayed', 'boarding', 'departed', 'landed', 'cancelled', 'diverted']);
const CODE_FIELDS = {
  departureTerminal: /^(?:T ?)?[1-9][A-Z]?$/,
  arrivalTerminal: /^(?:T ?)?[1-9][A-Z]?$/,
  departureGate: /^[A-Z]{0,2}\d{1,3}[A-Z]?$/,
  arrivalGate: /^[A-Z]{0,2}\d{1,3}[A-Z]?$/,
  checkInCounter: /^[A-Z]{0,2}\d{1,3}[A-Z]?(?:\s*[-–]\s*[A-Z]{0,2}\d{1,3}[A-Z]?)?$/,
  baggageBelt: /^[A-Z]{0,2}\d{1,3}[A-Z]?$/,
};
const TIME_FIELDS = ['estimatedDeparture', 'estimatedArrival', 'actualDeparture', 'actualArrival'];

function departureDateTime(flight) {
  return Date.parse(`${flight.date}T${flight.departure.time}:00+08:00`);
}

function trackingFlights(now) {
  return flights.filter((flight) => {
    const hoursUntilDeparture = (departureDateTime(flight) - Date.parse(now)) / 3_600_000;
    return hoursUntilDeparture >= -16 && hoursUntilDeparture <= 16;
  });
}

function sourceFrom(chunk) {
  const web = chunk?.web;
  if (!web?.uri) return null;
  try {
    const url = new URL(web.uri);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const allowed = (host) => SOURCE_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`));
    const title = typeof web.title === 'string' ? web.title.trim().toLowerCase() : '';
    const domain = typeof web.domain === 'string' ? web.domain.trim().toLowerCase() : '';
    const isGoogleGrounding = url.hostname === 'vertexaisearch.cloud.google.com' && url.pathname.startsWith('/grounding-api-redirect/');
    if (!allowed(url.hostname) && !(isGoogleGrounding && (allowed(title) || allowed(domain)))) return null;
    return { title: web.title || url.hostname, url: url.href };
  } catch {
    return null;
  }
}

function normalizeTerminal(value) {
  return 'T' + value.replace(/^T ?/, '');
}

export function flightPrompt(now) {
  const targets = trackingFlights(now).map((f) =>
    `${f.code} ${f.date} ${f.departure.iata}-${f.arrival.iata}`
  );
  if (!targets.length) return 'Set "flightUpdates" to [].';
  return `For the extra top-level "flightUpdates" array, independently Google-search these dated flights only: ${targets.join(', ')}. Local time UTC+08:00.
Use only airline, airport, FlightStats, FlightAware or Flightradar24 sources with the exact departure date, code and route. Never reuse another date, reverse direction, generic schedule, airline counter zone or guessed values. If the same-day record isn't available, omit it.
Put each flight update in one compact JSON object and keep Google Search grounding attached to that object. Fields: code, date (YYYY-MM-DD scheduled departure local date), from, to (IATA), status (scheduled/on_time/delayed/boarding/departed/landed/cancelled/diverted), departureTerminal, arrivalTerminal, departureGate, arrivalGate, checkInCounter, baggageBelt, estimatedDeparture, estimatedArrival, actualDeparture, actualArrival. Report only values explicitly shown for that dated record; omit all unknowns and static scheduled times. Date-time format YYYY-MM-DDTHH:mm local. Terminals/gates/counters/belts are short codes only. Use [] if not corroborated.`;
}

function sameUpdateSegment(segment, row) {
  return typeof segment === 'string'
    && segment.includes(row.code) && segment.includes(row.date)
    && segment.includes(row.from) && segment.includes(row.to);
}

export function evaluateFlightUpdates(resp, rows, checkedAt) {
  if (!Array.isArray(rows)) return [];
  const flightsToCheck = trackingFlights(checkedAt);
  const metadata = resp?.candidates?.[0]?.groundingMetadata;
  const updates = [];

  for (const flight of flightsToCheck) {
    const row = rows.find((item) => item?.code === flight.code && item.date === flight.date
      && item.from === flight.departure.iata && item.to === flight.arrival.iata);
    if (!row) continue;

    const supported = (metadata?.groundingSupports ?? []).flatMap((support) => {
      const segment = support?.segment?.text;
      if (!sameUpdateSegment(segment, row)) return [];
      const source = (support.groundingChunkIndices ?? [])
        .map((index) => sourceFrom(metadata.groundingChunks?.[index]))
        .find(Boolean);
      if (!source) return [];
      const start = segment.indexOf('{');
      const end = segment.lastIndexOf('}');
      try {
        const citedRow = JSON.parse(segment.slice(start, end + 1));
        if (citedRow.code === row.code && citedRow.date === row.date
          && citedRow.from === row.from && citedRow.to === row.to) return [{ source, citedRow }];
      } catch {
        // Partial or ambiguous evidence is insufficient for a flight update.
      }
      return [];
    });
    if (!supported.length) continue;

    const { source, citedRow } = supported[0];
    const dynamic = {};
    if (STATUS.has(row.status) && citedRow.status === row.status) dynamic.status = row.status;
    for (const [field, pattern] of Object.entries(CODE_FIELDS)) {
      const value = row[field];
      if (typeof value === 'string' && pattern.test(value) && citedRow[field] === value) {
        dynamic[field] = field.endsWith('Terminal') ? normalizeTerminal(value) : value;
      }
    }
    for (const field of TIME_FIELDS) {
      const value = row[field];
      if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
        || citedRow[field] !== value) continue;
      const offset = Date.parse(value + ':00+08:00') - departureDateTime(flight);
      if (Math.abs(offset) <= 48 * 3_600_000) dynamic[field] = value;
    }
    if (Object.keys(dynamic).length) {
      updates.push({
        code: flight.code, date: flight.date, from: flight.departure.iata, to: flight.arrival.iata,
        checkedAt, source, ...dynamic,
      });
    }
  }
  return updates;
}
