(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { items, modules } = JSON.parse($('register').textContent);
  $('register').remove();
  const imports = {};
  for (const [name, code] of Object.entries(modules))
    imports[name] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  const map = document.createElement('script');
  map.type = 'importmap';
  map.textContent = JSON.stringify({ imports });
  document.head.append(map);
  function bytes(id) {
    const encoded = $(id).textContent;
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
    const raw = atob(encoded);
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
    return data;
  }
  const colours = new Map();
  async function unpack(record) {
    const source = new Blob([bytes('model-' + record.id)])
      .stream()
      .pipeThrough(new DecompressionStream('gzip'));
    const buffer = await new Response(source).arrayBuffer();
    const view = new Uint8Array(buffer);
    for (const { index, offset } of record.pictures) {
      if (!colours.has(index)) colours.set(index, bytes('pigment-' + index));
      view.set(colours.get(index), offset);
    }
    return buffer;
  }
  const pressed = id => $(id).getAttribute('aria-pressed') === 'true';
  const press = (id, on) => $(id).setAttribute('aria-pressed', on);
  const icon = (id, symbol) =>
    $(id)
      .querySelector('use')
      .setAttribute('href', '#' + symbol);
  const fmt = n => n.toFixed(3).replace(/\.?0+$/, '');
  const num = n => String(n).padStart(2, '0');
  const touch = matchMedia('(pointer:coarse)').matches;
  const controls = touch
    ? 'Drag to orbit and pinch to zoom.'
    : 'Drag to orbit, scroll to zoom and right-drag to pan.';
  const mechanism = {
    '05': 'Grille swing',
    '07': 'Royal balance',
    '08': 'Door travel',
    C: 'Suspension test',
  };
  const first = items.findIndex(item => item.id === location.hash.slice(1));
  let active = Math.max(0, first),
    generation = 0,
    studio,
    length = 0,
    restore = false;
  function message(label) {
    if ($('message').textContent === label) return;
    $('message').textContent = label;
    $('message').hidden = !label;
  }
  function notes(part) {
    const item = items[active];
    if (part) {
      const pin = part.origin.map(n => fmt(n)).join(', ');
      $('help').textContent =
        'Pivot (X, Y, Z) · ' +
        pin +
        ' m. ' +
        (item.animated ? 'Measurements at the first frame. ' : '') +
        'Choose Show all parts to return.';
    } else {
      $('help').textContent =
        controls +
        (item.parts.length > 1 ? ' Select a piece to see it alone.' : '') +
        (item.animated ? ' Dimensions at the first frame.' : '');
    }
  }
  function describe(index) {
    const item = items[active];
    const part = item.parts[index];
    $('part').value = index;
    $('restore').hidden = !part;
    const sum = part ? part.triangles : item.parts.reduce((n, p) => n + p.triangles, 0);
    $('faces').textContent = sum.toLocaleString('en-GB') + ' triangles';
    const size = (part || item).size;
    ['width', 'height', 'depth'].forEach((id, i) => {
      const unit = document.createElement('small');
      unit.textContent = ' m';
      $(id).replaceChildren(fmt(size[i]), unit);
    });
    notes(part);
  }
  function isolate(index) {
    describe(index);
    studio?.framePart(index);
  }
  function motion(on) {
    $('play').setAttribute('aria-label', on ? 'Pause motion' : 'Play motion');
    $('play').title = on ? 'Pause motion' : 'Play motion';
    icon('play', on ? 'pauseIcon' : 'playIcon');
  }
  function seek(t) {
    const f = Math.round(t * 24);
    $('time').value = String(f);
    $('time').setAttribute('aria-valuetext', 'Frame ' + (f + 1) + ' of ' + (Number($('time').max) + 1));
    $('frame').textContent = f + 1 + ' / ' + (Number($('time').max) + 1);
  }
  const narrow = matchMedia('(max-width:640px)');
  function optionNames() {
    $('angle').options[0].textContent = narrow.matches ? 'Study' : 'Three-quarter';
    $('angle').options[6].textContent = narrow.matches ? 'Base' : 'Underside';
  }
  narrow.addEventListener('change', optionNames);
  optionNames();
  function angle(name) {
    if (name) $('angle').value = name;
    return $('angle').value;
  }
  function scale(pitch) {
    const units = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100];
    const unit = units.find(n => n / pitch >= 50) || 100;
    $('scale').style.width = unit / pitch + 'px';
    $('scale').textContent = unit < 1 ? Math.round(unit * 1000) + ' mm' : unit + ' m';
  }
  function mark(xy, d) {
    const box = $('marks');
    box.toggleAttribute('hidden', !xy.length);
    $('value').hidden = xy.length !== 2;
    if (pressed('measure')) message(['Select the first point', 'Select the second point', ''][xy.length]);
    if (!xy.length) return;
    const [line, a, b] = box.children;
    line.toggleAttribute('hidden', xy.length < 2);
    b.toggleAttribute('hidden', xy.length < 2);
    xy.forEach(([x, y], i) => {
      const pin = i ? b : a;
      pin.setAttribute('cx', x);
      pin.setAttribute('cy', y);
      line.setAttribute('x' + (i + 1), x);
      line.setAttribute('y' + (i + 1), y);
    });
    if (xy.length === 2) {
      const [u, v] = xy;
      $('value').textContent = d >= 1 ? d.toFixed(3) + ' m' : (d * 1000).toFixed(1) + ' mm';
      $('value').style.left = Math.max(59, Math.min($('scene').clientWidth - 59, (u[0] + v[0]) / 2)) + 'px';
      $('value').style.top =
        Math.max(22, Math.min($('scene').clientHeight - 22, (u[1] + v[1]) / 2 - 22)) + 'px';
    }
  }
  function measure(on) {
    press('measure', on);
    $('view').classList.toggle('measuring', on);
    if (on) {
      studio.setSpin(false);
      studio.setMotion(false);
    } else message('');
    studio.measure(on);
  }
  function wide(on) {
    $('study').classList.toggle('wide', on);
    if (on) $('bench').append($('motion'));
    else {
      $('information').before($('motion'));
      visibleTab(tabs[active]);
    }
    $('widen').setAttribute('aria-label', on ? 'Return to register' : 'Expand view');
    $('widen').title = on ? 'Return to register (F)' : 'Expand view (F)';
    press('widen', on);
    icon('widen', on ? 'return' : 'expand');
  }
  function availability(ok) {
    restore = !ok;
    $('poster').hidden = ok;
    if (!ok) delete $('study').dataset.ready;
    if (ok && $('save').href) $('study').dataset.ready = items[active].id;
    message(ok ? '' : 'Graphics paused. Waiting for the display to return.');
  }
  const fixed = 'Still view · Enable WebGL 2 to turn the model';
  const tabs = items.map((item, i) => {
    const button = document.createElement('button');
    button.title = item.id + ' · ' + item.name;
    button.setAttribute('aria-label', button.title);
    const image = document.createElement('img');
    image.src = 'data:image/webp;base64,' + $('poster-' + item.id).textContent;
    image.alt = '';
    image.draggable = false;
    const tag = document.createElement('span');
    tag.textContent = item.id;
    button.append(image, tag);
    button.onclick = () => select(i);
    $('row').append(button);
    return button;
  });
  function visibleTab(button) {
    const bar = $('row');
    const delta = button.offsetLeft - bar.offsetLeft;
    if (delta < bar.scrollLeft || delta + button.offsetWidth > bar.scrollLeft + bar.clientWidth)
      bar.scrollLeft = delta - (bar.clientWidth - button.offsetWidth) / 2;
  }
  async function select(i) {
    const serial = ++generation;
    active = (i + items.length) % items.length;
    const item = items[active];
    if (pressed('measure')) measure(false);
    studio?.clear();
    delete $('study').dataset.ready;
    $('bar').inert = true;
    $('view').inert = true;
    $('widen').disabled = true;
    $('part').disabled = true;
    $('motion').hidden = true;
    $('poster').hidden = false;
    $('poster').src = tabs[active].firstChild.src;
    $('poster').alt = item.name;
    document.title = item.name + ' · The Ivory Throne';
    $('study').querySelector('aside').scrollTop = 0;
    $('count').textContent = num(active + 1) + ' / ' + items.length;
    $('room').textContent = item.id + '   /   ' + item.stage;
    $('name').textContent = item.name;
    $('caption').textContent = item.description;
    $('part').replaceChildren(
      new Option(item.parts.length > 1 ? 'All ' + item.parts.length + ' parts' : 'Single piece', '-1')
    );
    if (item.parts.length > 1)
      item.parts.forEach((p, k) => $('part').add(new Option(num(k + 1) + ' · ' + p.label, String(k))));
    describe(-1);
    tabs.forEach((b, k) => {
      if (active === k) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    visibleTab(tabs[active]);
    if ($('save').href) URL.revokeObjectURL($('save').href);
    $('save').removeAttribute('href');
    message('Preparing ' + item.name.toLowerCase());
    try {
      const buffer = await unpack(item);
      if (generation !== serial) return;
      $('save').download = item.file;
      $('save').href = URL.createObjectURL(new Blob([buffer], { type: 'model/gltf-binary' }));
      if (!studio) {
        $('widen').disabled = false;
        message(fixed);
        $('help').textContent = 'Save GLB includes the complete model and textures.';
        return;
      }
      const duration = await studio.show(buffer, item);
      if (generation !== serial) return;
      length = duration;
      if (length) {
        $('time').max = Math.round(length * 24);
        $('motion').hidden = false;
        $('hinges').textContent = mechanism[item.id] + '   ·   24 fps';
        seek(0);
      }
      $('bar').inert = false;
      $('view').inert = false;
      $('widen').disabled = false;
      $('part').disabled = item.parts.length < 2;
      await new Promise(requestAnimationFrame);
      if (generation !== serial || restore) return;
      $('poster').hidden = true;
      message('');
      $('study').dataset.ready = item.id;
    } catch (err) {
      if (generation !== serial) return;
      console.error(err);
      message('Unable to unpack this model. Use a current browser.');
    }
  }

  $('prev').onclick = () => select(active - 1);
  $('next').onclick = () => select(active + 1);
  $('angle').onchange = () => studio.fit(angle());
  $('reset').onclick = () => studio.fit();
  $('restore').onclick = () => isolate(-1);
  $('part').onchange = e => isolate(Number(e.target.value));
  $('time').oninput = () => studio.seek(Math.min(length, Number($('time').value) / 24));
  $('play').onclick = () => studio.setMotion($('play').getAttribute('aria-label') === 'Play motion');
  $('light').oninput = e => studio.turnLight(Number(e.target.value));
  $('spin').onclick = () => studio.setSpin(!pressed('spin'));
  $('grid').onclick = () => {
    const on = !pressed('grid');
    press('grid', on);
    $('scale').hidden = !on;
    studio.toggleGrid(on);
  };
  $('measure').onclick = () => measure(!pressed('measure'));
  $('widen').onclick = () => wide(!pressed('widen'));
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === 'Escape') {
      if (pressed('measure')) measure(false);
      else if (pressed('widen')) wide(false);
      else if (!$('restore').hidden) isolate(-1);
      return;
    }
    if (e.target.matches('select,input')) return;
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'arrowright') {
      e.preventDefault();
      select(active + (key === 'arrowleft' ? -1 : 1));
    }
    const button = { f: 'widen', r: 'reset', t: 'spin', g: 'grid', m: 'measure' }[key];
    if (button && $('study').dataset.ready) $(button).click();
  });
  async function boot() {
    try {
      const gl = $('view').getContext('webgl2', { alpha: true, antialias: true });
      if (gl) {
        const { createStudio } = await import('studio/light');
        studio = createStudio($('view'), {
          isolate,
          mark,
          seek,
          angle,
          scale,
          play: motion,
          spin: on => press('spin', on),
          availability,
        });
      }
    } catch (error) {
      console.warn('WebGL studio unavailable', error);
    }
    if (!studio) $('study').classList.add('static');
    await select(active);
  }
  boot();
})();
