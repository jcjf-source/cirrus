// Keep It Dark and The Catalogue, finished. One builder owns this file and ../catalogue.js. How it works: README.md.
export const stages = {
  'keep-it-dark': {
    pieces: {}, // name: (k, ...the arguments of the grey piece) => draw. Stands in for piece('name', ...) of ../catalogue.js in this level only
    rooms: {}, // 'room-id': (k, p) => dressing, drawn after the room. It never blocks the way
    roads: {}, // 'road-id': (k, b) => dressing on a bridge
    back: null, // (k) => what stands far off, in the layer 'surrounds'
  },
  'the-catalogue': { pieces: {}, rooms: {}, roads: {}, back: null },
};
