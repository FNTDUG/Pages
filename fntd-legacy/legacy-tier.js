(function () {
  var root = document.getElementById('ltl');
  if (!root) return;
  var TIERS = ['S', 'A', 'B', 'C', 'D'];
  var RAR = {
    exclusive: ['#33E7FF', '#0A2E33'], nightmare: ['#6A3FC4', '#1b1230'], secret: ['#FF5A07', '#330F01'],
    mythic: ['#FFD90D', '#332D03'], epic: ['#D42BD8', '#27052A'], rare: ['#3F79DA', '#0C172B'], uncommon: ['#4DFF6E', '#103316']
  };
  var ORDER = Object.keys(RAR);
  var KEY = 'fntdl-tier-draft';
  var edit = /[?&]edit\b/.test(location.search);
  var units = [], byName = {}, tiers = {}, query = '', rarity = '', attack = '', chosen = '';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function get(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  function kind(u) { return /^(cone|line|full)/i.test(u.attackType) ? u.attackType.replace(/\s*\d+$/, '').replace(/aoe/i, 'AOE') : u.attackType; }
  function setTiers(src) {
    var seen = {};
    TIERS.forEach(function (t) {
      tiers[t] = ((src && src[t]) || []).filter(function (n) {
        if (!byName[n] || seen[n]) return false;
        seen[n] = 1;
        return true;
      });
    });
  }
  function match(u) {
    return (!query || u.name.toLowerCase().indexOf(query) !== -1) && (!rarity || u.rarity === rarity) && (!attack || kind(u) === attack);
  }
  function place(name, tier, before) {
    if (!name || name === before) return;
    TIERS.forEach(function (t) { tiers[t] = tiers[t].filter(function (n) { return n !== name; }); });
    if (tier) {
      var at = before ? tiers[tier].indexOf(before) : -1;
      tiers[tier].splice(at < 0 ? tiers[tier].length : at, 0, name);
    }
    chosen = '';
    try { localStorage.setItem(KEY, JSON.stringify(tiers)); } catch (e) { }
    draw();
  }
  function card(u, tier) {
    var c = el(edit ? 'div' : 'a', 'lt-unit' + (chosen === u.name ? ' is-picked' : '')), art = el('span', 'lt-art'), img = el('img');
    var colors = RAR[u.rarity] || ['#888', '#222'];
    art.style.setProperty('--rar', colors[0]);
    art.style.setProperty('--fill', colors[1]);
    img.src = u.imgNormal;
    img.alt = '';
    img.loading = 'lazy';
    art.appendChild(img);
    c.appendChild(art);
    c.appendChild(el('span', 'lt-name', u.name));
    c.title = u.name + ', ' + u.rarity.charAt(0).toUpperCase() + u.rarity.slice(1) + ', ' + kind(u);
    if (!edit) { c.href = '/fntd-legacy/legacy-engine/' + encodeURIComponent(u.name.replace(/\s+/g, '-')); return c; }
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    c.draggable = true;
    c.setAttribute('aria-pressed', String(chosen === u.name));
    c.addEventListener('click', function (e) {
      e.stopPropagation();
      if (chosen && chosen !== u.name) { place(chosen, tier, tier ? u.name : ''); return; }
      chosen = chosen ? '' : u.name;
      draw();
    });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
    c.addEventListener('dragstart', function (e) { chosen = u.name; e.dataTransfer.setData('text/plain', u.name); e.dataTransfer.effectAllowed = 'move'; });
    drop(c, tier, u.name);
    return c;
  }
  function drop(node, tier, before) {
    node.addEventListener('dragover', function (e) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; });
    node.addEventListener('drop', function (e) { e.preventDefault(); e.stopPropagation(); place(chosen, tier, tier ? before : ''); });
  }
  function target(node, tier) {
    if (!edit) return;
    node.addEventListener('click', function () { if (chosen) place(chosen, tier); });
    drop(node, tier);
  }
  var board = el('div');
  function draw() {
    var ranked = {}, any = false, filtering = !!(query || rarity || attack);
    board.innerHTML = '';
    TIERS.forEach(function (t) {
      tiers[t].forEach(function (n) { ranked[n] = 1; any = true; });
      var list = tiers[t].map(function (n) { return byName[n]; }).filter(match);
      if (filtering && !list.length && !edit) return;
      var row = el('section', 'lt-row'), box = el('div', 'lt-units'), letter = el('h2', 'lt-letter', t);
      row.setAttribute('data-tier', t);
      row.setAttribute('aria-label', t + ' tier');
      list.forEach(function (u) { box.appendChild(card(u, t)); });
      if (!list.length) box.classList.add('is-empty');
      if (!list.length) box.appendChild(el('p', 'lt-empty', edit ? 'Drop units here' : 'No units ranked here yet'));
      row.appendChild(letter);
      row.appendChild(box);
      target(row, t);
      board.appendChild(row);
    });
    var rest = units.filter(function (u) { return !ranked[u.name] && match(u); });
    if (rest.length || edit) {
      var pool = el('section', 'lt-pool'), grid = el('div', 'lt-units');
      pool.appendChild(el('h2', '', 'Not ranked yet'));
      if (!any && !edit) pool.appendChild(el('p', '', 'Rankings are still being decided. Pick a unit to see its stats.'));
      rest.forEach(function (u) { grid.appendChild(card(u, '')); });
      pool.appendChild(grid);
      target(pool, '');
      board.appendChild(pool);
    }
    if (filtering && !board.querySelector('.lt-unit')) {
      board.innerHTML = '';
      var none = el('section', 'lt-pool');
      none.appendChild(el('h2', '', 'No units found'));
      var hint = el('p', '', 'Try another name or filter.');
      hint.style.paddingBottom = '16px';
      none.appendChild(hint);
      board.appendChild(none);
    }
  }
  function select(label, options, onPick) {
    var s = el('select', 'lt-pick');
    s.setAttribute('aria-label', label);
    s.appendChild(new Option(label, ''));
    options.forEach(function (o) { s.appendChild(new Option(o.charAt(0).toUpperCase() + o.slice(1), o)); });
    s.addEventListener('change', function () { onPick(s.value); draw(); });
    return s;
  }
  function bar() {
    var b = el('div', 'lt-bar'), q = el('input', 'lt-search');
    q.type = 'search';
    q.placeholder = 'Search units';
    q.setAttribute('aria-label', 'Search units');
    q.addEventListener('input', function () { query = q.value.trim().toLowerCase(); draw(); });
    b.appendChild(q);
    b.appendChild(select('All rarities', ORDER.filter(function (r) { return units.some(function (u) { return u.rarity === r; }); }), function (v) { rarity = v; }));
    b.appendChild(select('All attack types', units.map(kind).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort(), function (v) { attack = v; }));
    if (edit) {
      var copy = el('button', 'lt-btn', 'Copy tierlist'), reset = el('button', 'lt-btn lt-btn--plain', 'Start over');
      copy.type = reset.type = 'button';
      copy.addEventListener('click', function () {
        var d = new Date(), text = JSON.stringify({ updated: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), tiers: tiers }, null, 2);
        navigator.clipboard.writeText(text).then(function () { copy.textContent = 'Copied'; }, function () { window.prompt('Copy this:', text); });
        setTimeout(function () { copy.textContent = 'Copy tierlist'; }, 1800);
      });
      reset.addEventListener('click', function () {
        if (!window.confirm('Put every unit back to the saved tierlist?')) return;
        try { localStorage.removeItem(KEY); } catch (e) { }
        chosen = '';
        setTiers(saved);
        draw();
      });
      b.appendChild(copy);
      b.appendChild(reset);
      b.appendChild(el('p', 'lt-help', 'Drag a unit into a tier, or select it and then select a tier. Select another unit to go in front of it. Your changes stay in this browser until you copy them.'));
    }
    return b;
  }
  var saved = null;
  Promise.all([get('/inf-data/legacy-units'), get('/fntd-legacy/data/tierlist.json')]).then(function (d) {
    units = d[0].slice().sort(function (a, b) { return ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity) || a.name.localeCompare(b.name); });
    units.forEach(function (u) { byName[u.name] = u; });
    saved = d[1].tiers;
    var draft = null;
    if (edit) { try { draft = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } }
    setTiers(draft || saved);
    root.classList.toggle('is-edit', edit);
    root.innerHTML = '';
    root.appendChild(bar());
    root.appendChild(board);
    draw();
    var stamp = document.getElementById('ltl-updated');
    if (stamp && d[1].updated) { stamp.textContent = 'Last updated ' + d[1].updated; stamp.hidden = false; }
  }).catch(function (e) {
    root.textContent = 'The tierlist could not load. Please refresh.';
    console.error('Legacy tierlist:', e);
  });
})();
