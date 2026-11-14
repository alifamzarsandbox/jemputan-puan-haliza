/** Pure helpers shared by the browser and Node's built-in tests. */
export function safeMapsUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (host === 'maps.app.goo.gl' || (host === 'goo.gl' && url.pathname.startsWith('/maps'))) return url.href;
    if (['google.com', 'www.google.com', 'maps.google.com', 'google.com.my', 'www.google.com.my'].includes(host)
      && (url.pathname.startsWith('/maps') || host === 'maps.google.com')) return url.href;
  } catch { /* An unset or invalid map is intentionally unavailable. */ }
  return null;
}

export function parseEventDate(value) {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second, zone] = match;
  const days = new Date(Date.UTC(+year, +month, 0)).getUTCDate();
  if (+year < 1900 || +month < 1 || +month > 12 || +day < 1 || +day > days || +hour > 23 || +minute > 59 || +second > 59) return null;
  if (zone !== 'Z' && (+zone.slice(1, 3) > 14 || +zone.slice(4) > 59 || (+zone.slice(1, 3) === 14 && +zone.slice(4) !== 0))) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

export function calendarReady(event) {
  const start = parseEventDate(event.startsAt);
  const end = parseEventDate(event.endsAt);
  return Boolean(start && end && end > start);
}

export const escapeIcs = value => String(value ?? '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
const utc = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const isPlaceholder = value => !value || /\[[^\]]*\]/.test(value);

// RFC 5545 folds by UTF-8 octets, never splitting a Unicode code point.
export function foldIcsLine(line) {
  const encoder = new TextEncoder();
  let folded = '', bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) { folded += '\r\n '; bytes = 1; }
    folded += character;
    bytes += length;
  }
  return folded;
}

export function createCalendar(event, now = new Date()) {
  if (!calendarReady(event)) throw new Error('Tarikh mula dan tamat yang sah diperlukan.');
  const title = `${event.title} ${event.honouree}`;
  const identity = Array.from(`${event.startsAt}|${title}`).reduce((hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619) >>> 0, 2166136261).toString(16);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jemputan Warisan//MS', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${identity}@jemputan.local`, `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(event.startsAt)}`, `DTEND:${utc(event.endsAt)}`, `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(event.tagline)}`,
  ];
  if (!isPlaceholder(event.venue)) lines.push(`LOCATION:${escapeIcs(event.venue)}`);
  const maps = safeMapsUrl(event.mapsUrl);
  if (maps) lines.push(`URL:${maps}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function presentationState(elapsed, timeline) {
  if (elapsed < timeline.openAt) return 'cover';
  if (elapsed < timeline.programmeAt) return 'inside';
  if (elapsed < timeline.closingAt) return 'programme';
  return 'closing';
}

export function localAsset(value, base) {
  if (!value || typeof value !== 'string') return null;
  try {
    const url = new URL(value, base);
    const root = new URL('.', base);
    return ['http:', 'https:'].includes(url.protocol) && url.origin === root.origin && url.pathname.startsWith(root.pathname) ? url.href : null;
  } catch { return null; }
}
