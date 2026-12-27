// The game and the leaderboard server (server/scores.js) apply the same rule.
// Letters, digits and light punctuation from any script. No markup, no stacks of accents.
export function cleanName(raw) {
  if (typeof raw !== 'string' || raw.length > 200) return null;
  const name = raw.normalize('NFKC').trim().replace(/ +/g, ' ');
  return [...name].length <= 20 && /^[\p{L}\p{N}]\p{M}{0,2}(?:[\p{L}\p{N} _.'’-]\p{M}{0,2})*$/u.test(name) ? name : null;
}
