(function () {
  var root = document.getElementById('ltl');
  if (!root) return;
  var SIZE = 10;
  var LISTS = [
    { key: 'general', name: 'General', about: 'The best units overall.' },
    { key: 'starter', name: 'Starter', about: 'The best units to place first.' },
    { key: 'endgame', name: 'Endgame', about: 'The best units for late waves.' }
  ];
  var RAR = {
    exclusive: ['linear-gradient(180deg,#8CFFCB 0%,#14735B 25.1%,#33E7FF 50%,#154A76 74.6%,#4FA4FF 100%)', '#0A2E33'],
    nightmare: ['linear-gradient(180deg,#6a3bc9,#3d2a66)', '#0C0715'],
    secret: ['linear-gradient(180deg,#FF8700,#FF0F0C)', '#330F01'],
    mythic: ['linear-gradient(180deg,#FFF006,#FFD114)', '#332D03'],
    epic: ['linear-gradient(180deg,#8A01A1,#FD34FE)', '#27052A'],
    rare: ['linear-gradient(180deg,#2244B0,#57A4FE)', '#0C172B'],
    uncommon: ['linear-gradient(180deg,#3FFF8E,#5CFF4E)', '#103316']
  };
  var ORDER = Object.keys(RAR);
  var KEY = 'fntdl-top10-draft';
  var BASE = '/fntd-legacy/tierlist';
  var CAMERA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v13H2z"></path><circle cx="12" cy="13" r="4"></circle></svg>';
  var edit = /[?&]edit\b/.test(location.search);
  var units = [], byName = {}, enchants = {}, lists = {}, saved = null, updated = '', mode = 'general', animate = false;
  var board, tabs = {}, about, grid, editor, status;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function get(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  function ordinal(n) { return n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }
  function info(key) { return LISTS.filter(function (l) { return l.key === key; })[0]; }
  function kind(u) { return String(u.attackType || '').replace(/\s*\d+$/, '').replace(/aoe/i, 'AOE'); }
  function price(u) { var l = (u.levels || [])[0]; return l && l.cost != null ? '$' + Number(l.cost).toLocaleString('en-US') : ''; }
  function clean(src) {
    var out = {};
    LISTS.forEach(function (l) {
      var seen = {}, rows = (src && src[l.key]) || [];
      out[l.key] = [];
      for (var i = 0; i < SIZE; i++) {
        var r = rows[i] || {}, ok = byName[r.name] && !seen[r.name];
        if (ok) seen[r.name] = 1;
        out[l.key].push(ok ? { name: r.name, enchant: enchants[r.enchant] ? r.enchant : '', note: String(r.note || '') } : { name: '', enchant: '', note: '' });
      }
    });
    return out;
  }

  function slot(row, i) {
    var u = byName[row.name], li = el('li', 'lt-slot lt-r' + (i + 1) + (u ? '' : ' is-open'));
    var box = el(u ? 'a' : 'div', 'lt-card'), art = el('span', 'lt-art'), text = el('span', 'lt-text');
    if (animate) li.style.animationDelay = i * 25 + 'ms';
    if (u) {
      var look = RAR[u.rarity] || ['#888', '#222'], img = el('img'), cost = price(u), e = enchants[row.enchant];
      box.href = '/fntd-legacy/legacy-engine/' + encodeURIComponent(u.name.replace(/\s+/g, '-'));
      art.style.background = look[0];
      img.src = u.imgNormal;
      img.alt = '';
      img.width = img.height = 420;
      img.style.backgroundColor = look[1];
      art.appendChild(img);
      if (cost) {
        var tag = el('span', 'lt-cost', cost);
        tag.title = 'Placement cost';
        art.appendChild(tag);
      }
      text.appendChild(el('span', 'lt-name', u.name));
      text.appendChild(el('span', 'lt-type', kind(u)));
      if (e) {
        var ench = el('span', 'lt-ench'), dot = el('i');
        dot.style.background = e.color;
        ench.title = 'Best enchant';
        ench.appendChild(dot);
        ench.appendChild(document.createTextNode(e.name));
        text.appendChild(ench);
      }
      if (row.note) text.appendChild(el('span', 'lt-note', row.note));
    } else {
      var q = el('span', 'lt-q', '?');
      q.setAttribute('role', 'img');
      q.setAttribute('aria-label', 'Not ranked yet');
      art.appendChild(q);
    }
    art.insertBefore(el('span', 'lt-rank', ordinal(i + 1)), art.firstChild);
    box.appendChild(art);
    box.appendChild(text);
    li.appendChild(box);
    return li;
  }
  function draw() {
    var l = info(mode), any = lists[mode].some(function (r) { return r.name; });
    LISTS.forEach(function (x) {
      var on = x.key === mode;
      tabs[x.key].setAttribute('aria-selected', String(on));
      tabs[x.key].tabIndex = on ? 0 : -1;
    });
    grid.setAttribute('aria-labelledby', 'lt-tab-' + mode);
    about.textContent = l.about + (any ? '' : ' Rankings are still being decided.');
    var list = grid.firstChild;
    list.textContent = '';
    list.classList.toggle('is-new', animate);
    lists[mode].forEach(function (r, i) { list.appendChild(slot(r, i)); });
    animate = false;
  }
  function pick(key, focus) {
    if (key === mode) return;
    mode = key;
    animate = true;
    draw();
    if (editor) drawEditor();
    if (focus) tabs[key].focus();
    try { history.replaceState(null, '', BASE + (key === 'general' ? '' : '/' + key) + location.search); } catch (e) { }
  }

  function withShot(done) {
    if (window.html2canvas) { done(true); return; }
    var s = el('script');
    s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
    s.onload = function () { done(!!window.html2canvas); };
    s.onerror = function () { s.remove(); done(false); };
    document.head.appendChild(s);
  }
  function sharpLogo() {
    var img = board.querySelector('.lt-logo'), c = el('canvas'), g;
    c.width = 360;
    c.height = 300;
    g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0, 360, 300);
    return c.toDataURL();
  }
  function shoot(btn) {
    if (btn.disabled) return;
    var label = btn.querySelector('span');
    function finish(text) {
      btn.disabled = false;
      label.textContent = text;
      setTimeout(function () { label.textContent = 'Save image'; }, 2200);
    }
    btn.disabled = true;
    label.textContent = 'Saving...';
    withShot(function (ok) {
      if (!ok) { finish('Try again'); return; }
      var logo = sharpLogo();
      window.html2canvas(board, {
        backgroundColor: null, useCORS: true, scale: 2, logging: false, windowWidth: 1280, windowHeight: 1600, scrollX: 0, scrollY: 0,
        onclone: function (doc) {
          var b = doc.querySelector('#ltl .lt-board');
          b.classList.add('is-shot');
          b.querySelector('.lt-logo').src = logo;
        }
      }).then(function (canvas) {
        canvas.toBlob(function (blob) {
          if (!blob) { finish('Try again'); return; }
          var a = el('a'), url = URL.createObjectURL(blob);
          a.href = url;
          a.download = 'fntdl-top-10-' + mode + '.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
          finish('Saved');
        }, 'image/png');
      }).catch(function (e) { console.error('Legacy tierlist image:', e); finish('Try again'); });
    });
  }

  function build() {
    board = el('section', 'lt-board');
    board.setAttribute('aria-label', 'Five Nights TD Legacy top 10');
    var top = el('div', 'lt-top'), logo = el('img', 'lt-logo'), words = el('div', 'lt-words'), h = el('h2', 'lt-title', 'Legacy '), side = el('div', 'lt-side'), save = el('button', 'lt-save');
    logo.src = '/overhaul/parvus_fntdug_px.png?v=2';
    logo.alt = 'FNTD User Guide logo with Parvus, the mascot';
    logo.width = 30;
    logo.height = 25;
    h.appendChild(el('span', 'lt-hl', 'Top 10'));
    words.appendChild(h);
    words.appendChild(el('p', 'lt-site', 'www.fntduserguide.com'));
    save.type = 'button';
    save.innerHTML = CAMERA + '<span aria-live="polite">Save image</span>';
    save.addEventListener('click', function () { shoot(save); });
    side.appendChild(save);
    if (updated) side.appendChild(el('p', 'lt-date', 'Last updated ' + updated));
    top.appendChild(logo);
    top.appendChild(words);
    top.appendChild(side);
    var bar = el('div', 'lt-tabs');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Tierlists');
    LISTS.forEach(function (l, i) {
      var t = el('button', 'lt-tab', l.name);
      t.type = 'button';
      t.id = 'lt-tab-' + l.key;
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', 'lt-panel');
      t.addEventListener('click', function () { pick(l.key); });
      t.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        pick(LISTS[(i + step + LISTS.length) % LISTS.length].key, true);
      });
      tabs[l.key] = t;
      bar.appendChild(t);
    });
    about = el('p', 'lt-about');
    grid = el('div', 'lt-stage');
    grid.id = 'lt-panel';
    grid.setAttribute('role', 'tabpanel');
    grid.appendChild(el('ol', 'lt-list'));
    board.appendChild(top);
    board.appendChild(bar);
    board.appendChild(about);
    board.appendChild(grid);
    root.appendChild(board);
  }

  function keep() {
    try { localStorage.setItem(KEY, JSON.stringify(lists)); } catch (e) { }
    draw();
  }
  function field(label, node) { node.setAttribute('aria-label', label); return node; }
  function drawEditor() {
    var rows = lists[mode], body = editor.querySelector('.lt-rows');
    editor.querySelector('h3').textContent = 'Edit ' + info(mode).name;
    body.textContent = '';
    rows.forEach(function (r, i) {
      var line = el('div', 'lt-line'), place = ordinal(i + 1), who = el('select'), ench = el('select'), note = el('input'), up = el('button', '', '\u2191'), down = el('button', '', '\u2193');
      who.appendChild(new Option('No unit', ''));
      units.forEach(function (u) {
        var at = rows.map(function (x) { return x.name; }).indexOf(u.name);
        who.appendChild(new Option(u.name + (at !== -1 && at !== i ? ' (now ' + ordinal(at + 1) + ')' : ''), u.name));
      });
      who.value = r.name;
      who.addEventListener('change', function () {
        var old = rows.map(function (x) { return x.name; }).indexOf(who.value);
        if (who.value && old !== -1) { var t = rows[old]; rows[old] = r; rows[i] = t; }
        else { r.name = who.value; r.enchant = ''; r.note = ''; }
        keep();
        drawEditor();
      });
      ench.appendChild(new Option('No enchant', ''));
      Object.keys(enchants).forEach(function (n) { ench.appendChild(new Option(n, n)); });
      ench.value = r.enchant;
      ench.addEventListener('change', function () { r.enchant = ench.value; keep(); });
      note.type = 'text';
      note.maxLength = 40;
      note.placeholder = 'Short note';
      note.value = r.note;
      note.addEventListener('input', function () { r.note = note.value; keep(); });
      ench.disabled = note.disabled = !r.name;
      [[up, -1, 'up'], [down, 1, 'down']].forEach(function (m) {
        m[0].type = 'button';
        m[0].disabled = i + m[1] < 0 || i + m[1] >= SIZE;
        m[0].addEventListener('click', function () {
          rows.splice(i + m[1], 0, rows.splice(i, 1)[0]);
          keep();
          drawEditor();
          var again = body.children[i + m[1]].querySelectorAll('button')[m[1] < 0 ? 0 : 1];
          if (!again.disabled) again.focus();
        });
        field('Move ' + place + ' ' + m[2], m[0]);
      });
      line.appendChild(el('b', '', place));
      line.appendChild(field(place + ' unit', who));
      line.appendChild(field(place + ' best enchant', ench));
      line.appendChild(field(place + ' note', note));
      line.appendChild(up);
      line.appendChild(down);
      body.appendChild(line);
    });
  }
  function output() {
    var d = new Date(), out = { updated: d.getMonth() + 1 + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(2), lists: {} };
    LISTS.forEach(function (l) {
      var rows = lists[l.key].map(function (r) {
        var x = r.name ? { name: r.name } : {};
        if (r.name && r.enchant) x.enchant = r.enchant;
        if (r.name && r.note.trim()) x.note = r.note.trim();
        return x;
      });
      while (rows.length && !rows[rows.length - 1].name) rows.pop();
      out.lists[l.key] = rows;
    });
    return JSON.stringify(out, null, 2);
  }
  function buildEditor() {
    editor = el('section', 'lt-edit');
    var acts = el('div', 'lt-acts'), copy = el('button', 'lt-go', 'Copy all lists'), reset = el('button', '', 'Start over');
    copy.type = reset.type = 'button';
    editor.appendChild(el('h3'));
    editor.appendChild(el('p', '', 'Choose a unit for each place. Switch lists with the tabs above. Changes stay in this browser until you copy them.'));
    editor.appendChild(el('div', 'lt-rows'));
    copy.addEventListener('click', function () {
      var text = output();
      navigator.clipboard.writeText(text).then(function () { status.textContent = 'Copied'; }, function () { window.prompt('Copy this:', text); });
    });
    reset.addEventListener('click', function () {
      if (!window.confirm('Put all three lists back to the published ones?')) return;
      try { localStorage.removeItem(KEY); } catch (e) { }
      lists = clean(saved);
      draw();
      drawEditor();
      status.textContent = '';
    });
    status = el('span', 'lt-status');
    status.setAttribute('aria-live', 'polite');
    acts.appendChild(copy);
    acts.appendChild(reset);
    acts.appendChild(status);
    editor.appendChild(acts);
    root.appendChild(editor);
    drawEditor();
  }

  Promise.all([get('/inf-data/legacy-units'), get('/fntd-legacy/data/tierlist.json'), get('/inf-data/legacy-enchants').catch(function () { return []; })]).then(function (d) {
    units = d[0].slice().sort(function (a, b) { return ORDER.indexOf(a.rarity) - ORDER.indexOf(b.rarity) || a.name.localeCompare(b.name); });
    units.forEach(function (u) { byName[u.name] = u; });
    d[2].forEach(function (e) { enchants[e.name] = e; });
    saved = d[1].lists;
    updated = d[1].updated || '';
    var draft = null, seg = (location.pathname.match(/\/tierlist\/([^\/?#]+)/) || [])[1];
    if (edit) { try { draft = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } }
    if (seg && info(seg.toLowerCase())) mode = seg.toLowerCase();
    lists = clean(draft || saved);
    root.textContent = '';
    build();
    draw();
    if (edit) buildEditor();
  }).catch(function (e) {
    root.textContent = 'The tierlist could not load. Please refresh.';
    console.error('Legacy tierlist:', e);
  });
})();
