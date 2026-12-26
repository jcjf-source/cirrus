// Each recorded ending has a matching score for slow connections and offline play.
// Return to the island during the last chord's decay. All four finish on E minor.
const em = [28, 40, 47, 55, 59, 64, 67], full = [28, 40, 47, 52, 55, 59, 64, 67],
  am = [33, 45, 52, 60, 64, 69], b = [35, 42, 47, 51, 59, 63, 66];

export const ENDINGS = {
  cathedral: { rest: 7.4, chords: [[0, 1.94, em], [2.08, 1.88, b], [4.1, 2.33, full]] },
  vespers: { rest: 7.3, chords: [[0, 2.06, am], [2.19, 4.12, full]] },
  vault: { rest: 7.6, chords: [
    [0, 1.56, [36, 43, 48, 55, 60, 64, 67]], [1.68, 1.2, am], [2.97, 2.14, b], [5.18, 1.4, full],
  ] },
  halo: { rest: 6.1, chords: [[0, 5.12, [28, 40, 52, 59, 64, 66, 67, 71, 76]]] },
};

// Play every ending once before refilling. The last one played cannot
// start the next group, even on consecutive rematches of the same boss.
export function endingRotation(random = Math.random) {
  let last, bag = [];
  return () => {
    if (!bag.length) bag = Object.keys(ENDINGS);
    const choices = bag.filter(name => name !== last);
    last = choices[Math.floor(random() * choices.length)];
    bag.splice(bag.indexOf(last), 1);
    return last;
  };
}
