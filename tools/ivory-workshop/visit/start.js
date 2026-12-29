(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('journey');
  const phone = matchMedia('(pointer: coarse)').matches;
  if (phone) {
    $('fidelity').value = '0';
    $('walk-first').textContent =
      'Move on the left of the screen and drag on the right to look around. Open Map to jump to another landing.';
  }
  $('preparing').append($('load'));
  form.onsubmit = async event => {
    event.preventDefault();
    if (form.hidden) return;
    const input = new FormData(form);
    form.hidden = true;
    $('preparing').classList.add('busy');
    $('load-status').textContent = 'Unpacking the palace';
    try {
      const data = $('game-pack');
      const raw = Uint8Array.from(atob(data.textContent), c => c.charCodeAt(0));
      data.remove();
      const inputStream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
      const { modules, art } = await new Response(inputStream).json();
      const memory = new Map([['cirrus.picture', input.get('quality')]]);
      const start = input.get('stage');
      const route = start === 'threshold' ? { stage: 'causeway', at: '1' } : { stage: start };
      window.tour = {
        art,
        guide: $('instructions').innerHTML,
        query: '?' + new URLSearchParams({ explore: 'ivory', ...route, class: input.get('hero') }),
        store: {
          getItem: key => memory.get(key) ?? null,
          setItem: (key, value) => memory.set(key, String(value)),
          removeItem: key => memory.delete(key),
        },
      };
      const imports = {};
      for (const [name, code] of Object.entries(modules)) {
        imports[name] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
      }
      const map = document.createElement('script');
      map.type = 'importmap';
      map.textContent = JSON.stringify({ imports });
      document.head.append(map);
      await import('js/loading.js');
      if (window.cirrus?.game.exploring) $('welcome').remove();
    } catch (error) {
      console.error(error);
      $('load-status').textContent = 'Unable to open the palace';
      $('load-error').querySelector('p').textContent =
        'Use a current browser with WebGL 2 and hardware acceleration enabled. Open the downloaded HTML in a separate browser tab.';
      $('load').classList.add('failed');
    }
  };
})();
