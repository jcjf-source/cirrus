(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const list = JSON.parse($('chapters').textContent);
  $('chapters').remove();
  const strip = $('strip');
  const name = 'Cirrus-Ivory-Throne';
  let active;
  const tabs = list.map((item, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = item.serial + ' · ' + item.name;
    button.setAttribute('aria-label', button.title);
    const picture = document.createElement('img');
    picture.src = item.image;
    picture.alt = '';
    picture.draggable = false;
    const n = document.createElement('span');
    n.textContent = item.serial;
    button.append(picture, n);
    button.onclick = () => choose(i);
    strip.append(button);
    return button;
  });
  function reveal() {
    const tab = tabs[active];
    const offset = tab.offsetLeft - strip.scrollLeft;
    if (offset < 0 || offset + tab.offsetWidth > strip.clientWidth) {
      strip.scrollLeft = tab.offsetLeft + (tab.offsetWidth - strip.clientWidth) / 2;
    }
  }
  function show() {
    const i = list.findIndex(item => item.slug === location.hash.slice(1));
    active = Math.max(0, i);
    const c = list[active];
    tabs.forEach((tab, j) => {
      if (active === j) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    });
    $('photo').src = c.image;
    $('photo').alt = 'Open the gallery for ' + c.name;
    for (const id of ['serial', 'area', 'lead', 'piece']) $(id).textContent = c[id];
    $('place').textContent = c.name;
    $('count').textContent = c.count + ' views';
    $('number').textContent = 'Page ' + c.page;
    $('visit').href = name + '-Walk.html#' + c.slug;
    $('frame').href = $('gallery').href = name + '.html#' + c.slug + '/arrival';
    $('table').href = name + '-3D.html#' + c.serial;
    $('drawing').href = name + '.pdf#page=' + c.page;
    reveal();
  }
  function choose(i) {
    const j = (i + list.length) % list.length;
    location.hash = list[j].slug;
    if (strip.contains(document.activeElement)) tabs[j].focus({ preventScroll: true });
  }
  $('prev').onclick = () => choose(active - 1);
  $('next').onclick = () => choose(active + 1);
  window.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      choose(active + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  window.addEventListener('resize', reveal);
  window.addEventListener('hashchange', show);
  show();
})();
