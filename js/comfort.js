// Presentation preferences belong to the device, outside the crew save.
export const COMFORT_KEY = 'cirrus.feedback';
export const choices = {
  motion: ['system', 'full', 'steady'],
  flash: ['system', 'full', 'dim'],
  numbers: ['all', 'key', 'off'],
  vibration: ['on', 'off'],
};

function normalized(source) {
  const preferences = {};
  for (const [key, options] of Object.entries(choices)) {
    preferences[key] = options.includes(source?.[key]) ? source[key] : options[0];
  }
  return preferences;
}

export function readComfort(storage) {
  try {
    const raw = (storage || globalThis.localStorage).getItem(COMFORT_KEY);
    return normalized(raw && JSON.parse(raw));
  } catch {
    return normalized();
  }
}

export function saveComfort(source, storage) {
  try {
    const local = storage || globalThis.localStorage;
    const raw = JSON.stringify(normalized(source));
    local.setItem(COMFORT_KEY, raw);
    return local.getItem(COMFORT_KEY) === raw;
  } catch {
    return false;
  }
}

export function feedback(prefs, reduced) {
  return {
    steady: prefs.motion === 'system' ? reduced : prefs.motion === 'steady',
    dim: prefs.flash === 'system' ? reduced : prefs.flash === 'dim',
    numbers: prefs.numbers,
    vibrate: prefs.vibration === 'on',
  };
}

// Skill prompts, interrupts and objective messages remain visible even
// with numbers off. The signed text for healing and life lost is numeric.
export function showNumber(mode, txt, kind) {
  if (mode === 'all' || (typeof txt !== 'number' && !/^[+-]\d+$/.test(txt))) return true;
  return mode === 'key' && (kind === 'crit' || kind === 'hurt' || kind === 'heal');
}

// Damage ticks are merged before rendering. Keep the full value for
// arithmetic, hit filtering and reports, even when a test build hits for
// billions. Status messages and the sign of a heal or wound survive.
export const HIT_GLYPHS = '0123456789+-.kmbtn';
export const numericHit = text => /^[-+]?[\d.]+(?:[km]|[bt]n)?$/.test(text);

export function brief(n) {
  if (n < 1e4) return String(Math.round(n));
  if (n < 1e6) return (n/1e3).toFixed(n < 1e5 ? 1 : 0) + 'k';
  if (n < 1e9) return (n/1e6).toFixed(n < 1e8 ? 1 : 0) + 'm';
  if (n < 1e12) return (n/1e9).toFixed(n < 1e11 ? 1 : 0) + 'bn';
  return (n/1e12).toFixed(n < 1e14 ? 1 : 0) + 'tn';
}
export function hitText(text) {
  if (typeof text === 'number') return brief(text);
  if (text.length > 5 && /^[+-]\d+$/.test(text)) return text[0] + brief(Math.abs(Number(text)));
  return String(text);
}
