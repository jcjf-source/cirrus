// The Bindery and The Margins, finished. One builder owns this file and ../bindery.js. How it works: README.md.
export const stages = {
  'the-bindery': {
    pieces: {}, // name: (k, ...the arguments of the grey piece) => draw. Stands in for piece('name', ...) of ../bindery.js in this level only
    rooms: {}, // 'room-id': (k, p) => dressing, drawn after the room. It never blocks the way
    roads: {}, // 'road-id': (k, b) => dressing on a bridge
    back: null, // (k) => what stands far off, in the layer 'surrounds'
  },
  'the-margins': { pieces: {}, rooms: {}, roads: {}, back: null },
};
