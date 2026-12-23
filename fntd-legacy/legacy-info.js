(function () {
  var panel = document.getElementById('ug-info-panel');
  var overlay = document.getElementById('ug-info-overlay');
  if (!panel || !overlay) return;

  var ENGINE = '/fntd-legacy/legacy-engine/';
  var ICONS = 'https://images.fntduserguide.com/';
  var RARITIES = ['nightmare', 'secret', 'exclusive', 'mythic', 'epic', 'rare', 'uncommon'];
  var ATTACKS = [
    { name: 'AOE', test: /^aoe/i, desc: '' },
    { name: 'Cone AOE', test: /^cone/i, desc: 'Damages enemies in a forward-facing spread that widens with distance.' },
    { name: 'Continuous', test: /^continuous/i, desc: 'Continuously attacks enemies while they stay in range.' },
    { name: 'Dual', test: /^dual/i, desc: '' },
    { name: 'Explosion', test: /^explosion/i, desc: 'Damages enemies within a circular radius around a target point.' },
    { name: 'Full AOE', test: /^full/i, desc: 'Damages every enemy currently in this unit\u2019s range.' },
    { name: 'Line', test: /^line/i, desc: 'Damages all enemies in a straight path extending from the unit.' },
    { name: 'Melee', test: /^melee/i, desc: '' },
    { name: 'Single', test: /^single/i, desc: 'Damages one enemy per attack.' },
    { name: 'Support', test: /^support/i, desc: 'Boosts other units within its range.' }
  ];

  var units = [], unitMap = {}, enchants = [], presents = {}, values = [];
  var rows = [], ready = null, scrollY = 0, searchTimer = null, adDone = false;
  var spins = new Map(), FRAMES = ['/', '-', '\\', '|'];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function byId(id) { return document.getElementById(id); }
  function rank(r) { var i = RARITIES.indexOf(String(r || '').toLowerCase()); return i === -1 ? RARITIES.length : i; }
  function byRarity(a, b) { return rank(a.rarity) - rank(b.rarity) || a.name.localeCompare(b.name); }
  function unitUrl(name) { return ENGINE + encodeURIComponent(name.split(' ').join('-')); }
  function feed(name) {
    return fetch('/inf-data/legacy-' + name).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function badge(o) {
    var rar = String(o.rarity || '').toLowerCase();
    var b = el('span', 'inf-img' + (!o.color && rar ? ' inf-rarity-' + rar : ''));
    if (o.color) b.style.background = o.color;
    else if (!rar) b.style.background = 'rgba(25,24,40,.9)';
    if (o.image) {
      var i = el('img');
      i.src = o.image;
      i.alt = '';
      i.loading = 'lazy';
      b.appendChild(i);
    } else if (o.label) b.appendChild(el('span', 'inf-btxt', o.label));
    return b;
  }
  function head(o) {
    var r = el('div', 'le-inf-head');
    r.appendChild(badge(o));
    r.appendChild(el('h4', '', o.name));
    return r;
  }
  function unitLinks(list) {
    var p = el('p', 'le-inf-units');
    list.slice().sort(byRarity).forEach(function (u, i) {
      if (i) p.appendChild(document.createTextNode(', '));
      var a = el('a', '', u.name);
      a.href = unitUrl(u.name);
      p.appendChild(a);
    });
    return p;
  }
  function add(section, label, item, node) {
    byId('inf-' + section + '-inner').appendChild(node);
    rows.push({ name: item.name, image: item.image, rarity: item.rarity, color: item.color, label: item.label, section: section, title: label, node: node });
  }

  function drawAttacks() {
    ATTACKS.forEach(function (a) {
      var using = units.filter(function (u) { return a.test.test(u.attackType || ''); });
      if (!using.length) return;
      var c = el('div', 'inf-card');
      c.appendChild(el('h4', '', a.name));
      if (a.desc) c.appendChild(el('p', '', a.desc));
      c.appendChild(unitLinks(using));
      add('attack-types', 'Attack Types', a, c);
    });
  }
  function enchantLabel(name) {
    var tier = /\s(I{1,3})$/.exec(name);
    return tier ? tier[1] : name.split(' ').map(function (w) { return w.charAt(0); }).join('');
  }
  function drawEnchants() {
    enchants.forEach(function (e) {
      var item = { name: e.name, color: e.color, label: enchantLabel(e.name) };
      var c = el('div', 'inf-card');
      c.appendChild(head(item));
      var boost = String(e.description || '');
      if (/^Speed/.test(e.name)) boost = boost.replace('+', '-');
      c.appendChild(el('p', '', boost));
      c.appendChild(el('p', '', e.chance + '% from Enchanting'));
      add('enchants', 'Enchants', item, c);
    });
  }
  function drawPresents() {
    Object.keys(presents).map(function (n) {
      return Object.assign({ name: n }, presents[n]);
    }).sort(byRarity).forEach(function (p) {
      var c = el('div', 'inf-card');
      var top = el('button', 'le-inf-exp');
      top.type = 'button';
      top.setAttribute('aria-expanded', 'false');
      top.appendChild(badge(p));
      top.appendChild(el('h4', '', p.name));
      var arrow = el('span', 'le-inf-arrow', '/');
      top.appendChild(arrow);
      var body = el('div', 'inf-exp-body');
      var inner = el('div', 'le-inf-rewards');
      var list = el('div', 'le-inf-list');
      (p.rewards || []).slice().sort(byRarity).forEach(function (r) {
        var u = unitMap[r.name.toLowerCase()];
        var row = el(u ? 'a' : 'div', 'inf-reward-row');
        if (u) row.href = unitUrl(u.name);
        row.appendChild(badge({ image: u && u.imgNormal, rarity: r.rarity }));
        row.appendChild(el('span', 'inf-reward-name', r.name + (r.type && !u ? ' (' + r.type + ')' : '')));
        row.appendChild(el('span', 'inf-reward-chance', r.chance != null ? r.chance + '%' : ''));
        list.appendChild(row);
      });
      inner.appendChild(list);
      body.appendChild(inner);
      top.addEventListener('click', function () {
        var open = !body.classList.contains('ov-open');
        Array.prototype.forEach.call(panel.querySelectorAll('.le-inf-exp[aria-expanded="true"]'), function (b) {
          b.setAttribute('aria-expanded', 'false');
          b.querySelector('.le-inf-arrow').textContent = '/';
          b.nextSibling.classList.remove('ov-open');
        });
        body.classList.toggle('ov-open', open);
        top.setAttribute('aria-expanded', String(open));
        arrow.textContent = open ? '-' : '/';
      });
      c.appendChild(top);
      c.appendChild(body);
      add('presents', 'Presents', p, c);
    });
  }
  function drawShiny() {
    var c = el('div', 'inf-card');
    c.appendChild(head({ name: 'Shiny', rarity: 'shiny' }));
    c.appendChild(el('p', '', '+10% Damage'));
    c.appendChild(el('p', '', '+10% Range instead on Support units'));
    add('shiny', 'Shiny', { name: 'Shiny', rarity: 'shiny' }, c);
  }
  function drawEffects() {
    var slow = [];
    units.forEach(function (u) {
      (u.passives || []).forEach(function (p) { if (/slow/i.test(p.text)) slow.push({ unit: u, text: p.text }); });
    });
    if (!slow.length) return;
    var item = { name: 'Slow', image: ICONS + 'slow.webp', color: 'linear-gradient(135deg,#7fc7dd,#2690b0)' };
    var c = el('div', 'inf-card');
    c.appendChild(head(item));
    c.appendChild(el('p', '', 'Reduces enemy movement speed by a %'));
    slow.forEach(function (s) {
      var m = /(\d+%) for ([\d.]+) second/.exec(s.text);
      var p = el('p', 'le-inf-units');
      var a = el('a', '', s.unit.name);
      a.href = unitUrl(s.unit.name);
      p.appendChild(a);
      p.appendChild(document.createTextNode(m ? ': ' + m[1] + ' for ' + m[2] + 's' : ''));
      c.appendChild(p);
    });
    add('status-effects', 'Status Effects', item, c);
  }
  function valueLine(label, v) {
    var d = el('div', 'le-inf-val');
    d.appendChild(el('span', 'le-inf-kind', label));
    d.appendChild(el('strong', '', v && v.value || 'N/A'));
    d.appendChild(el('span', '', v && v.demand ? 'Demand ' + v.demand : ''));
    d.appendChild(el('span', 'le-inf-state' + (v && /drop/i.test(v.state) ? ' down' : v && /ris/i.test(v.state) ? ' up' : ''), v && v.state || ''));
    return d;
  }
  function drawValues() {
    var box = byId('inf-values-inner');
    box.textContent = '';
    var known = values.filter(function (v) { return v.variants.some(function (x) { return x && x.value; }); }).sort(byRarity);
    [['Units', true], ['Items', false]].forEach(function (g) {
      var list = known.filter(function (v) { return !!unitMap[v.name.toLowerCase()] === g[1]; });
      if (!list.length) return;
      box.appendChild(el('div', 'inf-rgroup le-inf-group', g[0]));
      list.forEach(function (v) {
        var u = unitMap[v.name.toLowerCase()];
        var item = { name: v.name, rarity: v.rarity, image: u ? u.imgNormal : v.image };
        var c = el(u ? 'a' : 'div', 'inf-card');
        if (u) c.href = unitUrl(u.name);
        c.appendChild(head(item));
        c.appendChild(valueLine(u ? 'Normal' : 'Value', v.variants[0]));
        if (u) c.appendChild(valueLine('Shiny', v.variants[1]));
        add('values', 'Values', item, c);
      });
    });
    var left = units.length - known.filter(function (v) { return unitMap[v.name.toLowerCase()]; }).length;
    if (!known.length) box.appendChild(el('div', 'inf-rempty', 'Values could not be loaded. Try again later.'));
    else if (left > 0) box.appendChild(el('div', 'inf-rempty', 'The other ' + left + ' units have no value yet.'));
  }

  function load() {
    if (ready) return ready;
    ready = Promise.all([
      feed('units'),
      feed('enchants').catch(function () { return []; }),
      feed('presents').catch(function () { return {}; }),
      window.leValues ? window.leValues().catch(function () { return {}; }) : {}
    ]).then(function (d) {
      units = d[0];
      enchants = d[1];
      presents = d[2];
      values = Object.keys(d[3]).map(function (k) { return d[3][k]; });
      units.forEach(function (u) { unitMap[u.name.toLowerCase()] = u; });
      Array.prototype.forEach.call(panel.querySelectorAll('.rot-wait'), function (w) { w.remove(); });
      drawAttacks();
      drawEnchants();
      drawPresents();
      drawShiny();
      drawEffects();
      drawValues();
    }).catch(function () {
      ready = null;
      rows = [];
      Array.prototype.forEach.call(panel.querySelectorAll('.rot-wait'), function (w) { w.textContent = 'Could not load this. Close and open INFO to try again.'; });
    });
    return ready;
  }

  function fillAd() {
    var ph = panel.querySelector('[data-ad-ph]');
    var clean = byId('cleanModeToggle');
    if (adDone || !ph || clean && clean.classList.contains('on')) return;
    adDone = true;
    var ins = el('ins', 'adsbygoogle');
    ins.style.cssText = 'display:block;text-align:center';
    ins.setAttribute('data-ad-client', 'ca-pub-7017245771068026');
    if (navigator.globalPrivacyControl === true) ins.setAttribute('data-restrict-data-processing', '1');
    ins.setAttribute('data-ad-slot', ph.getAttribute('data-ad-ph'));
    ins.setAttribute('data-ad-layout', 'in-article');
    ins.setAttribute('data-ad-format', 'fluid');
    ph.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { }
    [1600, 4000].forEach(function (ms) {
      setTimeout(function () { if (ins.getAttribute('data-ad-status') === 'unfilled') ph.style.display = 'none'; }, ms);
    });
  }

  function spin(btn, on) {
    var a = btn.querySelector('.inf-drop-arrow'), i = 0;
    clearInterval(spins.get(btn));
    spins.delete(btn);
    a.textContent = '/';
    if (on) spins.set(btn, setInterval(function () { i = (i + 1) % FRAMES.length; a.textContent = FRAMES[i]; }, 135));
  }
  function setDrop(drop, open) {
    var btn = drop.querySelector('.inf-drop-btn');
    drop.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    spin(btn, open);
  }
  function closeDrops(except) {
    Array.prototype.forEach.call(panel.querySelectorAll('.inf-drop.open'), function (d) { if (d !== except) setDrop(d, false); });
  }
  function setMode(m) {
    panel.setAttribute('data-mode', m);
    Array.prototype.forEach.call(panel.querySelectorAll('.inf-mode'), function (b) {
      var on = b.getAttribute('data-mode') === m;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (panel.classList.contains('searching')) clearSearch(false);
    panel.scrollTop = 0;
  }
  function open() {
    scrollY = window.scrollY;
    panel.classList.add('open');
    overlay.classList.add('open');
    document.body.style.cssText += ';position:fixed;top:-' + scrollY + 'px;left:0;right:0';
    fillAd();
    load();
  }
  function close() {
    if (!panel.classList.contains('open')) return;
    panel.classList.remove('open');
    overlay.classList.remove('open');
    ['position', 'top', 'left', 'right'].forEach(function (k) { document.body.style[k] = ''; });
    window.scrollTo(0, scrollY);
    closeDrops();
    clearSearch(false);
  }

  function go(row) {
    clearSearch(false);
    setMode(row.section === 'values' ? 'rot' : 'info');
    if (row.section !== 'values') {
      var drop = byId('inf-' + row.section + '-inner').closest('.inf-drop');
      closeDrops(drop);
      setDrop(drop, true);
    }
    function place() {
      var stick = panel.querySelector('.inf-topstick').offsetHeight;
      panel.scrollTop += row.node.getBoundingClientRect().top - panel.getBoundingClientRect().top - stick - 14;
    }
    place();
    setTimeout(place, 360);
  }
  function paint(q) {
    var out = byId('inf-results'), groups = {}, order = [], hits;
    hits = rows.filter(function (r) { return r.name.toLowerCase().indexOf(q) !== -1; });
    out.textContent = '';
    hits.forEach(function (r) {
      if (!groups[r.title]) { groups[r.title] = []; order.push(r.title); }
      groups[r.title].push(r);
    });
    if (!hits.length) out.appendChild(el('div', 'inf-rempty', 'No matches for \u201c' + q + '\u201d'));
    order.forEach(function (t) {
      var g = el('div', 'inf-rgroup', t + ' ');
      g.appendChild(el('em', '', groups[t].length));
      var items = el('div', 'inf-ritems');
      groups[t].forEach(function (r) {
        var b = el('button', 'inf-card inf-hit');
        b.type = 'button';
        b.appendChild(badge(r));
        var m = el('div', 'inf-hmain');
        m.appendChild(el('h4', '', r.name));
        m.appendChild(el('div', 'inf-hcat', r.title));
        b.appendChild(m);
        b.appendChild(el('span', 'inf-hgo', '\u203a'));
        b.addEventListener('click', function () { go(r); });
        items.appendChild(b);
      });
      out.appendChild(g);
      out.appendChild(items);
    });
    byId('inf-scount').textContent = hits.length + ' RESULT' + (hits.length === 1 ? '' : 'S');
  }
  function search(v) {
    var q = String(v || '').trim().toLowerCase();
    panel.classList.toggle('searching', q.length > 1);
    if (q.length < 2) {
      byId('inf-results').textContent = '';
      byId('inf-scount').textContent = '';
      return;
    }
    load().then(function () { if (byId('inf-q').value.trim().toLowerCase() === q) paint(q); });
  }
  function clearSearch(focus) {
    var i = byId('inf-q');
    clearTimeout(searchTimer);
    i.value = '';
    search('');
    if (focus) i.focus();
  }

  window.ugInfoClose = close;
  window.ugInfoToggle = function () { panel.classList.contains('open') ? close() : open(); };
  window.infMode = setMode;
  window.infToggle = function (btn) {
    var d = btn.closest('.inf-drop');
    closeDrops(d);
    setDrop(d, !d.classList.contains('open'));
  };
  window.infSearch = function (v) { clearTimeout(searchTimer); searchTimer = setTimeout(function () { search(v); }, 130); };
  window.infSearchClear = clearSearch;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
