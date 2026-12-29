(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = q => document.querySelectorAll(q);
  const { index, plan, stops, pairs } = JSON.parse($('data').textContent);
  const pad = n => String(n).padStart(2, '0');
  const uri = item => 'data:image/webp;base64,' + $('negative-' + item.key).textContent;
  const mod = (n, len) => ((n % len) + len) % len;
  const viewFor = (c, id) => c.views.find(v => v.id === id);
  const mark = (elem, value) =>
    value ? elem.setAttribute('aria-current', 'true') : elem.removeAttribute('aria-current');
  const compact = matchMedia('(max-width: 940px)');
  const images = index.reduce((count, c) => count + c.views.length, 0);
  let current,
    shot,
    enlarged = false;
  function label(value) {
    const node = document.createElement('div');
    node.className = 'label';
    node.textContent = value;
    return node;
  }
  function button(title, action, parent, cls = '') {
    const el = document.createElement('button');
    el.className = cls;
    el.onclick = action;
    el.textContent = title;
    parent.append(el);
    return el;
  }
  function leaf(target, n, name, fn) {
    const el = button('', fn, target, 'leaf');
    const number = document.createElement('span');
    number.className = 'no';
    number.textContent = n;
    el.append(number, name);
    return el;
  }
  function sync() {
    const [slug, id] = location.hash.slice(1).split('/');
    const chapter = index.find(c => c.slug === slug) || index[0];
    show(chapter, viewFor(chapter, id) || chapter.views[0]);
  }
  function choose(c, v) {
    const hash = '#' + c.slug + '/' + v.id;
    if (location.hash !== hash) location.hash = hash;
    show(c, v);
  }
  function chapterGo(c) {
    menu(false);
    const same = viewFor(c, shot.id);
    const next = same || c.views.find(v => v.group === shot.group) || c.views[0];
    choose(c, next);
  }
  function move(delta) {
    chapterGo(index[mod(index.indexOf(current) + delta, index.length)]);
  }
  function step(delta) {
    const list = current.views;
    choose(current, list[mod(list.indexOf(shot) + delta, list.length)]);
  }
  function menu(open) {
    $('index').classList.toggle('visible', open);
    $('contents').setAttribute('aria-expanded', String(open));
    if (compact.matches) {
      document.querySelector('main').inert = open;
      $('mast').inert = open;
      if (open) $('index').querySelector('[aria-current]').focus();
    }
  }
  compact.addEventListener('change', () => {
    menu(false);
    $('mast').inert = document.querySelector('main').inert = false;
  });
  function sections(c) {
    $('groups').replaceChildren();
    for (const group of new Set(c.views.map(v => v.group))) {
      const b = button(
        group,
        () =>
          choose(
            c,
            c.views.find(v => v.group === group)
          ),
        $('groups')
      );
      b.dataset.page = group;
    }
  }
  function thumbs(c, group) {
    $('strip').replaceChildren();
    for (const view of c.views.filter(v => v.group === group)) {
      const b = button(view.title, () => choose(c, view), $('strip'), 'thumb');
      b.dataset.key = view.key;
      b.title = view.title;
      const frame = document.createElement('span');
      frame.className = 'image';
      const img = new Image();
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      if (view.phone) img.className = 'narrow';
      img.src = uri(view);
      frame.append(img);
      b.prepend(frame);
    }
  }
  function scrollToItem(container, item) {
    const delta = item.getBoundingClientRect().left - container.getBoundingClientRect().left;
    if (delta < 0 || delta + item.offsetWidth > container.clientWidth)
      container.scrollLeft += delta + item.offsetWidth / 2 - container.clientWidth / 2;
  }
  function show(c, v) {
    if (current === c && shot === v) return;
    if (current !== c) {
      sections(c);
      $('title').textContent = c.name;
      $('area').textContent = c.area;
      $('folio').textContent = (c.start === undefined ? 'Piece ' : 'Court ') + c.serial;
      all('#index .leaf').forEach((item, i) => mark(item, index[i] === c));
    }
    if (current !== c || v.group !== shot.group) thumbs(c, v.group);
    current = c;
    shot = v;
    document.title = c.name + ' · ' + v.title + ' · Cirrus VII';
    $('subject').textContent = v.title;
    $('text').textContent = v.text;
    $('counter').textContent = pad(c.views.indexOf(v) + 1) + ' / ' + pad(c.views.length);
    $('stage').classList.toggle('portrait', !!v.phone);
    const photo = $('plate');
    photo.alt = c.name + ' · ' + v.title + '. ' + v.text;
    photo.src = uri(v);
    $('download').href = photo.src;
    $('download').download = c.serial + '-' + c.slug + '-' + v.id + '.webp';
    all('#groups button').forEach(b => b.setAttribute('aria-pressed', String(v.group === b.dataset.page)));
    all('#strip button').forEach(b => mark(b, +b.dataset.key === v.key));
    requestAnimationFrame(() => {
      const item = $('strip').querySelector('[aria-current]');
      if (item) scrollToItem($('strip'), item);
    });
    if ($('lens').open) showLarge();
  }
  function showLarge() {
    $('largeTitle').textContent = current.serial + '  /  ' + current.name;
    $('lensCap').textContent =
      shot.title + '  ·  ' + pad(current.views.indexOf(shot) + 1) + ' / ' + pad(current.views.length);
    $('full').src = $('plate').src;
    $('full').alt = $('plate').alt;
    zoom(false);
  }
  function zoom(on, x, y) {
    const el = $('glass'),
      img = $('full');
    if (!img.naturalWidth && on) return;
    const before = el.getBoundingClientRect();
    const fit = Math.min(el.clientWidth / img.naturalWidth, el.clientHeight / img.naturalHeight);
    const dx = x == null ? 0 : (x - before.left - before.width / 2) / fit;
    const dy = y == null ? 0 : (y - before.top - before.height / 2) / fit;
    enlarged = on;
    el.classList.toggle('zoomed', on);
    $('zoomButton').setAttribute('aria-pressed', String(on));
    const scale = on ? Math.max(1, fit * 1.87) : 1;
    img.style.width = on ? Math.round(img.naturalWidth * scale) + 'px' : '';
    img.style.height = on ? Math.round(img.naturalHeight * scale) + 'px' : '';
    el.scrollLeft = on ? (el.scrollWidth - el.clientWidth) / 2 + dx * scale : 0;
    el.scrollTop = on ? (el.scrollHeight - el.clientHeight) / 2 + dy * scale : 0;
  }
  function enlarge() {
    if ($('lens').open) {
      $('lens').close();
      return;
    }
    $('lens').showModal();
    showLarge();
  }
  function swipe(el, large) {
    let start,
      moved = false;
    const stop = () => {
      el.classList.remove('dragging');
      start = null;
    };
    el.onpointerdown = e => {
      if (e.button !== 0 || !e.isPrimary) return;
      moved = false;
      start = { x: e.clientX, y: e.clientY, top: el.scrollTop, left: el.scrollLeft };
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = e => {
      if (!start || !e.isPrimary) return;
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 7) moved = true;
      if (large && enlarged && e.pointerType === 'mouse' && moved) {
        el.classList.add('dragging');
        el.scrollTop = start.top - dy;
        el.scrollLeft = start.left - dx;
      }
    };
    el.onpointerup = e => {
      if (!start || !e.isPrimary) return;
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if ((!large || !enlarged) && Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
        moved = true;
        step(dx < 0 ? 1 : -1);
      }
      stop();
    };
    el.onpointercancel = stop;
    el.onclick = e => {
      if (moved && e.detail !== 0) return;
      if (large) zoom(!enlarged, e.clientX, e.clientY);
      else enlarge();
    };
  }

  function visit(p) {
    const chapter = index.find(c => c.slug === p.stage);
    $('map').close();
    choose(chapter, viewFor(chapter, p.view));
  }
  function drawPlan() {
    $('plan').innerHTML = plan;
    all('.room').forEach((el, i) => {
      const p = stops[i];
      el.onclick = () => visit(p);
      el.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          visit(p);
        }
      };
      leaf($('stops'), pad(1 + i), p.stop, () => visit(p));
    });
  }
  function openMap() {
    const landing = shot.step ?? current.start ?? { A: 1, B: 0, C: 23 }[current.serial];
    all('.room').forEach((el, i) => mark(el, i === landing));
    all('#stops button').forEach((el, i) => mark(el, i === landing));
    $('map').showModal();
    const row = $('stops').querySelector('[aria-current]');
    $('stops').scrollTop +=
      row.getBoundingClientRect().top -
      $('stops').getBoundingClientRect().top -
      $('stops').clientHeight / 2 +
      row.clientHeight / 2;
  }
  // Each study reuses two of the plates. The filters affect only the dialog.
  const both = $('pair'),
    split = $('split'),
    compare = $('compare'),
    pick = $('pick');
  const originals = new Map();
  for (const chapter of index) for (const view of chapter.views) originals.set(view.key, { chapter, view });
  for (const [i, study] of pairs.entries()) pick.add(new Option(study.name, String(i)));
  function displayMode(slide) {
    both.classList.toggle('sliding', slide);
    split.hidden = !slide;
    $('together').setAttribute('aria-pressed', String(!slide));
    $('slider').setAttribute('aria-pressed', String(slide));
  }
  function position() {
    both.style.setProperty('--split', split.value + '%');
    split.setAttribute('aria-valuetext', split.value + ' percent of A');
  }
  function changePair(n) {
    const i = mod(n, pairs.length);
    const { keys, slide, text } = pairs[i];
    pick.selectedIndex = i;
    $('sequence').textContent = pad(i + 1) + ' / ' + pad(pairs.length);
    keys.forEach((key, side) => {
      const { chapter, view } = originals.get(key);
      const img = $(side ? 'second' : 'first');
      img.src = uri(view);
      img.alt = chapter.name + ' · ' + view.title + '. ' + view.text;
      const button = $(side ? 'sourceB' : 'sourceA');
      button.querySelector('strong').textContent = chapter.serial + ' · ' + view.title;
      button.onclick = () => {
        compare.close();
        choose(chapter, view);
      };
    });
    both.classList.toggle('phone', !!originals.get(keys[0]).view.phone);
    $('studyNote').textContent = text;
    split.value = '50';
    position();
    displayMode(slide);
  }
  function openPair() {
    const exact = pairs.findIndex(pair => pair.keys.includes(shot.key));
    const chapter = pairs.findIndex(pair => pair.keys.some(k => originals.get(k).chapter === current));
    changePair(exact >= 0 ? exact : Math.max(0, chapter));
    compare.showModal();
    compare.scrollTop = 0;
  }
  pick.onchange = () => changePair(pick.selectedIndex);
  $('studyBack').onclick = () => changePair(pick.selectedIndex - 1);
  $('studyNext').onclick = () => changePair(pick.selectedIndex + 1);
  $('pairButton').onclick = openPair;
  $('together').onclick = () => displayMode(false);
  $('slider').onclick = () => displayMode(true);
  split.oninput = position;
  for (const key of ['mono', 'crop']) {
    $(key).onclick = () => {
      const on = both.classList.toggle(key);
      $(key).setAttribute('aria-pressed', String(on));
    };
  }
  compare.onclose = () => {
    for (const id of ['first', 'second']) $(id).removeAttribute('src');
  };
  function help() {
    $('game').textContent = shot.url
      ? 'To revisit this part of the game, add the following query to your local Cirrus address on the ivorythrone branch.'
      : 'Open the matching Blender file to edit the architecture. Choose the scene from the top bar and move the playhead to the marked cameras.';
    if (shot.url) {
      const code = document.createElement('code');
      code.textContent = shot.url;
      $('game').append(code);
    }
    $('credit').textContent =
      images + ' views · 12 stages · 3 shared assemblies · All pictures are included in this file.';
    $('help').showModal();
  }
  index.forEach((c, i) => {
    if (i === 0 || i === 12) $('index').append(label(i ? 'Shared assemblies' : 'The palace'));
    const entry = leaf($('index'), c.serial, c.name, () => chapterGo(c));
    entry.dataset.chapter = c.slug;
  });
  drawPlan();
  swipe($('open'), false);
  swipe($('glass'), true);
  $('contents').onclick = () => menu(true);
  $('veil').onclick = () => menu(false);
  $('mapButton').onclick = openMap;
  $('helpButton').onclick = help;
  $('zoomButton').onclick = () => zoom(!enlarged);
  $('lens').onclose = () => {
    zoom(false);
    $('full').removeAttribute('src');
  };
  all('[data-close]').forEach(b => (b.onclick = () => b.closest('dialog').close()));
  all('dialog').forEach(d =>
    d.addEventListener('click', e => {
      if (e.target === d) {
        const box = d.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
          d.close();
      }
    })
  );
  all('[data-step]').forEach(b => (b.onclick = () => step(+b.dataset.step)));
  all('[data-move]').forEach(b => (b.onclick = () => move(+b.dataset.move)));
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || $('help').open || $('map').open) return;
    if ($('index').classList.contains('visible')) {
      if (e.key === 'Escape') {
        menu(false);
        $('contents').focus();
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (compare.open) {
      if (e.target === split || e.target === pick) return;
      if (k === 'arrowright' || k === 'arrowleft') {
        e.preventDefault();
        changePair(pick.selectedIndex + (k === 'arrowright' ? 1 : -1));
      } else if (k === 'c') compare.close();
      return;
    }
    if (k === 'c' && !$('lens').open) openPair();
    else if (k === 'm' && !$('lens').open) openMap();
    else if (k === 'f') enlarge();
    else if (k === 'arrowright' || k === 'arrowleft') step(k === 'arrowright' ? 1 : -1);
    else if (k === 'arrowup' || k === 'arrowdown') move(k === 'arrowdown' ? 1 : -1);
    else return;
    e.preventDefault();
  });
  addEventListener('hashchange', sync);
  sync();
})();
