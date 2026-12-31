// Three Signs and Behind the Veil, finished. One builder owns this file and ../unwritten.js. How it works: README.md.
export const stages = {
  'three-signs': {
    pieces: {}, // name: (k, ...the arguments of the grey piece) => draw. Stands in for piece('name', ...) of ../unwritten.js in this level only
    rooms: {}, // 'room-id': (k, p) => dressing, drawn after the room. It never blocks the way
    roads: {}, // 'road-id': (k, b) => dressing on a bridge
    back: null, // (k) => what stands far off, in the layer 'surrounds'
  },
  'behind-the-veil': { pieces: {}, rooms: {}, roads: {}, back: null },
};
