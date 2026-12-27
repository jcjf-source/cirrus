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
