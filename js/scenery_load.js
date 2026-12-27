// The cast and the world request the same scenery in parallel. Keep each
// cached bundle's original file promises available to either caller.
const sources = new WeakMap();

export function sceneryBundle(files, prepare, fallback) {
  const ready = Promise.all(files).then(prepare, fallback);
  sources.set(ready, files.flatMap(file => sources.get(file) ?? file));
  return ready;
}

export function awaitScenery(bundles, progress) {
  const ready = Promise.all(bundles);
  if (!progress) return ready;
  const files = new Set(bundles.flatMap(bundle => sources.get(bundle) ?? []));
  let done = 0;
  const settled = () => { progress?.(++done, files.size); };
  for (const file of files) file.then(settled, settled);
  // One missing sheet can take its bundle back to the original geometry.
  // Its other files may still arrive after construction has started.
  return ready.finally(() => { progress = undefined; });
}
