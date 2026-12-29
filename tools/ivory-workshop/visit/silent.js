// This art review runs silently and has no audio dependencies.
export function mix() {
  return { on: false, all: 0, fx: 0, music: 0 };
}
export const start = () => {};
export const isOn = () => false;
export {
  start as sfx,
  start as setMood,
  start as step,
  start as islandSound,
  start as pause,
  start as titleMusic,
  start as hitSound,
  start as landingSound,
  start as loadHuntSounds,
  start as setOn,
  start as setMix,
  isOn as needsMusicTap,
};
