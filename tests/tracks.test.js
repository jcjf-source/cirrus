import test from 'node:test';
import assert from 'node:assert/strict';
import { _tracks } from '../js/tracks.js';
import { musicRotation } from '../js/endings.js';
import { setMood, state } from '../js/score.js';

const { TRACKS, wanted, bossTracks } = _tracks;
const title = { mood: 3 };
const island = { mood: 0 };

test('the title and quiet menus share Cathedral of Ash, with Crown on the island', () => {
  assert.equal(TRACKS.ash.url, 'music/cathedral-of-ash.mp3');
  assert.equal(wanted(title, 1, false), 'ash');
  assert.equal(wanted(title, 2, true), 'ash');
  assert.equal(wanted(island, 3, false), 'crown');
  assert.equal(wanted(island, 4, true), 'ash');
  assert.equal(wanted(island, 5, false), 'crown');
});

test('the map leaves combat, the Choir, post-boss silence and victory cues in control', () => {
  assert.equal(wanted({ mood: 1 }, 10, true), 'steel');
  assert.equal(wanted(island, 15, true), 'steel');
  assert.equal(wanted(island, 17, true), 'ash');
  assert.equal(wanted({ mood: 0, tideTo: 0.5 }, 18, true), 'steel');
  const stag = wanted({ mood: 2, boss: 'stag', encounter: 1 }, 19, true);
  const choir = wanted({ mood: 2, boss: 'choir', encounter: 2 }, 20, true);
  assert.ok(bossTracks.includes(stag) && bossTracks.includes(choir));
  assert.notEqual(stag, choir);
  assert.equal(wanted(island, 21, true), '');
  assert.equal(wanted(island, 28, true), 'ash');
  assert.equal(wanted({ mood: 1, victoryUntil: 36 }, 29, true), '');
  assert.equal(wanted(island, 36, true), 'ash');
});

test('boss playlists play each of the three recordings once per shuffle without adjacent repeats', () => {
  assert.deepEqual(bossTracks.map(name => TRACKS[name].url), [
    'music/organists-boss-1.mp3', 'music/organists-boss-2.mp3', 'music/glass-cathedral.mp3',
  ]);
  for (const n of [0, 0.34, 0.66, 0.9999]) {
    const draw = musicRotation(bossTracks, () => n);
    let last;
    for (let group = 0; group < 8; group++) {
      const songs = bossTracks.map(() => draw());
      assert.deepEqual(new Set(songs), new Set(bossTracks));
      assert.notEqual(songs[0], last);
      last = songs.at(-1);
    }
  }
});

test('a phase shift holds the same recording and a fast rematch starts another, even while muted', () => {
  wanted(title, 0, false);
  let previous;
  for (let i = 0; i < 9; i++) {
    setMood(2, { boss: 'choir' });
    const song = wanted(state(), 1, false);
    assert.ok(bossTracks.includes(song));
    assert.notEqual(song, previous);
    previous = song;
    setMood(2, { phase: 2 });
    for (const browsing of [false, true, false]) assert.equal(wanted(state(), 3, browsing), song);
    // The player may restart before the audio clock sees an island tick.
    setMood(0);
  }
  wanted(state(), 4, false);
  setMood(3);
});

test('a failed boss track is skipped and the written score covers a fully offline encounter', () => {
  const m = { mood: 2, encounter: 999 };
  const used = new Set();
  try {
    for (let i = 0; i < 3; i++) {
      const name = wanted(m, i, false);
      assert.ok(bossTracks.includes(name) && !used.has(name));
      used.add(name);
      if (i === 2) assert.equal(wanted({ ...m, encounter: 1000 }, i, false), name);
      TRACKS[name].lost = true;
    }
    assert.equal(wanted(m, 5, false), null);
    assert.equal(wanted(m, 6, false), null);
  } finally {
    for (const name of bossTracks) delete TRACKS[name].lost;
    wanted(title, 7, false);
  }
});

test('missing menu audio falls back to the existing quiet track', () => {
  TRACKS.ash.lost = true;
  try {
    assert.equal(wanted(title, 0, false), 'crown');
    assert.equal(wanted(island, 1, true), 'crown');
  } finally {
    delete TRACKS.ash.lost;
  }
});

test('Explore and the Sandbox play the title theme through every mood and ask for no other recording', async () => {
  const { fetchTracks, _tracks: walk } = await import('../js/tracks.js?walk');
  const { Audio: was, fetch: got } = globalThis, asked = [];
  globalThis.Audio = class {};
  globalThis.fetch = async (url) => { asked.push(String(url)); return { ok: true, arrayBuffer: async () => new ArrayBuffer(4) }; };
  try {
    await fetchTracks(true);
    assert.equal(asked.length, 0);
    assert.deepEqual(Object.keys(walk.TRACKS).filter((k) => walk.TRACKS[k].el), ['ash']);
    assert.match(String(walk.TRACKS.ash.el.src), /music\/cathedral-of-ash\.mp3$/);
    for (const mood of [0, 1, 2, 3]) assert.equal(walk.wanted({ mood }, 1, false), 'ash');
  } finally {
    Object.assign(globalThis, { Audio: was, fetch: got });
  }
});
