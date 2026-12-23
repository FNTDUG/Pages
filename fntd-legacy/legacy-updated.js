(function () {
  var box = document.getElementById('ue-last-updated-loader');
  if (!box) return;
  var ORDER = ['exclusive', 'nightmare', 'secret', 'mythic', 'epic', 'rare', 'uncommon'];
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function pick(name) {
    var engine = document.getElementById('unitEngine'), input = document.getElementById('unitSearch');
    if (!engine || !input) return;
    input.value = name;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    engine.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
  Promise.all([get('/fntd-legacy/data/last-updated.json'), get('/inf-data/legacy-units')]).then(function (d) {
    var units = d[1].filter(function (u) { return d[0].indexOf(u.name) !== -1; }).sort(function (a, b) {
      return ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity) || d[0].indexOf(a.name) - d[0].indexOf(b.name);
    });
    if (!units.length) return;
    box.innerHTML = '<div class="updated-panel"><div class="updated-header"><h3>Last Added/Updated</h3></div><div class="updated-body"><div class="updated-grid-wrapper"><div class="updated-grid" id="updatedGrid"></div></div></div></div>';
    var grid = document.getElementById('updatedGrid');
    units.forEach(function (u) {
      var card = document.createElement('div'), img = document.createElement('img');
      card.className = 'updated-card rarity-' + u.rarity;
      card.title = u.name;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('data-unit', u.name);
      card.addEventListener('click', function () { pick(u.name); });
      card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(u.name); } });
      img.src = u.imgNormal;
      img.alt = u.name;
      card.appendChild(img);
      grid.appendChild(card);
    });
  }).catch(function (e) { console.error('Legacy last updated:', e); });
})();
