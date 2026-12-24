(function () {
  var root = document.getElementById('ltl');
  if (!root || root.querySelector('.lt-board')) return;

  var cfg = {
    "updated": "",
    "lists": {
      "general": [
      ],
      "starter": [
      ],
      "endgame": [
      ]
    },
    "enchants": {
      "general": {
      },
      "starter": {
      },
      "endgame": {
      }
    },
    "msg": {
      "general": {
      },
      "starter": {
      },
      "endgame": {
      }
    },
    "notes": {
      "general": "The best units overall.",
      "starter": "The best units to place first.",
      "endgame": "The best units for late waves."
    }
  };

  var SIZE = 10;
  var LISTS = [
    { key: 'general', name: 'General' },
    { key: 'starter', name: 'Starter' },
    { key: 'endgame', name: 'Endgame' }
  ];
  var CSS = [
    '#ltl{font-family:var(--font-body,\'Space Grotesk\',sans-serif);color:var(--text);max-width:1000px;margin:0 auto}',
    '#ltl *{box-sizing:border-box}',
    '#ltl :focus-visible{outline:3px solid var(--blue);outline-offset:2px}',
    '#ltl .lt-board{background:#12141b url(https://images.fntduserguide.com/carbon-fiber-background.jpg) center/cover no-repeat;border:3px solid var(--ink);box-shadow:6px 6px 0 var(--ink)}',
    '#ltl .lt-top{display:flex;align-items:center;gap:18px;padding:16px 18px;background:var(--surface)}',
    '#ltl .lt-logo{flex:none;width:90px;height:75px;image-rendering:pixelated}',
    '#ltl .lt-words{flex:1;min-width:0}',
    '#ltl .lt-title{margin:0;font:400 34px/1.15 \'Archivo Black\',sans-serif;letter-spacing:0;text-transform:uppercase;color:var(--text)}',
    '#ltl .lt-hl{display:inline-block;padding:1px 8px 2px;color:#1d2228;background:var(--yellow);border:3px solid var(--ink)}',
    '#ltl .lt-site{margin:7px 0 0;font-size:16px;font-weight:700;line-height:1.3;color:var(--text)}',
    '#ltl .lt-side{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:10px}',
    '#ltl .lt-save{display:inline-flex;align-items:center;gap:9px;height:44px;padding:0 14px;font:700 15px/1 var(--font-body,\'Space Grotesk\',sans-serif);color:var(--text);background:var(--surface);border:3px solid var(--ink);border-radius:0;box-shadow:3px 3px 0 var(--ink);cursor:pointer;transition:transform .12s,box-shadow .12s}',
    '#ltl .lt-save:hover{transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--ink)}',
    '#ltl .lt-save:active{transform:translate(3px,3px);box-shadow:none}',
    '#ltl .lt-date{margin:0;font-size:14px;line-height:1.3;color:var(--text)}',
    '#ltl .lt-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-top:3px solid var(--ink);border-bottom:3px solid var(--ink);background:var(--ink);gap:3px}',
    '#ltl .lt-tab{height:52px;padding:0 6px;font:400 17px/1 \'Archivo Black\',sans-serif;text-transform:uppercase;color:var(--text);background:var(--surface2);border:0;border-radius:0;cursor:pointer}',
    '#ltl .lt-tab:hover{background:var(--surface)}',
    '#ltl .lt-tab[aria-selected=true]{color:#1d2228;background:var(--acc)}',
    '#ltl .lt-tab:focus-visible{outline-offset:-6px;outline-color:#1d2228}',
    '#ltl .lt-stage{padding:0 18px 20px}',
    '#ltl .lt-about{margin:0;padding:16px 18px 14px;font-size:16px;font-weight:500;line-height:1.4;text-align:center;color:#f7f0e4;text-shadow:0 1px 6px #000}',
    '#ltl .lt-list{display:grid;grid-template:repeat(5,1fr)/repeat(2,minmax(0,1fr));grid-auto-flow:column;gap:14px 18px;margin:0;padding:0;list-style:none}',
    '#ltl .lt-slot{min-width:0;margin:0;padding:0}',
    '#ltl .lt-slot::before,#ltl .lt-slot::marker{content:none}',
    '#ltl .lt-card{display:grid;grid-template-columns:116px minmax(0,1fr);gap:16px;align-items:center;height:100%;color:#f7f0e4;text-decoration:none;background:rgba(18,20,27,.78)}',
    '#ltl .lt-art{position:relative;display:block;padding:3px;transition:transform .12s}',
    '#ltl .lt-art img,#ltl .lt-logo{margin:0!important}',
    '#ltl .lt-art img{display:block;width:100%;height:auto;aspect-ratio:1}',
    '#ltl a.lt-card:hover .lt-art{transform:translateX(3px)}',
    '#ltl a.lt-card:hover .lt-name{text-decoration:underline;text-underline-offset:3px}',
    '#ltl .lt-rank{position:absolute;z-index:1;top:-5px;left:-5px;padding:6px 9px;font:400 18px/1 \'Archivo Black\',sans-serif;color:#1d2228;background:#f7f0e4;border:3px solid #12141b}',
    '#ltl .lt-r1 .lt-rank{background:#ffd23f}',
    '#ltl .lt-r2 .lt-rank{background:#c9d3df}',
    '#ltl .lt-r3 .lt-rank{background:#e8965a}',
    '#ltl .lt-cost{position:absolute;left:3px;bottom:3px;padding:4px 6px;font-size:13px;font-weight:700;line-height:1;color:#5dff8f;background:#12141b}',
    '#ltl .lt-text{display:flex;flex-direction:column;gap:3px;padding:8px 12px 8px 0}',
    '#ltl .lt-name{font-size:18px;font-weight:700;line-height:1.25}',
    '#ltl .lt-type{font-size:14px;line-height:1.3;color:#c3bdd0}',
    '#ltl .lt-ench{font-size:14px;font-weight:700;line-height:1.3}',
    '#ltl .lt-ench i{display:inline-block;width:9px;height:9px;margin-right:6px}',
    '#ltl .lt-note{font-size:14px;font-weight:500;line-height:1.3;color:#ffa45b}',
    '#ltl .is-open .lt-art{aspect-ratio:1;border:3px dashed #5a6076;padding:0}',
    '#ltl .lt-q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 34px/1 \'Archivo Black\',sans-serif;color:#8d93a9}',
    '#ltl .is-new .lt-slot{animation:ltIn .18s steps(4) both}',
    '@keyframes ltIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '#ltl .lt-board.is-shot{width:1000px;box-shadow:none}',
    '#ltl .is-shot .lt-save{display:none}',
    '#ltl .is-shot .lt-slot{animation:none}',
    '@media(max-width:700px){',
    '#ltl .lt-top{flex-wrap:wrap;gap:12px 14px;padding:14px}',
    '#ltl .lt-logo{width:60px;height:50px}',
    '#ltl .lt-title{font-size:24px}',
    '#ltl .lt-hl{padding:0 6px 1px}',
    '#ltl .lt-site{margin-top:5px;font-size:14px}',
    '#ltl .lt-side{flex:1 1 100%;flex-direction:row;align-items:center;justify-content:space-between}',
    '#ltl .lt-tab{height:50px;font-size:14px}',
    '#ltl .lt-stage{padding:0 12px 14px}',
    '#ltl .lt-about{padding:14px 12px}',
    '#ltl .lt-list{display:block}',
    '#ltl .lt-slot{margin-bottom:12px}',
    '#ltl .lt-slot:last-child{margin-bottom:0}',
    '#ltl .lt-card{grid-template-columns:96px minmax(0,1fr);gap:14px}',
    '#ltl .lt-rank{padding:5px 8px;font-size:16px}',
    '#ltl .lt-cost{font-size:12px}',
    '#ltl .lt-name{font-size:17px}',
    '}',
    '@media(prefers-reduced-motion:reduce){#ltl .is-new .lt-slot{animation:none}#ltl .lt-art,#ltl .lt-save{transition:none}}'
  ].join('\n');
  var RAR = {
    exclusive: ['linear-gradient(180deg,#8CFFCB 0%,#14735B 25.1%,#33E7FF 50%,#154A76 74.6%,#4FA4FF 100%)', '#0A2E33'],
    nightmare: ['linear-gradient(180deg,#6a3bc9,#3d2a66)', '#0C0715'],
    secret: ['linear-gradient(180deg,#FF8700,#FF0F0C)', '#330F01'],
    mythic: ['linear-gradient(180deg,#FFF006,#FFD114)', '#332D03'],
    epic: ['linear-gradient(180deg,#8A01A1,#FD34FE)', '#27052A'],
    rare: ['linear-gradient(180deg,#2244B0,#57A4FE)', '#0C172B'],
    uncommon: ['linear-gradient(180deg,#3FFF8E,#5CFF4E)', '#103316']
  };
  var BASE = '/fntd-legacy/tierlist';
  var CAMERA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v13H2z"></path><circle cx="12" cy="13" r="4"></circle></svg>';
  var byName = {}, enchants = {}, lists = {}, mode = 'general', animate = false;
  var board, tabs = {}, about, grid;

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
  function readLists() {
    LISTS.forEach(function (l) {
      var names = cfg.lists[l.key] || [], ench = cfg.enchants[l.key] || {}, msg = cfg.msg[l.key] || {};
      lists[l.key] = [];
      for (var i = 0; i < SIZE; i++) {
        var n = names[i] || '';
        if (n && !byName[n]) { console.warn('Legacy tierlist: no unit called "' + n + '"'); n = ''; }
        if (n && ench[n] && !enchants[ench[n]]) console.warn('Legacy tierlist: no enchant called "' + ench[n] + '"');
        lists[l.key].push({ name: n, enchant: ench[n] || '', note: msg[n] || '' });
      }
    });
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
    var note = cfg.notes[mode] || '', any = lists[mode].some(function (r) { return r.name; });
    LISTS.forEach(function (x) {
      var on = x.key === mode;
      tabs[x.key].setAttribute('aria-selected', String(on));
      tabs[x.key].tabIndex = on ? 0 : -1;
    });
    grid.setAttribute('aria-labelledby', 'lt-tab-' + mode);
    about.textContent = (note + (any ? '' : ' Rankings are still being decided.')).trim();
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
    if (cfg.updated) side.appendChild(el('p', 'lt-date', 'Last updated ' + cfg.updated));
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

  var style = el('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  Promise.all([get('/inf-data/legacy-units'), get('/inf-data/legacy-enchants').catch(function () { return []; })]).then(function (d) {
    d[0].forEach(function (u) { byName[u.name] = u; });
    d[1].forEach(function (e) { enchants[e.name] = e; });
    var seg = (location.pathname.match(/\/tierlist\/([^\/?#]+)/) || [])[1];
    if (seg && info(seg.toLowerCase())) mode = seg.toLowerCase();
    readLists();
    root.textContent = '';
    build();
    draw();
  }).catch(function (e) {
    root.textContent = 'The tierlist could not load. Please refresh.';
    console.error('Legacy tierlist:', e);
  });
})();
