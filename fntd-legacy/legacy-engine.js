(function () {
var SHARE = {};
var INIT = (function () {
  var s = null;
  try {
    if (document.documentElement.classList.contains("ue-focus")) s = JSON.parse(sessionStorage.getItem("le-st") || "null");
    sessionStorage.removeItem("le-st");
  } catch (e) {}
  return s || {};
})();
var PLACEHOLDER = "https://images.fntduserguide.com/placeholder-freddy.png";

    (function() {
      var unitRe = /\/legacy-engine\/[^\/?#]+\/?$/, onUnit = unitRe.test(location.pathname), armed = !onUnit, moved = false;
      function norm(u) { try { return decodeURIComponent(new URL(u, location.href).pathname).replace(/\/+$/, '').toLowerCase(); } catch (e) { return ''; } }
      function jump() {
        var ue = document.getElementById("unitEngine");
        if (!ue || moved || document.documentElement.classList.contains("ue-focus")) return;
        ue.scrollIntoView({ block: "start" });
      }
      function settle() {
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, function (e) { if (e.isTrusted) moved = true; }, { passive: true }); });
        requestAnimationFrame(jump);
        [300, 900, 1800].forEach(function (ms) { setTimeout(jump, ms); });
        window.addEventListener("load", jump, { once: true });
      }
      var acTop = 0, acWant = null, preTop = null, preAt = 0;
      function mark() {
        var ue = document.getElementById("unitEngine"), inp = document.getElementById("unitSearch");
        if (!ue || document.activeElement === inp) return;
        preTop = Math.round(ue.getBoundingClientRect().top);
        preAt = Date.now();
      }
      function onSearch(e) { if (e.target && e.target.id === "unitSearch") mark(); }
      document.addEventListener("pointerdown", onSearch, true);
      document.addEventListener("touchstart", onSearch, { capture: true, passive: true });
      document.addEventListener("focusin", function (e) { if (e.target && e.target.id === "unitSearch" && Date.now() - preAt > 1000) mark(); }, true);
      document.addEventListener("scroll", function (e) { if (e.target && e.target.id === "autocomplete") acTop = e.target.scrollTop; }, true);
      try { acWant = sessionStorage.getItem("le-ac"); sessionStorage.removeItem("le-ac"); } catch (e) {}
      if (acWant && document.documentElement.classList.contains("ue-focus")) {
        document.addEventListener("focusin", function f(e) {
          if (!e.target || e.target.id !== "unitSearch") return;
          document.removeEventListener("focusin", f, true);
          setTimeout(function () { var l = document.getElementById("autocomplete"); if (l) { l.scrollTop = +acWant; acTop = l.scrollTop; } }, 0);
        }, true);
      }
      (function () {
        var html = document.documentElement, want = null, stop = false;
        try { want = sessionStorage.getItem("le-top"); sessionStorage.removeItem("le-top"); } catch (e) {}
        if (!html.classList.contains("ue-focus") || want == null || want === "") { html.classList.remove("ue-hold"); return; }
        want = +want;
        ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (ev) { window.addEventListener(ev, function (e) { if (e.isTrusted) stop = true; }, { passive: true }); });
        function place() {
          var ue = document.getElementById("unitEngine");
          if (stop || !ue) return;
          var d = ue.getBoundingClientRect().top - want;
          if (Math.abs(d) > 1) window.scrollBy(0, d);
        }
        function ready() { var r = document.getElementById("result"); return !!(r && r.children.length); }
        var ro = window.ResizeObserver ? new ResizeObserver(place) : null;
        if (ro) ro.observe(document.body);
        var t0 = Date.now(), iv = setInterval(function () {
          place();
          if (ready() || Date.now() - t0 > 2500) {
            clearInterval(iv);
            place();
            requestAnimationFrame(function () { place(); html.classList.remove("ue-hold"); });
          }
        }, 40);
        [800, 1500, 2500, 4000].forEach(function (ms) { setTimeout(place, ms); });
        setTimeout(function () { if (ro) ro.disconnect(); }, 6000);
        window.addEventListener("load", place, { once: true });
      })();
      var goTimer = 0;
      function go(url) {
        try { var lk = document.createElement("link"); lk.rel = "prefetch"; lk.href = url; document.head.appendChild(lk); } catch (e) {}
        var snd = document.getElementById("unitConfirmSound"), wait = 0;
        if (snd && !snd.paused) {
          var d = snd.duration;
          wait = isFinite(d) && d > 0 ? Math.max(0, d - snd.currentTime) * 1000 + 40 : 350;
          wait = Math.min(wait, 700);
        }
        clearTimeout(goTimer);
        goTimer = setTimeout(function () {
          try { var ueb = document.getElementById("unitEngine"); sessionStorage.setItem("le-focus", "1"); sessionStorage.setItem("le-top", String(preTop != null && Date.now() - preAt < 300000 ? preTop : ueb ? Math.round(ueb.getBoundingClientRect().top) : 0)); sessionStorage.setItem("le-ac", String(acTop)); sessionStorage.setItem("le-st", JSON.stringify(SHARE.state ? SHARE.state() : {})); } catch (e) {}
          location.href = url;
        }, wait);
      }
      var rs = history.replaceState;
      history.replaceState = function (st, t, url) {
        if (typeof url === "string" && unitRe.test(url.split(/[?#]/)[0])) {
          if (norm(url) === norm(location.href)) {
            if (!armed) { armed = true; settle(); }
          } else if (armed) {
            go(url);
            return;
          }
        }
        return rs.apply(history, arguments);
      };
      function pick(name, e) {
        if (!armed || !name) return;
        var url = location.pathname.replace(/(\/legacy-engine)(\/.*)?$/, "$1") + "/" + encodeURIComponent(String(name).replace(/\s+/g, "-"));
        if (norm(url) === norm(location.href)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        var inp = document.getElementById("unitSearch"), ac = document.getElementById("autocomplete"), snd = document.getElementById("unitConfirmSound");
        if (inp) { inp.value = name; inp.blur(); }
        if (ac) ac.style.display = "none";
        if (snd) { try { snd.currentTime = 0; snd.volume = 0.4; var pr = snd.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {} }
        go(url);
      }
      document.addEventListener("click", function (e) {
        var it = e.target && e.target.closest && e.target.closest("#autocomplete .autocomplete-item");
        if (it) pick(it.textContent.trim(), e);
      }, true);
      document.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" || !e.isTrusted || !e.target || e.target.id !== "unitSearch") return;
        var v = e.target.value.trim().toLowerCase(), its = document.querySelectorAll("#autocomplete .autocomplete-item");
        for (var i = 0; i < its.length; i++) if (its[i].textContent.trim().toLowerCase() === v) { pick(its[i].textContent.trim(), e); return; }
      }, true);
    })();

      function ueRarityTextGradient(g) {
        g = String(g || "");
        if (g.indexOf("linear-gradient(180deg") !== 0) return g;
        var body = g.slice(g.indexOf(",") + 1, g.lastIndexOf(")"));
        var parts = [], depth = 0, cur = "";
        for (var i = 0; i < body.length; i++) {
          var ch = body.charAt(i);
          if (ch === "(") depth++;
          if (ch === ")") depth--;
          if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
        }
        parts.push(cur);
        var last = parts.length - 1;
        return "linear-gradient(180deg," + parts.map(function (p, i) {
          p = p.trim();
          var sp = p.lastIndexOf(" "), pos = last ? i / last : 0, col = p;
          if (sp > 0 && p.charAt(p.length - 1) === "%") { pos = parseFloat(p.slice(sp + 1)) / 100; col = p.slice(0, sp).trim(); }
          var off = (pos - 0.35) / 0.49 - 0.5;
          return col + " calc(50% " + (off < 0 ? "- " : "+ ") + Math.abs(off).toFixed(3) + "cap)";
        }).join(",") + ")";
      }

      function ueSetRarityTextGradient(el, g) {
        el.style.backgroundImage = g;
        el.style.backgroundImage = ueRarityTextGradient(g);
      }

      const audioSettings = {
        confirm: 0.40,
        shinyOn: 0.15,
        shinyOff: 0.15,
        uiClick: 0.35
      };

      window.addEventListener("DOMContentLoaded", function () {
        var confirmSound = document.getElementById("unitConfirmSound");
        var shinyOnSound = document.getElementById("shinyOnSound");
        var shinyOffSound = document.getElementById("shinyOffSound");
        var uiClickSound = document.getElementById("uiClickSound");

        if (confirmSound) confirmSound.volume = audioSettings.confirm;
        if (shinyOnSound) shinyOnSound.volume  = audioSettings.shinyOn;
        if (shinyOffSound) shinyOffSound.volume = audioSettings.shinyOff;
        if (uiClickSound) uiClickSound.volume  = audioSettings.uiClick;
      });

      (function () {
        var input        = document.getElementById('unitSearch');
        var result       = document.getElementById('result');
        var autocomplete = document.getElementById('autocomplete');

        if (!input || !result || !autocomplete) {
          console.warn("Legacy Engine: required elements not found.");
          return;
        }

        var enchants = [];

        var _loadMsg = document.createElement("div");
        _loadMsg.style.textAlign = "center";
        _loadMsg.style.padding = "20px";
        _loadMsg.style.color = "#ffa45b";
        _loadMsg.style.fontSize = "16px";
        _loadMsg.textContent = "Loading unit data...";
        result.appendChild(_loadMsg);

        function getFeed(name) {
          return fetch("/inf-data/legacy-" + name).then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.json();
          });
        }

        Promise.all([getFeed("units"), getFeed("enchants").catch(function () { return []; })])
          .then(function (feeds) {
            enchants = feeds[1];
            return feeds[0];
          })
          .then(function(characters) {

        result.innerHTML = "";
        var currentBuffTabKey = "perm";

        var shinyToggleTriggered = false;

        var allowDisplayAnimation = true;
        var passiveIsOpen = false;

        var buffState = { boosts: [], levels: {}, shiny: {}, enchant: "none" };

        function pct(n) { return (Math.round(n * 1000) / 10).toLocaleString("en-US"); }

        function enchantLabel(e) {
          return e.name + " (" + String(e.description || "").replace("+" + pct(-e.cooldown) + "% Cooldown", "-" + pct(-e.cooldown) + "% Cooldown") + ")";
        }

        function currentEnchant() {
          return enchants.filter(function (e) { return e.name === buffState.enchant; })[0] || null;
        }

        var BOOST_UNITS = characters.filter(function (u) {
          return (u.levels || []).some(function (l) { return l.dmgBoost != null || l.rangeBoost != null; });
        });

        function boostValue(v, name) {
          if (v == null) return 0;
          return buffState.shiny[name] ? Math.round(((100 + Number(v)) * SHINY_MULT - 100) * 10) / 10 : Number(v);
        }

        function boostText(l, name) {
          var t = [];
          if (l.dmgBoost != null) t.push("+" + boostValue(l.dmgBoost, name) + "% DMG");
          if (l.rangeBoost != null) t.push("+" + boostValue(l.rangeBoost, name) + "% RNG");
          return t.join(" & ");
        }

        function boostLevel(name) {
          var u = BOOST_UNITS.filter(function (x) { return x.name === name; })[0];
          if (!u) return null;
          var want = Number(buffState.levels[name]) || u.levels.length;
          return u.levels[Math.max(0, Math.min(u.levels.length, want) - 1)];
        }

        function getBuffEffects() {
          var dmg = 1, rng = 1, cd = 1;
          buffState.boosts.forEach(function (name) {
            var l = boostLevel(name);
            if (!l) return;
            dmg *= 1 + boostValue(l.dmgBoost, name) / 100;
            rng *= 1 + boostValue(l.rangeBoost, name) / 100;
          });
          var e = currentEnchant();
          if (e) {
            dmg *= 1 + e.damage;
            rng *= 1 + e.range;
            cd *= 1 + e.cooldown;
          }
          return { damageMult: dmg, rangeMult: rng, cdMult: cd };
        }

      var _cselOpen = null;

      document.addEventListener("click", function(e) {
        if (!_cselOpen) return;
        if (!_cselOpen.popup.contains(e.target) && !_cselOpen.btn.contains(e.target))
          _cselClose();
      }, true);
      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && _cselOpen) _cselClose();
      });

      function _cselClose() {
        if (!_cselOpen) return;
        if (_cselOpen.popup.parentNode) _cselOpen.popup.parentNode.removeChild(_cselOpen.popup);
        _cselOpen.btn.classList.remove("ue-csel-open");
        _cselOpen = null;
      }

      function makeUESelect(opts, val, onChange, cfg) {
        cfg = cfg || {};
        var searchable = cfg.searchable !== false && opts.length > 7;
        var _opts = opts;
        var _val  = val;

        var wrap = document.createElement("div");
        wrap.className = "ue-csel-wrap";

        var btn = document.createElement("div");
        btn.className = "ue-csel-btn" + (cfg.noMarginTop ? " ue-csel-no-top" : "");

        var labelEl = document.createElement("span");
        labelEl.className = "ue-csel-btn-label";
        var arrowEl = document.createElement("span");
        arrowEl.className = "ue-csel-arrow";
        arrowEl.textContent = "▼";
        btn.appendChild(labelEl);
        btn.appendChild(arrowEl);
        wrap.appendChild(btn);

        function _getLabel(v) {
          for (var i = 0; i < _opts.length; i++)
            if (String(_opts[i].value) === String(v)) return _opts[i].label;
          return cfg.placeholder || "Select...";
        }
        function _refreshLabel() {
          labelEl.textContent = _getLabel(_val);
          var isPlaceholder = (_val == null || _val === "" || _val === "none");
          isPlaceholder ? labelEl.classList.add("ue-csel-placeholder")
                        : labelEl.classList.remove("ue-csel-placeholder");
        }
        _refreshLabel();

        function _open() {
          if (_cselOpen) _cselClose();

          var popup = document.createElement("div");
          popup.className = "ue-csel-popup";

          var searchInput = null;
          if (searchable) {
            var sw = document.createElement("div");
            sw.className = "ue-csel-search-wrap";
            searchInput = document.createElement("input");
            searchInput.className = "ue-csel-search";
            searchInput.type = "text";
            searchInput.placeholder = "Search...";
            searchInput.autocomplete = "off";
            sw.appendChild(searchInput);
            popup.appendChild(sw);
          }

          var list = document.createElement("div");
          list.className = "ue-csel-list";
          popup.appendChild(list);

          function _render(q) {
            list.innerHTML = "";
            q = (q || "").toLowerCase().trim();
            var n = 0;
            _opts.forEach(function(o) {
              if (q && o.label.toLowerCase().indexOf(q) === -1) return;
              var item = document.createElement("div");
              item.className = "ue-csel-item";
              item.textContent = o.label;
              if (String(o.value) === String(_val)) item.classList.add("ue-csel-item-cur");
              if (o.placeholder || o.value === "none" || o.value === "") item.classList.add("ue-csel-item-ph");
              if (o.disabled) {
                item.classList.add("ue-csel-item-off");
              } else {
                item.addEventListener("click", function(e) {
                  e.stopPropagation();
                  _val = o.value;
                  _refreshLabel();
                  _cselClose();
                  onChange(o.value);
                });
              }
              list.appendChild(item);
              n++;
            });
            if (!n) {
              var nr = document.createElement("div");
              nr.className = "ue-csel-noresult";
              nr.textContent = "No results";
              list.appendChild(nr);
            }
          }
          _render("");

          var _ueEl = document.getElementById("unitEngine");
          function _repos() {
            if (!popup.parentNode || !_ueEl) return;
            var r   = btn.getBoundingClientRect();
            var uer = _ueEl.getBoundingClientRect();
            var vh  = window.innerHeight;
            var pw  = Math.max(r.width, 200);

            var spB = vh - r.bottom - 6, spA = r.top - 6;
            var maxH, top;
            if (spB >= 80 || spB >= spA) {
              maxH = Math.min(300, Math.max(spB, 60));
              top  = r.bottom - uer.top + 3;
            } else {
              maxH = Math.min(300, Math.max(spA, 60));
              top  = r.top - uer.top - maxH - 3;
            }
            var left = r.left - uer.left;
            if (left + pw > uer.width - 6) left = Math.max(0, uer.width - pw - 6);
            popup.style.top       = top  + "px";
            popup.style.left      = left + "px";
            popup.style.width     = pw   + "px";
            popup.style.maxHeight = maxH + "px";
          }

          _cselOpen = { popup: popup, btn: btn };
          (_ueEl || document.body).appendChild(popup);
          btn.classList.add("ue-csel-open");
          _repos();

          if (searchInput) {
            setTimeout(function() { searchInput.focus(); }, 20);
            searchInput.addEventListener("input", function() { _render(searchInput.value); });
          } else {
            var cur = list.querySelector(".ue-csel-item-cur");
            if (cur) setTimeout(function() { cur.scrollIntoView({ block: "nearest" }); }, 20);
          }
        }

        btn.addEventListener("click", function(e) {
          e.stopPropagation();
          _cselOpen && _cselOpen.btn === btn ? _cselClose() : _open();
        });

        wrap._val     = function() { return _val; };
        wrap._set     = function(v) { _val = v; _refreshLabel(); };
        wrap._rebuild = function(o) { _opts = o; _refreshLabel(); };
        wrap._disable = function(b) { b ? btn.classList.add("ue-csel-disabled") : btn.classList.remove("ue-csel-disabled"); };
        wrap._show    = function(b) { wrap.style.display = b ? "" : "none"; };

        return wrap;
      }

      var _PASSIVE_COLORS = {
        damage:'#C33333', dmg:'#C33333',
        range:'#76B7FF',  rng:'#76B7FF',
        cooldown:'#C3A6FF', cd:'#C3A6FF',
        'anti-regen':'#4ADE80', 'anti regen':'#4ADE80', antiregen:'#4ADE80',
        bleed:'#E0313F',
        burn:'#FF8A1F',
        death:'#B8BCC8',
        malware:'#4DFD8A',
        mark:'#FF5252',
        poison:'#A8D61A',
        root:'#5CB469',
        scar:'#C2569B',
        slow:'#7FC7DD',
        soak:'#35A8FF',
        stun:'#7FD6F0',
        wither:'#A98FC4',
        knockback:'#7BB5D9',
        cash:'#D8A52A'
      };

      var _CC_STANDALONE = 'anti[- ]?regen|burn|bleed|slow|stun|knockback|poison|death|malware|mark|root|scar|soak|wither|cash';
      var _CC_TWOPHRASE  = 'knocks back|knocked back';

      var _SFX = '(s|ed|ing|ned|ning|red|ring|er)?';
      var _KW  = 'damage|dmg|range|rng|cooldown|cd|anti[- ]?regen|burn|bleed|slow|stun|knockback|poison|death|malware|mark|root|scar|soak|wither';
      var _ATTACK_ALT = '(?:\\d+(?:\\.\\d+)?\\s*(?:\u00b0|degrees?)\\s+)?cone(?:\\s+aoe)?|circle(?:\\s+aoe)?|full\\s*aoe|continuous|explo(?:sions?|sives?|d(?:e|es|ed|ing))|ricochet(?:s|ed|ing|ted|ting)?|bounc(?:e|es|ed|ing)|area[ -]of[ -]effect|single|line|aoe|full';
      var _PASSIVE_RE = new RegExp(
        '([+-]?\\d+(?:\\.\\d+)?%)([ ]?)(' + _KW + ')' + _SFX + '\\b' +
        '|([+-]?\\d+(?:\\.\\d+)?%)' +
        '|\\b(' + _CC_STANDALONE + ')' + _SFX + '\\b' +
        '|(' + _CC_TWOPHRASE + ')\\b' +
        '|\\b(' + _ATTACK_ALT + ')\\b',
        'gi'
      );
      var _PASSIVE_NOTES = {
        slow: 'Reduces enemy movement speed by a %'
      };

      function makeInfoIcon(keyword, color) {
        var note = _PASSIVE_NOTES[keyword.toLowerCase()];
        if (!note) return null;

        var wrap = document.createElement('span');
        wrap.className = 'ue-kw-info';
        if (color) wrap.style.color = color;

        var box = document.createElement('div');
        box.className = 'ue-kw-info-box';
        box.textContent = note;
        box.style.display = 'none';
        document.body.appendChild(box);

        function showTip() {
          document.querySelectorAll('.ue-kw-info-box').forEach(function(b) { if (b !== box) b.style.display = 'none'; });
          box.style.display = 'block';
          var wr  = wrap.getBoundingClientRect();
          var bw  = box.offsetWidth;
          var bh  = box.offsetHeight;
          var vw  = window.innerWidth  || document.documentElement.clientWidth;
          var pad = 8;
          var left = wr.left + wr.width / 2 - bw / 2;
          var top  = wr.top  - bh - 6;
          if (left < pad)           left = pad;
          if (left + bw > vw - pad) left = vw - pad - bw;
          if (top  < pad)           top  = wr.bottom + 6;
          box.style.left = left + 'px';
          box.style.top  = top  + 'px';
        }
        function hideTip() { box.style.display = 'none'; }
        function toggleTip() {
          if (box.style.display === 'none' || !box.style.display) showTip(); else hideTip();
        }

        var _isTouch = false;
        wrap.addEventListener('touchend', function(e) {
          _isTouch = true;
          e.preventDefault();
          toggleTip();
        }, { passive: false });
        wrap.addEventListener('click', function(e) {
          e.stopPropagation();
          if (_isTouch) { _isTouch = false; return; }
          toggleTip();
        });
        wrap.addEventListener('mouseenter', function() { if (!_isTouch) showTip(); });
        wrap.addEventListener('mouseleave', function() { if (!_isTouch) hideTip(); });
        return wrap;
      }
      document.addEventListener('click', function() {
        document.querySelectorAll('.ue-kw-info-box').forEach(function(b) { b.style.display = 'none'; });
      });

      function applyPassiveColorize(el, text) {
        el.textContent = '';
        if (!text) return;

        var segments = String(text).split(/<br\s*\/?>/i);

        segments.forEach(function(seg, si) {
          if (si > 0) el.appendChild(document.createElement('br'));

          var s = seg;
          var last = 0;
          var m;
          _PASSIVE_RE.lastIndex = 0;

          while ((m = _PASSIVE_RE.exec(s)) !== null) {
            if (m.index > last) {
              el.appendChild(document.createTextNode(s.slice(last, m.index)));
            }
            var pct1 = m[1], sp = m[2], kw = m[3], sfx = m[4];
            var pct2 = m[5];
            var ccWord = m[6], ccSfx = m[7];
            var twoPhrase = m[8];
            var atkWord = m[9];

            if (atkWord !== undefined) {
              if (/^full$/i.test(atkWord) && atkWord !== 'Full') {
                el.appendChild(document.createTextNode(atkWord));
              } else {
                var n7 = document.createElement('span');
                n7.style.color = '#E9B17C';
                n7.textContent = atkWord;
                el.appendChild(n7);
              }
            } else if (pct1 !== undefined) {

              var n1 = document.createElement('span');
              n1.style.color = '#6FC77F';
              n1.textContent = pct1;
              el.appendChild(n1);
              if (sp) el.appendChild(document.createTextNode(sp));
              var col = _PASSIVE_COLORS[kw.toLowerCase()];
              if (col) {
                var n2 = document.createElement('span');
                n2.style.color = col;
                n2.textContent = kw + (sfx || '');
                el.appendChild(n2);
                var ic2 = makeInfoIcon(kw.toLowerCase(), col);
                if (ic2) el.appendChild(ic2);
              } else {
                el.appendChild(document.createTextNode(kw + (sfx || '')));
              }
            } else if (pct2 !== undefined) {

              var n3 = document.createElement('span');
              n3.style.color = '#6FC77F';
              n3.textContent = pct2;
              el.appendChild(n3);
            } else if (ccWord !== undefined) {

              var n4 = document.createElement('span');
              n4.style.color = _PASSIVE_COLORS[ccWord.toLowerCase()] || '#7BB5D9';
              n4.textContent = ccWord + (ccSfx || '');
              el.appendChild(n4);
              var ic4 = makeInfoIcon(ccWord.toLowerCase(), _PASSIVE_COLORS[ccWord.toLowerCase()] || '#7BB5D9');
              if (ic4) el.appendChild(ic4);
            } else if (twoPhrase !== undefined) {

              var n5 = document.createElement('span');
              n5.style.color = '#7BB5D9';
              n5.textContent = twoPhrase;
              el.appendChild(n5);
              var ic5 = makeInfoIcon('knockback', '#7BB5D9');
              if (ic5) el.appendChild(ic5);
            }
            last = m.index + m[0].length;
          }
          if (last < s.length) {
            el.appendChild(document.createTextNode(s.slice(last)));
          }
        });
      }

      function makeStatsTable(unit) {
        var data = buildStats(unit);
        var cols = data.cols || [];
        var rows = data.rows || [];

        var statsContainer = document.createElement("div");
        statsContainer.classList.add("unit-table-container", "unit-stats-table");
        statsContainer.style.backgroundColor = "rgba(10, 8, 22, 0.92)";
        statsContainer.style.border = "1px solid rgba(255, 164, 91, 0.4)";
        statsContainer.style.borderRadius = "8px";
        statsContainer.style.marginBottom = "12px";
        statsContainer.style.overflowX = "auto";
        statsContainer.style.overflowY = "hidden";
        statsContainer.style.webkitOverflowScrolling = "touch";

        var html = "<table>";

        html += "<tr>";
        cols.forEach(function(col, i) {
          html += "<th style='border-bottom:2px solid #ffa45b;" +
                  (i < cols.length-1 ? "border-right:2px solid #ffa45b;" : "") +
                  "'>" + col + "</th>";
        });
        html += "</tr>";

        rows.forEach(function(row) {
          html += "<tr>";

        cols.forEach(function(colName, i) {
          var val = row[i] || "";
          var c = String(colName || "").toLowerCase();
          var color = "white";

          if (c.indexOf("dmg") !== -1) color = "red";
          else if (c.indexOf("rng") !== -1) color = "cyan";
          else if (c === "dps") color = "#ff8c00";
          else if (c.indexOf("cd") !== -1) color = "magenta";
          else if (c.indexOf("cost") !== -1) color = "lime";

          html += "<td style='color:" + color + ";'>" + val + "</td>";
        });

        html += "</tr>";
      });

        html += "</table>";
        statsContainer.innerHTML = html;

        requestAnimationFrame(function() {
          ueAutoFitTable(statsContainer);
        });

        if (typeof ResizeObserver !== "undefined") {
          new ResizeObserver(function() { ueAutoFitTable(statsContainer); }).observe(statsContainer);
        } else {
          window.addEventListener("resize", function() { ueAutoFitTable(statsContainer); });
        }

      return statsContainer;
      }

        function makeDpsTable(unit) {
          var dps = computeUnitDps(unit);
          if (dps.maxed == null) return null;

          var total = totalCostStat(unit);
          var costText = total == null ? "" : total >= 1000
            ? (Math.floor(total / 100) / 10).toFixed(1).replace(/\.0$/, "") + "k"
            : String(Math.round(total));

          var dpsBox = document.createElement("div");
          dpsBox.classList.add("unit-table-container");
          dpsBox.style.backgroundColor = "rgba(10, 8, 22, 0.92)";
          dpsBox.style.marginBottom = "12px";
          dpsBox.style.overflow = "visible";
          dpsBox.setAttribute("data-ue-totals", "1");
          dpsBox.innerHTML = "<table style=\"text-align:center;\"><tr><th>Placement DPS</th><th>Maxed DPS</th>"
            + (costText ? "<th>Cost</th>" : "") + "</tr><tr>"
            + "<td><span style=\"color:#ff8c00\">" + dps.placement.toFixed(1) + "</span></td>"
            + "<td><span style=\"color:#ff8c00\">" + dps.maxed.toFixed(1) + "</span></td>"
            + (costText ? "<td><span style=\"color:#00ff00\">$" + costText + "</span></td>" : "")
            + "</tr></table>";
          return dpsBox;
        }

        var SHINY_MULT = 1.10;
        var isShinyMode = !!INIT.shiny;
        var _ueDpsRefresh = null;

        SHARE.state = function () {
          return { shiny: isShinyMode, f: SHARE.filters ? SHARE.filters() : null };
        };

        function playAudioById(id, volume) {
          var el = document.getElementById(id);
          if (!el) return;
          try {
            el.pause();
            if (typeof volume === "number") {
              el.volume = volume;
            }
            el.currentTime = 0;
            el.play().catch(function(){});
          } catch (e) {
            console.warn("Audio play failed for", id, e);
          }
        }

        function playShinyOnSound() {
          playAudioById("shinyOnSound", audioSettings.shinyOn);
        }
        function playShinyOffSound() {
          playAudioById("shinyOffSound", audioSettings.shinyOff);
        }
        function playUiClickSound() {
          playAudioById("uiClickSound", audioSettings.uiClick);
        }

        var rarityStyles = {
        uncommon: {
          label: "Uncommon",
          textGradient: "linear-gradient(180deg,#3FFF8E,#5CFF4E)",
          borderGradient: "linear-gradient(180deg,#3FFF8E,#5CFF4E)",
          fill: "#103316"
        },

        rare: {
          label: "Rare",
          textGradient: "linear-gradient(180deg,#2244B0,#57A4FE)",
          borderGradient: "linear-gradient(180deg,#2244B0,#57A4FE)",
          fill: "#0C172B"
        },

        epic: {
          label: "Epic",
          textGradient: "linear-gradient(180deg,#8A01A1,#FD34FE)",
          borderGradient: "linear-gradient(180deg,#8A01A1,#FD34FE)",
          fill: "#27052A"
        },

        mythic: {
          label: "Mythic",
          textGradient: "linear-gradient(180deg,#FFF006,#FFD114)",
          borderGradient: "linear-gradient(180deg,#FFF006,#FFD114)",
          fill: "#332D03"
        },

      exclusive: {
        label: "Exclusive",
        textGradient: "linear-gradient(180deg,#8CFFCB 0%,#14735B 25.1%,#33E7FF 50%,#154A76 74.6%,#4FA4FF 100%)",
        borderGradient: "linear-gradient(180deg,#8CFFCB 0%,#14735B 25.1%,#33E7FF 50%,#154A76 74.6%,#4FA4FF 100%)",
          fill: "#0A2E33"
      },

        secret: {
          label: "Secret",
          textGradient: "linear-gradient(180deg,#FF8700,#FF0F0C)",
          borderGradient: "linear-gradient(180deg,#FF8700,#FF0F0C)",
          fill: "#330F01"
        },

        nightmare: {
          label: "Nightmare",
          textGradient: "linear-gradient(180deg,#492590,#2A1E42)",
          borderGradient: "linear-gradient(180deg,#492590,#2A1E42)",
          fill: "#0C0715"
        },

        apex: {
          label: "Apex",
          textGradient: "linear-gradient(180deg,#9D0078,#0063F8)",
          borderGradient: "linear-gradient(180deg,#9D0078,#0063F8)",
          fill: "#100A25"
        },

        shiny: {
          label: "Shiny",
          isShiny: true,
          textGradient: "linear-gradient(90deg, red, orange, yellow, lime, cyan, blue, magenta, red)",
          borderGradient: "linear-gradient(90deg, red, orange, yellow, lime, cyan, blue, magenta, red)"
        },

        "default": {
          label: "Unknown",
          textColor: "#ffffff",
          borderColor: "#ffffff"
        },

      };

        function getRarityStyle(unit) {
          return rarityStyles[unit.rarity] || rarityStyles["default"];
        }

        function isSupport(unit) {
          var l = (unit.levels || [])[0] || {};
          return l.damage == null && (l.dmgBoost != null || l.rangeBoost != null);
        }

        function buildStats(unit) {
          var levels = unit.levels || [];
          if (!levels.length) return { cols: [], rows: [] };

          var eff = getBuffEffects();
          var dmgMult = eff.damageMult * (isShinyMode ? SHINY_MULT : 1);
          var rngMult = eff.rangeMult;

          function has(key) { return levels.some(function (l) { return l[key] != null; }); }
          function cell(v, digits) { return v == null || !isFinite(v) ? "-" : v.toFixed(digits); }
          function money(v) { return v == null ? "-" : "$" + Math.round(v).toLocaleString("en-US"); }

          var defs = [["Lvl", function (l) { return l.level; }]];
          if (has("damage")) defs.push(["DMG", function (l) { return cell(l.damage * dmgMult, 1); }]);
          if (has("range")) defs.push(["RNG", function (l) { return cell(l.range * rngMult, 1); }]);
          if (has("cd")) defs.push(["CD", function (l) { return cell(l.cd * eff.cdMult, l.cd < 0.1 ? 3 : 2); }]);
          if (has("damage") && has("cd")) defs.push(["DPS", function (l) { return cell(l.damage * dmgMult / (l.cd * eff.cdMult), 1); }]);
          if (has("dmgBoost")) defs.push(["DMG%", function (l) { return l.dmgBoost == null ? "-" : "+" + l.dmgBoost + "%"; }]);
          if (has("rangeBoost")) defs.push(["RNG%", function (l) { return l.rangeBoost == null ? "-" : "+" + l.rangeBoost + "%"; }]);
          if (has("cost")) defs.push(["Cost", function (l) { return money(l.cost); }]);

          return {
            cols: defs.map(function (d) { return d[0]; }),
            rows: levels.map(function (l) { return defs.map(function (d) { return d[1](l); }); })
          };
        }

        function computeUnitDps(unit) {
          var lv = (unit.levels || []).filter(function (l) { return isFinite(l.damage) && l.cd > 0; });
          if (!lv.length) return { placement: null, maxed: null };
          var eff = getBuffEffects();
          var mult = eff.damageMult * (isShinyMode ? SHINY_MULT : 1) / eff.cdMult * (unit.placements || 1);
          return {
            placement: lv[0].damage / lv[0].cd * mult,
            maxed: lv[lv.length - 1].damage / lv[lv.length - 1].cd * mult
          };
        }

        function totalCostStat(u) {
          var costs = (u.levels || []).map(function (l) { return Number(l.cost); }).filter(isFinite);
          if (!costs.length) return null;
          return costs.reduce(function (a, b) { return a + b; }, 0) * (u.placements || 1);
        }

        function computeTotalDpsBoost(unit) {
          if (computeUnitDps(unit).maxed == null) return 0;
          var eff = getBuffEffects();
          return (eff.damageMult / eff.cdMult - 1) * 100;
        }

        function makeBuffTabsCard(unit) {
          var outer = document.createElement("div");
          outer.style.marginTop = "14px";

          var card = document.createElement("div");
          card.className = "buff-tabs-card";
          outer.appendChild(card);

          var title = document.createElement("div");
          title.textContent = "Boosts";
          title.style.textAlign = "center";
          title.style.fontSize = "14px";
          title.style.fontWeight = "bold";
          title.style.padding = "8px 0 6px";
          title.style.color = "#fff";
          title.style.background = "rgba(10, 8, 22, 0.95)";
          title.style.borderBottom = "2px solid #ffa45b";
          card.appendChild(title);

          var header = document.createElement("div");
          header.className = "buff-tabs-header";
          card.appendChild(header);

          var body = document.createElement("div");
          body.className = "buff-tabs-body";
          card.appendChild(body);

          function redraw() {
            playUiClickSound();
            allowDisplayAnimation = false;
            displayUnit(unit);
          }

          var tabs = {};
          function addTab(label, key) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "buff-tab-btn";
            btn.textContent = label;
            btn.addEventListener("click", function () {
              playUiClickSound();
              activateTab(key);
            });
            header.appendChild(btn);
            var panel = document.createElement("div");
            body.appendChild(panel);
            tabs[key] = { btn: btn, panel: panel };
            return panel;
          }

          function activateTab(key) {
            currentBuffTabKey = key;
            Object.keys(tabs).forEach(function (k) {
              tabs[k].btn.classList.toggle("active", k === key);
              tabs[k].panel.style.display = k === key ? "block" : "none";
            });
          }

          var permPanel = addTab("Unit Boosts", "perm");
          var enchPanel = addTab("Enchant", "ench");

          var resetBtn = document.createElement("button");
          resetBtn.type = "button";
          resetBtn.className = "buff-reset-btn";
          resetBtn.textContent = "\u21ba";
          resetBtn.title = "Reset all boosts";
          resetBtn.setAttribute("aria-label", "Reset all boosts");
          resetBtn.addEventListener("click", function () {
            buffState = { boosts: [], levels: {}, shiny: {}, enchant: "none" };
            redraw();
          });
          header.appendChild(resetBtn);

          function boostRow(selected, index) {
            var wrap = document.createElement("div");
            wrap.style.marginBottom = "6px";
            var opts = [{ value: "none", label: "Select Boost...", placeholder: true }];
            BOOST_UNITS.forEach(function (u) {
              var top = u.levels[u.levels.length - 1];
              opts.push({
                value: u.name,
                label: u.name + ": " + ((u.passives[0] || {}).title || "Boost") + " (" + (u.name === selected ? boostText(boostLevel(u.name), u.name) : boostText(top)) + ")",
                disabled: u.name !== selected && buffState.boosts.indexOf(u.name) !== -1
              });
            });
            wrap.appendChild(makeUESelect(opts, selected, function (v) {
              if (v === "none") buffState.boosts.splice(index, 1);
              else buffState.boosts[index] = v;
              redraw();
            }, { searchable: false }));

            if (selected !== "none") {
              var src = BOOST_UNITS.filter(function (u) { return u.name === selected; })[0];
              var label = document.createElement("div");
              label.className = "buff-panel-label";
              label.style.fontSize = "12px";
              label.style.marginTop = "4px";
              label.textContent = src.name + " Level";
              wrap.appendChild(label);
              wrap.appendChild(makeUESelect(src.levels.map(function (l) {
                return { value: l.level, label: l.level + " (" + boostText(l, selected) + ")" };
              }), boostLevel(selected).level, function (v) {
                buffState.levels[selected] = Number(v);
                redraw();
              }, { searchable: false, noMarginTop: true }));

              var shinyOn = !!buffState.shiny[selected];
              var shinyLabel = document.createElement("div");
              shinyLabel.className = "buff-panel-label";
              shinyLabel.style.fontSize = "12px";
              shinyLabel.style.marginTop = "6px";
              shinyLabel.textContent = src.name + " Shiny";
              wrap.appendChild(shinyLabel);
              var shinyBtn = document.createElement("button");
              shinyBtn.type = "button";
              shinyBtn.className = "buff-shiny-btn" + (shinyOn ? " on" : "");
              shinyBtn.textContent = shinyOn ? "Shiny" : "Normal";
              shinyBtn.setAttribute("aria-pressed", String(shinyOn));
              shinyBtn.setAttribute("aria-label", src.name + " Shiny");
              shinyBtn.addEventListener("click", function () {
                buffState.shiny[selected] = !shinyOn;
                if (shinyOn) playShinyOffSound(); else playShinyOnSound();
                allowDisplayAnimation = false;
                displayUnit(unit);
              });
              wrap.appendChild(shinyBtn);
            }
            permPanel.appendChild(wrap);
          }
          buffState.boosts.forEach(boostRow);
          if (buffState.boosts.length < BOOST_UNITS.length) boostRow("none", buffState.boosts.length);

          enchPanel.appendChild(makeUESelect(
            [{ value: "none", label: "Select Enchant...", placeholder: true }].concat(enchants.map(function (e) {
              return { value: e.name, label: enchantLabel(e) };
            })),
            buffState.enchant,
            function (v) {
              buffState.enchant = v;
              redraw();
            },
            { searchable: false, noMarginTop: true }
          ));

          var picked = currentEnchant();
          if (picked && picked.bossDamage && !isSupport(unit)) {
            var note = document.createElement("div");
            note.className = "buff-panel-label";
            note.style.marginTop = "8px";
            note.style.lineHeight = "1.5";
            note.style.whiteSpace = "normal";
            note.style.opacity = "0.85";
            note.textContent = "The +" + pct(picked.bossDamage) + "% boss damage only works on bosses, so it is not in the numbers.";
            enchPanel.appendChild(note);
          }

          var summary = document.createElement("div");
          summary.className = "buff-summary";
          summary.style.color = "#ff8c00";
          summary.textContent = isSupport(unit)
            ? "Total Range Boost: " + ((getBuffEffects().rangeMult - 1) * 100).toFixed(1) + "%"
            : "Total DPS Boost: " + computeTotalDpsBoost(unit).toFixed(1) + "%";
          body.appendChild(summary);

          activateTab(currentBuffTabKey);
          return outer;
        }

      function getShinyGradient() {
        return "linear-gradient(90deg, red, orange, yellow, lime, cyan, blue, magenta, red)";
      }

      function applyShinyBorder(frame) {

        if (!frame) return;

        frame.style.background = getShinyGradient();
        frame.style.backgroundSize = "200% 200%";
        frame.style.animation = "shinyBorderLoop 6s linear infinite";
      }

      function clearShinyBorderAnimation(frame) {

        if (!frame) return;

        frame.style.animation = "none";
        frame.style.background = "";
      }

        function makeShinyBox(unit) {
          var outer = document.createElement("div");
          outer.style.padding = "2px";
          outer.style.borderRadius = "10px";
          outer.style.border = "2px solid rgba(255, 164, 91, 0.55)";
          outer.style.backgroundColor = "#681f62";
          outer.style.flex = "1 1 0";
          outer.style.boxSizing = "border-box";
          outer.style.width = "100%";

          var inner = document.createElement("div");
          inner.style.backgroundColor = "rgba(10, 8, 22, 0.88)";
          inner.style.borderRadius = "8px";
          inner.style.padding = "10px 12px";
          inner.style.textAlign = "center";
          inner.style.color = "white";

          var label = document.createElement("div");
          label.textContent = "Shiny Mode";
          label.style.fontSize = "14px";
          label.style.marginBottom = "6px";

          var button = document.createElement("div");
          button.textContent = isShinyMode ? "Shiny" : "Normal";
          button.style.padding = "8px 0";
          button.style.borderRadius = "8px";
          button.style.border = "2px solid #ffa45b";
          button.style.cursor = "pointer";
          button.style.userSelect = "none";
          button.style.fontSize = "15px";
          button.style.backgroundColor =
              isShinyMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.3)";
          button.style.transition = "background-color 0.15s";

          button.addEventListener("mouseover", function () {
            button.style.backgroundColor =
                isShinyMode ? "rgba(255,255,255,0.23)" : "rgba(255,255,255,0.10)";
          });

          button.addEventListener("mouseout", function () {
            button.style.backgroundColor =
                isShinyMode ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.3)";
          });

          button.addEventListener("click", function () {
            if (!isShinyMode) {
              playShinyOnSound();
            } else {
              playShinyOffSound();
            }

            shinyToggleTriggered = true;
            isShinyMode = !isShinyMode;
            allowDisplayAnimation = false;
            displayUnit(unit);
          });

          inner.appendChild(label);
          inner.appendChild(button);
          outer.appendChild(inner);

          return outer;
        }

      function getTypeLabel(unit) {
        var tags = unit.typeTags || [];
        return tags.length ? tags.join(" \u2022 ") : "\u2014";
      }

      function makePassiveRow(unit, rarityStyle, GLASS_BG) {
        var row = document.createElement("div");
        row.style.display = "flex";
        row.style.flexWrap = "wrap";
        row.style.gap = "10px";
        row.style.marginBottom = "15px";
        row.style.justifyContent = "center";

        var passiveContainer = document.createElement("div");
        passiveContainer.classList.add("passive-container");
        passiveContainer.style.flex = "1 1 100%";

        var passiveOuter = document.createElement("div");
        passiveOuter.style.padding = "2px";
        passiveOuter.style.borderRadius = "12px";
        passiveOuter.style.background = rarityStyle.textGradient
          ? rarityStyle.textGradient
          : (rarityStyle.borderColor || "#ffa45b");

        var passiveShell = document.createElement("div");
        passiveShell.style.background = GLASS_BG;
        passiveShell.style.borderRadius = "10px";
        passiveShell.style.overflow = "hidden";

        var passiveButton = document.createElement("div");
        passiveButton.style.padding = "10px 14px";
        passiveButton.style.color = "#fff";
        passiveButton.style.cursor = "pointer";
        passiveButton.style.fontSize = "14px";
        passiveButton.style.display = "flex";
        passiveButton.style.justifyContent = "space-between";
        passiveButton.style.alignItems = "center";
        passiveButton.style.borderRadius = "10px";
        passiveButton.innerHTML =
          "<span>Passives</span><span class='arrow' style='transition:transform .3s'>&#9660;</span>";

        var passivePanel = document.createElement("div");
        passivePanel.style.background = GLASS_BG;
        passivePanel.style.maxHeight = "0";
        passivePanel.style.opacity = "0";
        passivePanel.style.overflow = "hidden";
        passivePanel.style.padding = "0 14px";
        passivePanel.style.transition = "max-height .35s, opacity .25s, padding .3s";

        var passiveOpen = passiveIsOpen;

        var passives = (unit.passives || []).slice();
        if (!passives.length) passives.push({ title: "NO PASSIVE", text: "This unit has no passive." });

        var passiveContent = document.createElement("div");

        if (passives.length) {
          passives.forEach(function (p) {
            var block = document.createElement("div");
            block.style.margin = "10px 0";
            block.style.textAlign = "center";

      var pt = document.createElement("div");
      pt.style.display = "inline-flex";
      pt.style.alignItems = "center";
      pt.style.gap = "6px";
      pt.style.fontSize = "15px";
      pt.style.fontWeight = "bold";
      pt.style.padding = "4px 8px";
      pt.style.borderRadius = "6px";
      pt.style.backgroundColor = "rgba(255,255,255,0.06)";
      pt.style.marginBottom = "4px";

      var titleText = document.createElement("span");
      titleText.textContent = p.title;

      titleText.style.color = "#ff3c3b";

      pt.appendChild(titleText);

            var ptext = document.createElement("div");
            ptext.classList.add("ue-passive-text");
            applyPassiveColorize(ptext, p.text);
            ptext.style.fontSize = "13px";
            ptext.style.lineHeight = "1.4";

            block.appendChild(pt);
            block.appendChild(ptext);
            passiveContent.appendChild(block);
          });
        }
        passivePanel.appendChild(passiveContent);

      passiveButton.addEventListener("click", function () {
        var arrow = passiveButton.querySelector(".arrow");

        passiveOpen = !passiveOpen;
        passiveIsOpen = passiveOpen;

        if (passiveOpen) {
          passivePanel.style.maxHeight = passivePanel.scrollHeight + 40 + "px";
          passivePanel.style.opacity = "1";
          passivePanel.style.padding = "10px 14px 12px";
          if (arrow) arrow.style.transform = "rotate(180deg)";
        } else {
          passivePanel.style.maxHeight = "0px";
          passivePanel.style.opacity = "0";
          passivePanel.style.padding = "0 14px";
          if (arrow) arrow.style.transform = "rotate(0deg)";
        }
      });

        if (passiveIsOpen) {
          var _arrow = passiveButton.querySelector(".arrow");
          passivePanel.style.transition = "none";
          passivePanel.style.maxHeight = "2000px";
          passivePanel.style.opacity = "1";
          passivePanel.style.padding = "10px 14px 12px";
          if (_arrow) _arrow.style.transform = "rotate(180deg)";
          requestAnimationFrame(function() {
            passivePanel.style.transition = "max-height .35s, opacity .25s, padding .3s";
          });
        }

        passiveShell.appendChild(passiveButton);
        passiveShell.appendChild(passivePanel);
        passiveOuter.appendChild(passiveShell);
        passiveContainer.appendChild(passiveOuter);
        row.appendChild(passiveContainer);

        return row;
      }

      function makeInfoTable(unit, rarityStyle) {
        var infoTable = document.createElement("div");
        infoTable.classList.add("unit-table-container", "ue-info-table");

        infoTable.style.backgroundColor = "rgba(10, 8, 22, 0.92)";
        infoTable.style.border = "1px solid rgba(255, 164, 91, 0.4)";
        infoTable.style.borderRadius = "8px";
        infoTable.style.marginBottom = "12px";
        infoTable.style.overflow = "hidden";
        infoTable.style.width = "100%";
        infoTable.style.boxSizing = "border-box";

        infoTable.innerHTML = "<table><tr><th>ATK Type</th><th>" + (unit.placements === 1 ? "PLCMT" : "PLCMTS") + "</th><th>Rarity</th></tr>"
          + "<tr><td>" + (unit.attackType || "\u2014") + "</td><td>" + (unit.placements || "\u2014") + "</td><td>" + rarityStyle.label + "</td></tr></table>";

        requestAnimationFrame(() => ueAutoFitTable(infoTable));
        if (typeof ResizeObserver !== "undefined") {
          new ResizeObserver(() => ueAutoFitTable(infoTable)).observe(infoTable);
        } else {
          window.addEventListener("resize", () => ueAutoFitTable(infoTable));
        }

        return infoTable;
      }

      function makeObtainmentBar(unit, rarityStyle, GLASS) {
        var txt = (unit && unit.obtainment) ? String(unit.obtainment).trim() : "";
        if (!txt) return null;

        var wrap = document.createElement("div");
        wrap.style.textAlign = "center";
        wrap.style.width = "100%";

        var outer = document.createElement("div");
        outer.style.display = "inline-block";
        outer.style.margin = "0 auto 18px auto";
        outer.style.padding = "2px";
        outer.style.borderRadius = "10px";
        outer.style.background = rarityStyle.textGradient
          ? rarityStyle.textGradient
          : (rarityStyle.borderColor || "#ffa45b");

        var inner = document.createElement("div");
        inner.style.padding = "8px 12px";
        inner.style.borderRadius = "8px";
        inner.style.backgroundColor = GLASS || "rgba(10, 8, 22, 0.88)";
        inner.style.fontSize = "12px";
        inner.style.color = "#fff";
        inner.style.lineHeight = "1.25";

        inner.innerHTML = "<strong>Obtainment:</strong> " + txt;

        outer.appendChild(inner);
        wrap.appendChild(outer);
        return wrap;
      }

      function makeShinyRow(unit) {
        var row = document.createElement("div");
        row.style.marginBottom = "12px";
        row.appendChild(makeShinyBox(unit));
        return row;
      }

      window.__ueVD = {
        loaded: false,
        loading: false,
        byBaseText: null
      };

      function ueVDNorm(s) {
        return String(s || "")
          .toLowerCase()
          .replace(/[\u2019]/g, "'")
          .replace(/[^a-z0-9]+/g, " ")
          .trim()
          .replace(/\s+/g, " ");
      }

      function getValueFeed(url) {
        return Promise.race([
          fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }),
          new Promise(function (resolve, reject) { setTimeout(function () { reject(new Error("Timed out")); }, 6000); })
        ]);
      }

      var valuesPromise = null;

      function loadValues() {
        if (valuesPromise) return valuesPromise;

        function real(x) { return x == null || x === "" || x === "N/A" ? null : x; }
        function pick(v) { return { value: real(v.value), demand: real(v.demand), state: real(v.state) }; }

        valuesPromise = Promise.all([
          getFeed("values").catch(function () { return {}; }),
          getValueFeed("https://fntd2.com/fntd-legacy/all_units.json").catch(function () { return null; }),
          getValueFeed("https://fntd2-value-logs-existences.pages.dev/fntd-legacy-logs.json").catch(function () { return []; })
        ]).then(function (feeds) {
          var all = {};
          var live = feeds[1];

          function entry(name) {
            var k = ueVDNorm(name);
            return all[k] || (all[k] = { variants: [] });
          }

          Object.keys(feeds[0]).forEach(function (name) {
            var s = feeds[0][name];
            entry(name).variants = [s.normal, s.shiny].filter(Boolean).map(pick);
          });

          Object.keys(live || {}).forEach(function (k) {
            var u = live[k];
            if (!u || !u.baseText || !Array.isArray(u.variants)) return;
            entry(u.baseText).variants = u.variants.map(pick);
          });

          var logs = [];
          (Array.isArray(feeds[2]) ? feeds[2] : []).forEach(function (day) {
            Object.keys(day || {}).forEach(function (k) {
              if (day[k] && day[k].baseText && day[k].updatedData) logs.push({ shiny: /^shiny[A-Z0-9]/.test(k), log: day[k] });
            });
          });
          logs.sort(function (a, b) { return String(a.log.timestamp).localeCompare(String(b.log.timestamp)); });

          var latest = {};
          logs.forEach(function (l) {
            var k = l.log.baseText + (l.shiny ? "|1" : "|0");
            latest[k] = Object.assign(latest[k] || {}, l.log.updatedData);
          });
          Object.keys(latest).forEach(function (k) {
            var cut = k.lastIndexOf("|");
            var e = entry(k.slice(0, cut));
            var i = Number(k.slice(cut + 1));
            var v = e.variants[i] || { value: null, demand: null, state: null };
            ["value", "demand", "state"].forEach(function (f) {
              if (!(f in latest[k])) return;
              if (!live || !v[f]) v[f] = real(latest[k][f]);
            });
            e.variants[i] = v;
          });

          return all;
        });

        return valuesPromise;
      }

      function ueVDLoad(cb) {
        if (window.__ueVD.loaded && window.__ueVD.byBaseText) {
          if (typeof cb === "function") cb();
          return;
        }
        if (!window.__ueVD._cbs) window.__ueVD._cbs = [];
        if (typeof cb === "function") window.__ueVD._cbs.push(cb);
        if (window.__ueVD.loading) return;

        window.__ueVD.loading = true;

        function _flush() {
          var cbs = window.__ueVD._cbs || [];
          window.__ueVD._cbs = [];
          cbs.forEach(function (f) { try { f(); } catch (e) {} });
        }

        loadValues()
          .then(function (all) {
            var map = {};
            Object.keys(all).forEach(function (k) { map[k] = all[k].variants; });
            return map;
          })
          .then(function (map) {
            window.__ueVD.byBaseText = map;
            window.__ueVD.loaded = true;
            window.__ueVD.loading = false;
            _flush();
          })
          .catch(function (err) {
            console.warn("UE Value/Demand fetch failed:", err);
            window.__ueVD.byBaseText = {};
            window.__ueVD.loaded = true;
            window.__ueVD.loading = false;
            _flush();
          });
      }

      function ueVDGetForUnit(unitObj) {
        var list = unitObj && window.__ueVD.byBaseText && window.__ueVD.byBaseText[ueVDNorm(unitObj.name)];
        return (list && list[isShinyMode ? 1 : 0]) || null;
      }

      function ueVDAutoFit(el, maxPx, minPx) {
        if (!el) return;
        el.style.fontSize = maxPx + "px";
        el.style.whiteSpace = "nowrap";
        el.style.overflow = "hidden";

        var tries = 0;
        while (tries < 40 && el.scrollWidth > el.clientWidth && maxPx > minPx) {
          maxPx -= 1;
          el.style.fontSize = maxPx + "px";
          tries++;
        }
      }

      function ueVDTrendFromState(stateStr) {
        var s = String(stateStr || "").toLowerCase();

        if (s.includes("rising") || s.includes("increase")) {
          return { ch: "▲", color: "#6bdc7f" };
        }

        if (s.includes("dropping") || s.includes("decrease")) {
          return { ch: "▼", color: "#e26d6d" };
        }

        return null;
      }

      function ueUpdateValueDemandPanel(unitObj, rootEl, rarityStyle) {

        var scope = rootEl || document;

        var wrap = scope.querySelector ? scope.querySelector("#ueValueDemand") : document.getElementById("ueValueDemand");
        var valueEl = scope.querySelector ? scope.querySelector("#ueValueText") : document.getElementById("ueValueText");
        var demandEl = scope.querySelector ? scope.querySelector("#ueDemandText") : document.getElementById("ueDemandText");

        var vdOuter = scope.querySelector ? scope.querySelector("#ueValueDemandOuter") : document.getElementById("ueValueDemandOuter");
        var arrowEl = scope.querySelector ? scope.querySelector("#ueVDArrow") : document.getElementById("ueVDArrow");

        if (!wrap || !valueEl || !demandEl) return;

        if (!unitObj) {
          wrap.style.display = "none";
          return;
        }

      if (vdOuter) {
        if (isShinyMode) {
          if (typeof applyShinyBorder === "function") {
            applyShinyBorder(vdOuter, unitObj);
          }
        } else {
          if (typeof clearShinyBorderAnimation === "function") {
            clearShinyBorderAnimation(vdOuter);
          }

          vdOuter.style.background =
            (rarityStyle && rarityStyle.textGradient)
              ? rarityStyle.textGradient
              : ((rarityStyle && rarityStyle.borderColor)
                  ? rarityStyle.borderColor
                  : "#ffa45b");
        }
      }

        if (!window.__ueVD.loaded || !window.__ueVD.byBaseText) {
          valueEl.textContent = "Loading...";
          demandEl.textContent = "Loading...";
          if (arrowEl) arrowEl.textContent = "";
          wrap.style.display = "block";

          setTimeout(function () {
            ueVDAutoFit(valueEl, 12, 9);
            ueVDAutoFit(demandEl, 12, 9);
          }, 0);

          return;
        }

        var vd = ueVDGetForUnit(unitObj);

        if (!vd) {
          valueEl.textContent = "N/A";
          demandEl.textContent = "N/A";
          if (arrowEl) arrowEl.textContent = "";
          wrap.style.display = "block";

          setTimeout(function () {
            ueVDAutoFit(valueEl, 12, 9);
            ueVDAutoFit(demandEl, 12, 9);
          }, 0);

          return;
        }

        valueEl.textContent = (vd.value == null ? "N/A" : String(vd.value));
        demandEl.textContent = (vd.demand != null ? String(vd.demand) : vd.state != null ? String(vd.state) : "N/A");

        if (arrowEl) {
          arrowEl.textContent = "";
          arrowEl.style.color = "white";
          var a = ueVDTrendFromState(vd.state);
          if (a) {
            arrowEl.textContent = a.ch;
            arrowEl.style.color = a.color;
          }
        }

        wrap.style.display = "block";

      var vdInner = scope.querySelector("#ueValueDemandInner");

      if (vdInner) {
        vdInner.classList.remove(
          "vd-stable",
          "vd-unstable",
          "vd-hyped",
          "vd-rising",
          "vd-dropping",
          "vd-manipulated",
          "vd-fluctuating",
          "vd-underpaid",
          "vd-overpaid"
        );

        if (vd && vd.state) {
          var s = String(vd.state).toLowerCase();

          if (s.includes("unstable"))         vdInner.classList.add("vd-unstable");
          else if (s.includes("stable"))      vdInner.classList.add("vd-stable");
          else if (s.includes("hyped"))       vdInner.classList.add("vd-hyped");
          else if (s.includes("rising"))      vdInner.classList.add("vd-rising");
          else if (s.includes("dropping"))    vdInner.classList.add("vd-dropping");
          else if (s.includes("manipulated")) vdInner.classList.add("vd-manipulated");
          else if (s.includes("overpaid"))    vdInner.classList.add("vd-overpaid");
          else if (s.includes("underpaid"))   vdInner.classList.add("vd-underpaid");
          else if (s.includes("fluctuating")) vdInner.classList.add("vd-fluctuating");
        }
      }

        setTimeout(function () {
          ueVDAutoFit(valueEl, 12, 9);
          ueVDAutoFit(demandEl, 12, 9);
        }, 0);
      }

      function ueAutoFitTable(container) {
        if (!container) return;
        if (window.innerWidth <= 768) return;

        var table = container.querySelector("table");
        if (!table) return;

        table.style.fontSize = "";

        table.style.setProperty("width", "auto", "important");

        var parentWidth = container.clientWidth;
        var tableWidth  = table.scrollWidth;

        table.style.removeProperty("width");

        if (tableWidth <= parentWidth) return;

        var scale = parentWidth / tableWidth;
        var newFont = Math.max(10, Math.floor(14 * scale));
        table.style.fontSize = newFont + "px";

        var cells = table.querySelectorAll("th, td");
        cells.forEach(function(cell) {
          cell.style.padding = (Math.max(4, 8 * scale)).toFixed(1) + "px " +
                               (Math.max(3, 6 * scale)).toFixed(1) + "px";
        });
      }

        function displayUnit(unit) {
          var rarityStyle = getRarityStyle(unit);
          var wrapper = document.createElement("div");

          try {
            if (unit && unit.name && location.pathname.indexOf("legacy-engine") !== -1) {
              var _ueBase = location.pathname.replace(/(\/legacy-engine)(\/.*)?$/, "$1");
              history.replaceState(null, "", _ueBase + "/" + encodeURIComponent(String(unit.name).replace(/\s+/g, "-")));
            }
          } catch (_e) {}

          wrapper.style.maxWidth = "600px";
          wrapper.style.margin = "0 auto";

          if (allowDisplayAnimation && !shinyToggleTriggered) {
              wrapper.style.opacity = "0";
              wrapper.style.transform = "translateY(10px)";
              wrapper.style.transition = "opacity .2s ease-out, transform .2s ease-out";
          } else {
              wrapper.style.opacity = "1";
              wrapper.style.transform = "translateY(0)";
              wrapper.style.transition = "none";
          }

          var GLASS     = "rgba(10, 8, 22, 0.88)";
          var GLASS_BG  = "rgba(10, 8, 22, 0.84)";

          var title = document.createElement("h3");
          title.textContent = unit.name;
          title.style.fontSize = "28px";
          title.style.margin = "0 0 20px 0";
          title.style.textAlign = "center";

          if (rarityStyle.textGradient) {
              ueSetRarityTextGradient(title, rarityStyle.textGradient);
              title.style.backgroundSize = "100% 1lh";
              title.style.backgroundOrigin = "content-box";
              title.style.backgroundRepeat = "repeat-y";
              title.style.webkitBackgroundClip = "text";
              title.style.color = "transparent";
          } else {
              title.style.color = rarityStyle.textColor;
          }
          wrapper.appendChild(title);

      var imgFrameOuter = document.createElement("div");
      imgFrameOuter.style.position = "relative";
      imgFrameOuter.style.display = "flex";
      imgFrameOuter.style.justifyContent = "center";
      imgFrameOuter.style.margin = "10px auto 0";

      var imgFrame = document.createElement("div");
      imgFrame.style.position = "relative";
      imgFrame.style.padding = "3px";
      imgFrame.style.borderRadius = "12px";
      imgFrame.style.boxSizing = "border-box";

      if (isShinyMode) {
        applyShinyBorder(imgFrame, unit);
      } else {
        clearShinyBorderAnimation(imgFrame);
        imgFrame.style.background = rarityStyle.textGradient
          ? rarityStyle.textGradient
          : (rarityStyle.borderColor || "#ffa45b");
      }

      var imgInner = document.createElement("div");
      imgInner.style.borderRadius = "9px";
      imgInner.style.overflow = "hidden";
      imgInner.style.backgroundColor = (!isShinyMode && rarityStyle.fill) ? rarityStyle.fill : GLASS;
      imgInner.style.width = "220px";
      imgInner.style.height = "220px";
      imgInner.style.display = "flex";
      imgInner.style.alignItems = "center";
      imgInner.style.justifyContent = "center";
      imgInner.style.position = "relative";
      var imgVig = document.createElement("div");
      imgVig.className = "ue-rarity-vignette";
      imgInner.appendChild(imgVig);

      var img = document.createElement("img");
      img.src = unit.imgNormal || PLACEHOLDER;
      img.alt = unit.name;
      img.style.width = "220px";
      img.style.height = "220px";
      img.style.objectFit = "contain";
      img.style.display = "block";

      imgInner.appendChild(img);
      imgFrame.appendChild(imgInner);
      imgFrameOuter.appendChild(imgFrame);
      wrapper.appendChild(imgFrameOuter);

      if (window.innerWidth <= 520) {
        imgFrameOuter.style.display = "flex";
        imgFrameOuter.style.flexDirection = "column";
        imgFrameOuter.style.alignItems = "center";
        imgFrameOuter.style.paddingRight = "0";
      }

      var vdWrap = document.createElement("div");
      vdWrap.id = "ueValueDemand";
      vdWrap.style.display = "none";
      vdWrap.style.margin = "10px auto 12px auto";
      vdWrap.style.maxWidth = "260px";
      vdWrap.style.width = "95%";

      var vdOuter = document.createElement("div");
      vdOuter.id = "ueValueDemandOuter";
      vdOuter.style.padding = "2px";
      vdOuter.style.borderRadius = "10px";
      vdOuter.style.background = rarityStyle.textGradient
        ? rarityStyle.textGradient
        : (rarityStyle.borderColor || "#ffa45b");

      var vdInner = document.createElement("div");
      vdInner.id = "ueValueDemandInner";
      vdInner.className = "vd-panel";
      vdInner.style.borderRadius = "8px";
      vdInner.style.padding = "10px 8px";
      vdInner.style.boxSizing = "border-box";
      vdInner.style.position = "relative";

      var vdGrid = document.createElement("div");
      vdGrid.style.display = "grid";
      vdGrid.style.gridTemplateColumns = "1fr 1fr";
      vdGrid.style.gap = "10px";
      vdGrid.style.position = "relative";

      function makeVDCol(titleText, valueId, isLeft) {
        var col = document.createElement("div");
        col.style.textAlign = "center";
        col.style.minWidth = "0";

        var tRow = document.createElement("div");
        tRow.style.display = "flex";
        tRow.style.alignItems = "center";
        tRow.style.justifyContent = "center";
        tRow.style.gap = "6px";

        var t = document.createElement("div");
        t.style.fontSize = "12px";
        t.style.opacity = "0.85";
        t.textContent = titleText;

        if (isLeft) {
          var a = document.createElement("span");
          a.id = "ueVDArrow";
          a.textContent = "";
          a.style.fontSize = "12px";
          a.style.lineHeight = "1";
          a.style.display = "inline-flex";
          a.style.alignItems = "center";
          a.style.justifyContent = "center";
          a.style.transform = "translateY(-1px)";
          tRow.appendChild(t);
          tRow.appendChild(a);
        } else {
          tRow.appendChild(t);
        }

        var v = document.createElement("div");
        v.id = valueId;

        v.style.fontSize = "12px";
        v.style.fontWeight = "bold";
        v.style.lineHeight = "1.15";

        v.style.whiteSpace = "nowrap";
        v.style.overflow = "hidden";
        v.style.textOverflow = "clip";

        v.textContent = "N/A";

        col.appendChild(tRow);
        col.appendChild(v);
        return col;
      }

      var colA = makeVDCol("Value", "ueValueText", true);
      colA.style.marginRight = "0px";

      var colB = makeVDCol("Demand", "ueDemandText", false);
      colB.style.paddingLeft = "8px";

      vdGrid.appendChild(colA);
      var vdDivider = document.createElement("div");
      vdDivider.style.position = "absolute";
      vdDivider.style.left = "50%";
      vdDivider.style.top = "12.5%";
      vdDivider.style.height = "75%";
      vdDivider.style.width = "2px";
      vdDivider.style.background = "#ffa45b";
      vdDivider.style.transform = "translateX(-1px)";
      vdDivider.style.pointerEvents = "none";
      vdDivider.style.borderRadius = "1px";

      vdInner.appendChild(vdDivider);
      vdGrid.appendChild(colB);

      vdInner.appendChild(vdGrid);
      vdOuter.appendChild(vdInner);
      vdWrap.appendChild(vdOuter);
      wrapper.appendChild(vdWrap);

      if (isShinyMode) {
        applyShinyBorder(vdOuter, unit);
      } else {
        clearShinyBorderAnimation(vdOuter);
      }

      ueUpdateValueDemandPanel(unit, wrapper, rarityStyle);
      ueVDLoad(function () { ueUpdateValueDemandPanel(unit, wrapper, rarityStyle); });

          var typeBarWrapper = document.createElement("div");
          typeBarWrapper.style.textAlign = "center";
          typeBarWrapper.style.width = "100%";

          var typeBarOuter = document.createElement("div");
          typeBarOuter.style.display = "inline-block";
          typeBarOuter.style.margin = "10px auto 18px auto";
          typeBarOuter.style.padding = "2px";
          typeBarOuter.style.borderRadius = "10px";
          typeBarOuter.style.background = rarityStyle.textGradient
              ? rarityStyle.textGradient
              : (rarityStyle.borderColor || "#ffa45b");

          var typeBar = document.createElement("div");
          typeBar.style.padding = "6px 12px";
          typeBar.style.borderRadius = "8px";
          typeBar.style.backgroundColor = GLASS;
          typeBar.style.fontSize = "14px";
          typeBar.innerHTML = "<strong>Tag:</strong> " + getTypeLabel(unit);

          typeBarOuter.appendChild(typeBar);
          typeBarWrapper.appendChild(typeBarOuter);
          wrapper.appendChild(typeBarWrapper);
          var obtainBar = makeObtainmentBar(unit, rarityStyle, GLASS);
          if (obtainBar) wrapper.appendChild(obtainBar);

          var buttonsRow = makePassiveRow(unit, rarityStyle, GLASS_BG);
          wrapper.appendChild(buttonsRow);

          var infoTable = makeInfoTable(unit, rarityStyle);
          wrapper.appendChild(infoTable);

          wrapper.appendChild(makeShinyRow(unit));

      var scrollWrap = document.createElement("div");
      scrollWrap.className = "ue-scroll-wrap";
      scrollWrap.style.display = "block";
      scrollWrap.style.width = "100%";

      if (!unit.levels.length) {
        var noStats = document.createElement("div");
        noStats.className = "ue-passive-text le-nostats";
        noStats.textContent = "No stats for this unit yet.";
        wrapper.appendChild(noStats);
      } else {

      var statsTable = makeStatsTable(unit);
      statsTable.classList.add("ue-stats-table");
      var statsContainer = document.createElement("div");
      statsContainer.style.marginBottom = "12px";
      statsContainer.appendChild(statsTable);
      scrollWrap.appendChild(statsContainer);

      var dpsBox = makeDpsTable(unit);
      if (dpsBox) {
        var dpsContainer = document.createElement("div");
        dpsContainer.style.marginBottom = "12px";
        dpsContainer.appendChild(dpsBox);
        scrollWrap.appendChild(dpsContainer);
      }

      scrollWrap.appendChild(makeBuffTabsCard(unit));
      wrapper.appendChild(scrollWrap);

          requestAnimationFrame(function() {
            requestAnimationFrame(function() { ueFitContainer(statsContainer); });
          });
          if (typeof ResizeObserver !== "undefined") {
            var _fitRO = new ResizeObserver(function() {
              _fitRO.disconnect();
              ueFitContainer(statsContainer);
            });
            _fitRO.observe(statsContainer);
          }
      }

          setTimeout(() => {
              if (allowDisplayAnimation) {
                  wrapper.style.opacity = "1";
                  wrapper.style.transform = "translateY(0)";
              }
          }, 10);

          var _savedScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
          var _savedTableScrolls = [];
          result.querySelectorAll('.unit-table-container').forEach(function(c) {
            _savedTableScrolls.push(c.scrollLeft);
          });
          var _existingTabHeader = result.querySelector('.buff-tabs-header');
          var _savedTabScroll = _existingTabHeader ? _existingTabHeader.scrollLeft : 0;

          var _prevMinH = result.style.minHeight;
          result.style.minHeight = result.offsetHeight + 'px';

          result.innerHTML = "";
          result.appendChild(wrapper);

          requestAnimationFrame(function() {
            window.scrollTo(0, _savedScrollY);
            result.style.minHeight = _prevMinH;
            result.querySelectorAll('.unit-table-container').forEach(function(c, i) {
              if (_savedTableScrolls[i] > 0) c.scrollLeft = _savedTableScrolls[i];
            });
            var _newTabHeader = result.querySelector('.buff-tabs-header');
            if (_newTabHeader && _savedTabScroll > 0) _newTabHeader.scrollLeft = _savedTabScroll;
          });

        if (typeof _ueDpsRefresh === "function") {
          try { _ueDpsRefresh(); } catch (e) {}
        }
      }

        function playUnitSearchSound() {
          var audio = document.getElementById("unitConfirmSound");
          if (!audio) return;
          audio.currentTime = 0;
          audio.volume = audioSettings.confirm;
          audio.play().catch(function () {});
        }

      function ueFitContainer(container, origin, fill) {
        if (!container) return;
        if (window.innerWidth <= 768) return;

        var table = container.querySelector("table");
        if (!table) return;

        table.style.transform = "";
        table.style.removeProperty("width");
        container.style.height = "";

        var available = container.getBoundingClientRect().width;
        var needed = table.getBoundingClientRect().width;

        if (needed <= available) return;

        var scale = (available - (fill ? 20 : 8)) / needed;
        if (scale < 0.60) scale = 0.60;

        if (fill) table.style.setProperty("width", (container.clientWidth / scale) + "px", "important");

        table.style.transformOrigin = origin || "top center";
        table.style.transform = "scale(" + scale.toFixed(3) + ")";
        container.style.height = (table.offsetHeight * scale) + "px";
      }

      (function () {

        var input = document.getElementById("unitSearch");
        var autocomplete = document.getElementById("autocomplete");

        if (!input || !autocomplete || typeof characters === "undefined") {
          console.warn("Legacy Engine: search elements not found.");
          return;
        }

        [
          "categoryFilter",
          "rarityFilter",
          "categoryModeSelect",
          "categoryValueSelect"
        ].forEach(function (id) {
          var el = document.getElementById(id);
          if (el && el.parentNode) el.parentNode.removeChild(el);
        });

        var FILT = INIT.f || {};
        var currentCategoryMode   = FILT.m || "all";
        var currentRarityFilter   = FILT.r || "all";
        var currentTypeFilter     = FILT.t || "all";
        var currentPlacementsSort = FILT.p || "all";
        var currentStatSort       = FILT.s || "all";

        function maxLevelStat(u, key) {
          var lvls = u.levels || [];
          for (var i = lvls.length - 1; i >= 0; i--) {
            var v = Number(lvls[i][key]);
            if (isFinite(v)) return v;
          }
          return null;
        }
        var UE_TYPE_OPTIONS = [];
        characters.forEach(function (u) {
          (u.typeTags || []).forEach(function (t) { if (UE_TYPE_OPTIONS.indexOf(t) === -1) UE_TYPE_OPTIONS.push(t); });
        });
        UE_TYPE_OPTIONS.sort();

        var RARITIES = ["apex", "exclusive", "nightmare", "secret", "mythic", "epic", "rare", "uncommon"];

        function norm(v) { return String(v || "").trim().toLowerCase(); }

        function getRarityRank(r) {
          r = norm(r);
          var idx = RARITIES.indexOf(r);
          return idx === -1 ? 999 : idx;
        }

        function applyRarityTextStyle(el, rarityKey) {
          if (!el) return;

          var key = norm(rarityKey || "default");

          if (typeof rarityStyles === "undefined" || !rarityStyles) return;

          var style = rarityStyles[key] || rarityStyles["default"];
          if (!style) return;

          el.style.color = "";
          el.style.backgroundImage = "";
          el.style.webkitBackgroundClip = "";
          el.style.backgroundClip = "";
          el.style.webkitTextFillColor = "";
          el.style.backgroundSize = "";
          el.style.backgroundOrigin = "";
          el.style.backgroundRepeat = "";

          if (style.textColor) {
            el.style.color = style.textColor;
            return;
          }

          if (style.textGradient) {
            ueSetRarityTextGradient(el, style.textGradient);
            el.style.backgroundSize = "100% 1lh";
            el.style.backgroundOrigin = "content-box";
            el.style.backgroundRepeat = "repeat-y";
            el.style.webkitBackgroundClip = "text";
            el.style.backgroundClip = "text";
            el.style.webkitTextFillColor = "transparent";
            el.style.color = "#fff";
          }
        }

        var _modeSel = makeUESelect(
          [
            { value: "all",        label: "All Categories",      placeholder: true },
            { value: "rarity",     label: "Filter by Rarity" },
            { value: "type",       label: "Filter by Tag" },
            { value: "placements", label: "Filter by Placements" },
            { value: "stats",      label: "Filter by Stats" }
          ],
          "all",
          function(v) {
            currentCategoryMode = v || "all";
            if (currentCategoryMode === "all") {
              currentRarityFilter = currentTypeFilter = currentPlacementsSort = currentStatSort = "all";
            } else {
              if (currentCategoryMode === "rarity")     currentRarityFilter    = "all";
              if (currentCategoryMode === "type")       currentTypeFilter      = "all";
              if (currentCategoryMode === "placements") currentPlacementsSort  = "all";
              if (currentCategoryMode === "stats")      currentStatSort        = "all";
            }
            rebuildValueSelect();
            updateDropdown(input.value);
          },
          { searchable: false, noMarginTop: true }
        );

        var _valueSel = makeUESelect(
          [{ value: "all", label: "All", placeholder: true }],
          "all",
          function(v) {
            if (currentCategoryMode === "rarity")     currentRarityFilter   = v;
            if (currentCategoryMode === "type")       currentTypeFilter     = v;
            if (currentCategoryMode === "placements") currentPlacementsSort = v;
            if (currentCategoryMode === "stats")      currentStatSort       = v;
            updateDropdown(input.value);
          },
          { searchable: false, noMarginTop: true }
        );
        _valueSel._show(false);
        _modeSel.style.marginBottom  = "0";
        _valueSel.style.marginBottom = "6px";

        var _dpsBtnActive = false;
        var _dpsShowList  = FILT.l != null ? !!FILT.l : true;
        _ueDpsRefresh = function () { if (_dpsBtnActive) _buildDpsChart(); };
        var _dpsTip       = null;
        var _dpsMobTarget = null;

        var _filterRow = document.createElement("div");
        _filterRow.style.cssText = "display:flex;gap:6px;align-items:flex-start;margin-bottom:6px;";
        _modeSel.style.flex    = "1 1 0";
        _modeSel.style.minWidth = "0";

        var _dpsBtn = document.createElement("button");
        _dpsBtn.type = "button";
        _dpsBtn.textContent = "DPS";
        _dpsBtn.style.cssText = [
          "flex:0 0 auto",
          "padding:6px 8px",
          "margin-top:0",
          "border-radius:8px",
          "border:1px solid rgba(255,164,91,0.4)",
          "background:rgba(8,6,18,0.9)",
          "color:#fff",
          "font-size:10px",
          "font-family:'Press Start 2P',cursive",
          "cursor:pointer",
          "white-space:nowrap",
          "line-height:1.4",
          "box-sizing:border-box",
          "display:flex",
          "align-items:center",
          "justify-content:center",
          "transition:border-color 0.15s,background 0.15s,color 0.15s",
          "letter-spacing:0.4px"
        ].join(";");
        _dpsBtn.addEventListener("mouseenter", function() {
          if (!_dpsBtnActive) { _dpsBtn.style.borderColor="#ffa45b"; _dpsBtn.style.background="rgba(255,164,91,0.07)"; }
        });
        _dpsBtn.addEventListener("mouseleave", function() {
          if (!_dpsBtnActive) { _dpsBtn.style.borderColor="rgba(255,164,91,0.4)"; _dpsBtn.style.background="rgba(8,6,18,0.92)"; }
        });

        _filterRow.appendChild(_modeSel);
        _filterRow.appendChild(_dpsBtn);

        var _dpsPanel = document.createElement("div");
        _dpsPanel.style.cssText = [
          "display:none",
          "background:rgba(10,8,22,0.92)",
          "border:1px solid rgba(255,164,91,0.4)",
          "border-radius:10px",
          "padding:12px 10px 10px",
          "margin-top:10px",
          "margin-bottom:12px",
          "overflow:visible",
          "position:relative"
        ].join(";");

        var _DOT_COLOR_FB = {
          apex:"#c020a0", exclusive:"#51e3ff",
          nightmare:"#8A4AC8", secret:"#FF7700", mythic:"#FFD114",
          epic:"#FD34FE", rare:"#57A4FE", uncommon:"#5CFF4E"
        };

        function _hideTip() {
          if (_dpsTip) _dpsTip.style.display = "none";
          _dpsMobTarget = null;
        }

        function _showTip(item, vx, vy) {
          if (!_dpsTip) {
            _dpsTip = document.createElement("div");
            _dpsTip.style.cssText = [
              "position:fixed",
              "z-index:99999",
              "pointer-events:none",
              "display:none",
              "background:rgba(10,7,22,0.97)",
              "border:2px solid rgba(255,164,91,0.65)",
              "border-radius:10px",
              "padding:10px",
              "width:152px",
              "box-sizing:border-box",
              "box-shadow:0 6px 24px rgba(0,0,0,0.8)",
              "font-family:'Press Start 2P',cursive"
            ].join(";");
            document.body.appendChild(_dpsTip);
          }
          _dpsTip.innerHTML = "";

          var rs = (typeof rarityStyles !== "undefined")
            ? (rarityStyles[String(item.unit.rarity||"").toLowerCase()] || rarityStyles["default"])
            : null;

          var ti = document.createElement("img");
          ti.src = item.unit.imgNormal || PLACEHOLDER;
          ti.style.cssText = "width:78px;height:78px;object-fit:contain;display:block;margin:0 auto 7px;border-radius:5px;";
          _dpsTip.appendChild(ti);

          var tn = document.createElement("div");
          tn.textContent = item.unit.name;
          tn.style.cssText = "font-size:7px;text-align:center;margin-bottom:5px;line-height:1.5;word-break:break-word;";
          var _tnShiny = (typeof isShinyMode !== "undefined") && isShinyMode;
          var _tnGrad = _tnShiny
            ? ((typeof getShinyGradient === "function") ? getShinyGradient(item.unit.name) : null)
            : (rs && rs.textGradient);
          if (_tnGrad) {
            ueSetRarityTextGradient(tn, _tnGrad);
            tn.style.backgroundSize = _tnShiny ? "200% 200%" : "100% 1lh";
            if (!_tnShiny) { tn.style.backgroundOrigin = "content-box"; tn.style.backgroundRepeat = "repeat-y"; }
            tn.style.webkitBackgroundClip = "text";
            tn.style.backgroundClip = "text";
            tn.style.webkitTextFillColor = "transparent";
            tn.style.color = "transparent";
            if (_tnShiny) tn.style.animation = "shinyBorderLoop 6s linear infinite";
          } else {
            tn.style.color = (rs && rs.textColor) || "#fff";
          }
          _dpsTip.appendChild(tn);

          var tr2 = document.createElement("div");
          tr2.textContent = (rs && rs.label) ? rs.label.toUpperCase() : String(item.unit.rarity||"").toUpperCase();
          tr2.style.cssText = "font-size:7px;text-align:center;margin-bottom:5px;color:#ffa45b;opacity:0.8;";
          _dpsTip.appendChild(tr2);

          var td2 = document.createElement("div");
          td2.textContent = "DPS: " + item.dps.toFixed(1);
          td2.style.cssText = "font-size:8px;text-align:center;color:#ff8c00;";
          _dpsTip.appendChild(td2);

          _dpsTip.style.display = "block";
          var tipH = _dpsTip.offsetHeight || 165;
          var left = Math.round(vx - 76);
          var top  = Math.round(vy - tipH - 14);
          left = Math.max(4, Math.min(left, window.innerWidth - 156));
          if (top < 4) top = Math.round(vy + 14);
          _dpsTip.style.left = left + "px";
          _dpsTip.style.top  = top  + "px";
        }

        function _selectDpsUnit(item) {
          input.value = item.unit.name;
          autocomplete.style.display = "none";
          allowDisplayAnimation = true;
          shinyToggleTriggered = false;
          playUnitSearchSound();
          displayUnit(item.unit);
        }

        function _buildDpsChart() {
          _dpsPanel.innerHTML = "";
          _hideTip();

          var items = [];
          characters.forEach(function(u) {
            var d = computeUnitDps(u);
            if (d.maxed > 0) items.push({ unit: u, dps: d.maxed });
          });
          items.sort(function(a, b) { return b.dps - a.dps; });
          if (!items.length) { _dpsPanel.textContent = "No DPS data available."; return; }

          var N           = items.length;
          var DOT_SPACING = 14;
          var R           = 6;
          var PAD_L       = 8;
          var PAD_R       = 16;
          var PAD_T       = 10;
          var PAD_B       = 28;
          var PLOT_H      = 240;
          var SVG_H       = PLOT_H + PAD_T + PAD_B;
          var CHART_W     = PAD_L + (N - 1) * DOT_SPACING + PAD_R;

          var maxD   = items[0].dps, minD = items[N - 1].dps;
          var ySpan  = maxD - minD || 1;
          var yMin   = Math.max(0, minD - ySpan * 0.04);
          var yMax   = maxD + ySpan * 0.04;
          var GRID_N = 5;

          function toX(i) { return PAD_L + i * DOT_SPACING; }
          function toY(d) { return PAD_T + PLOT_H - ((d - yMin) / (yMax - yMin)) * PLOT_H; }
          function fmtDps(v) { return v >= 1000 ? (v / 1000).toFixed(2) + "K" : Math.round(v).toString(); }

          var NS = "http://www.w3.org/2000/svg";

          var ttlRow = document.createElement("div");
          ttlRow.style.cssText = "display:flex;align-items:center;gap:8px;margin-bottom:7px;";
          var ttlDot = document.createElement("div");
          ttlDot.style.cssText = "width:8px;height:8px;border-radius:50%;flex-shrink:0;background:#ffa45b;box-shadow:0 0 6px rgba(255,164,91,0.9),0 0 14px rgba(255,164,91,0.5),0 0 2px rgba(255,164,91,1);";
          var ttlTxt = document.createElement("span");
          ttlTxt.textContent = "DPS CHART " + N + " UNITS - MAXED";

          var _ttlFs = window.innerWidth > 768 ? "11px" : "7px";
          ttlTxt.style.cssText = "font-size:" + _ttlFs + ";color:#681f62;font-family:'Press Start 2P',cursive;letter-spacing:0.3px;text-shadow:0 0 10px rgba(139,31,132,0.95),0 0 3px rgba(0,0,0,0.8);";
          ttlRow.appendChild(ttlDot); ttlRow.appendChild(ttlTxt);
          _dpsPanel.appendChild(ttlRow);

          var scaleHdr = document.createElement("div");
          scaleHdr.style.cssText = "display:flex;justify-content:space-between;align-items:center;padding:4px 0 5px;margin-bottom:4px;border-bottom:1px solid rgba(255,164,91,0.18);";

          for (var sg = GRID_N; sg >= 0; sg--) {
            var sLbl = document.createElement("span");
            sLbl.textContent = fmtDps(yMin + (sg / GRID_N) * (yMax - yMin));
            sLbl.style.cssText = "font-size:8px;font-family:'Press Start 2P',cursive;color:rgba(255,255,255,0.5);";
            scaleHdr.appendChild(sLbl);
          }
          _dpsPanel.appendChild(scaleHdr);

          var scrollShell = document.createElement("div");
          scrollShell.style.cssText = [
            "overflow:hidden",
            "width:100%",
            "height:" + SVG_H + "px",
            "position:relative",
            "cursor:default",
            "cursor:grab",
            "user-select:none",
            "-webkit-user-select:none",
            "touch-action:none"
          ].join(";");

          var chartWrap = document.createElement("div");
          chartWrap.style.cssText = [
            "width:" + CHART_W + "px",
            "height:" + SVG_H + "px",
            "will-change:transform",
            "position:relative"
          ].join(";");

          var svg = document.createElementNS(NS, "svg");
          svg.setAttribute("width",  CHART_W);
          svg.setAttribute("height", SVG_H);
          svg.style.cssText = [
            "display:block",
            "width:" + CHART_W + "px",
            "max-width:none",
            "height:" + SVG_H + "px",
            "flex-shrink:0"
          ].join(";");

          var defs = document.createElementNS(NS, "defs");
          var fg = document.createElementNS(NS, "linearGradient");
          fg.setAttribute("id","_ueDpsFillV"); fg.setAttribute("x1","0%"); fg.setAttribute("x2","0%");
          fg.setAttribute("y1","0%"); fg.setAttribute("y2","100%");
          [["0%","rgba(255,164,91,0.28)"],["100%","rgba(255,164,91,0.02)"]].forEach(function(s){
            var st = document.createElementNS(NS,"stop");
            st.setAttribute("offset",s[0]); st.setAttribute("stop-color",s[1]); fg.appendChild(st);
          });
          defs.appendChild(fg); svg.appendChild(defs);

          for (var g = 0; g <= GRID_N; g++) {
            var gy = toY(yMin + (g / GRID_N) * (yMax - yMin));
            var gl = document.createElementNS(NS,"line");
            gl.setAttribute("x1","0"); gl.setAttribute("x2", CHART_W);
            gl.setAttribute("y1", gy); gl.setAttribute("y2", gy);
            gl.setAttribute("stroke","rgba(255,255,255,0.07)"); gl.setAttribute("stroke-width","1");
            svg.appendChild(gl);
          }

          var fillPts = items.map(function(it,i){ return toX(i)+","+toY(it.dps); });
          fillPts.push(toX(N-1)+","+(PAD_T+PLOT_H));
          fillPts.push(toX(0)+","+(PAD_T+PLOT_H));
          var fillPoly = document.createElementNS(NS,"polygon");
          fillPoly.setAttribute("points", fillPts.join(" "));
          fillPoly.setAttribute("fill","url(#_ueDpsFillV)");
          svg.appendChild(fillPoly);

          var lineEl = document.createElementNS(NS,"polyline");
          lineEl.setAttribute("points", items.map(function(it,i){ return toX(i)+","+toY(it.dps); }).join(" "));
          lineEl.setAttribute("fill","none"); lineEl.setAttribute("stroke","#ffa45b");
          lineEl.setAttribute("stroke-width","2"); lineEl.setAttribute("stroke-linejoin","round");
          svg.appendChild(lineEl);

          var dotEls = [];
          items.forEach(function(it,i){
            var cx = toX(i), cy = toY(it.dps);
            var dot = document.createElementNS(NS,"circle");
            dot.setAttribute("cx",cx); dot.setAttribute("cy",cy); dot.setAttribute("r",R);
            dot.setAttribute("fill", _DOT_COLOR_FB[String(it.unit.rarity||"").toLowerCase()] || "#aaa");
            dot.setAttribute("stroke","rgba(0,0,0,0.55)"); dot.setAttribute("stroke-width","1");
            dot.style.pointerEvents = "none";
            svg.appendChild(dot);
            dotEls.push({dot:dot, item:it, cx:cx, cy:cy});
          });

          var crossV = document.createElementNS(NS,"line");
          crossV.setAttribute("y1",PAD_T); crossV.setAttribute("y2",PAD_T+PLOT_H);
          crossV.setAttribute("stroke","rgba(255,255,255,0.3)");
          crossV.setAttribute("stroke-width","1"); crossV.setAttribute("stroke-dasharray","4,3");
          crossV.style.display = "none"; svg.appendChild(crossV);

          var hlDot = document.createElementNS(NS,"circle");
          hlDot.setAttribute("r",R+3.5); hlDot.setAttribute("fill","none");
          hlDot.setAttribute("stroke","#fff"); hlDot.setAttribute("stroke-width","2");
          hlDot.style.display = "none"; svg.appendChild(hlDot);

          var xAx = document.createElementNS(NS,"line");
          xAx.setAttribute("x1","0"); xAx.setAttribute("x2",CHART_W);
          xAx.setAttribute("y1",PAD_T+PLOT_H); xAx.setAttribute("y2",PAD_T+PLOT_H);
          xAx.setAttribute("stroke","rgba(255,255,255,0.18)"); xAx.setAttribute("stroke-width","1");
          svg.appendChild(xAx);

          var overlay = document.createElementNS(NS,"rect");
          overlay.setAttribute("x","0"); overlay.setAttribute("y",PAD_T);
          overlay.setAttribute("width",CHART_W); overlay.setAttribute("height",PLOT_H);
          overlay.setAttribute("fill","transparent");
          svg.appendChild(overlay);

          chartWrap.appendChild(svg);
          scrollShell.appendChild(chartWrap);

          var _xLblCss = "position:absolute;bottom:6px;font-size:9px;font-family:'Press Start 2P',cursive;color:rgba(255,164,91,0.7);pointer-events:none;background:rgba(10,8,22,0.75);padding:2px 5px;border-radius:4px;";
          var highLbl = document.createElement("div");
          highLbl.textContent = "HIGHEST";
          highLbl.style.cssText = _xLblCss + "left:4px;";
          scrollShell.appendChild(highLbl);

          var lowLbl = document.createElement("div");
          lowLbl.textContent = "LOWEST";
          lowLbl.style.cssText = _xLblCss + "right:4px;";
          scrollShell.appendChild(lowLbl);

          var listDiv = document.createElement("div");
          listDiv.style.cssText = [
            "display:none",
            "overflow-y:auto",
            "max-height:" + SVG_H + "px",
            "border:1px solid rgba(255,164,91,0.3)",
            "border-radius:8px",
            "background:rgba(10,8,22,0.92)",
            "scrollbar-width:thin",
            "scrollbar-color:rgba(255,164,91,0.4) transparent"
          ].join(";");

          items.forEach(function(it) {
            var row = document.createElement("div");
            row.style.cssText = [
              "display:flex",
              "align-items:center",
              "gap:8px",
              "padding:9px 12px",
              "border-bottom:1px solid rgba(255,164,91,0.09)",
              "cursor:pointer",
              "transition:background 0.12s"
            ].join(";");

            var rname = document.createElement("span");
            rname.textContent = it.unit.name;
            rname.style.cssText = "flex:1;font-family:'Press Start 2P',cursive;font-size:9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;";

            var _rk = String(it.unit.rarity || "").toLowerCase();
            var _rs = (typeof rarityStyles !== "undefined" && (rarityStyles[_rk] || rarityStyles["default"])) || null;
            var _shinyOn = (typeof isShinyMode !== "undefined") && isShinyMode;
            var _grad = _shinyOn
              ? ((typeof getShinyGradient === "function") ? getShinyGradient(it.unit.name) : null)
              : (_rs && _rs.textGradient);
            if (_grad) {
              ueSetRarityTextGradient(rname, _grad);
              rname.style.backgroundSize = _shinyOn ? "200% 200%" : "100% 1lh";
              if (!_shinyOn) { rname.style.backgroundOrigin = "content-box"; rname.style.backgroundRepeat = "repeat-y"; }
              rname.style.webkitBackgroundClip = "text";
              rname.style.backgroundClip = "text";
              rname.style.webkitTextFillColor = "transparent";
              rname.style.color = "transparent";
              if (_shinyOn) rname.style.animation = "shinyBorderLoop 6s linear infinite";
            } else {
              rname.style.color = (_rs && _rs.textColor) || _DOT_COLOR_FB[_rk] || "#fff";
            }

            var rdps = document.createElement("span");
            rdps.textContent = fmtDps(it.dps);
            rdps.style.cssText = "font-family:'Press Start 2P',cursive;font-size:9px;color:#ff8c00;white-space:nowrap;flex-shrink:0;";

            row.appendChild(rname); row.appendChild(rdps);
            row.addEventListener("mouseenter", function() { row.style.background = "rgba(104,31,98,0.3)"; });
            row.addEventListener("mouseleave", function() { row.style.background = ""; });
            row.addEventListener("click",      function() { _selectDpsUnit(it); });
            listDiv.appendChild(row);
          });
          _dpsPanel.appendChild(listDiv);
          _dpsPanel.appendChild(scrollShell);

          var toggleBtn = document.createElement("button");
          toggleBtn.type = "button";
          toggleBtn.textContent = "Name List";
          toggleBtn.style.cssText = [
            "display:block",
            "width:100%",
            "margin-top:8px",
            "padding:7px 0",
            "border-radius:8px",
            "border:1px solid rgba(255,164,91,0.4)",
            "background:rgba(8,6,18,0.9)",
            "color:#fff",
            "font-size:10px",
            "font-family:'Press Start 2P',cursive",
            "cursor:pointer",
            "letter-spacing:0.4px",
            "transition:border-color 0.15s,background 0.15s"
          ].join(";");
          toggleBtn.addEventListener("mouseenter", function() {
            toggleBtn.style.borderColor = "#ffa45b";
            toggleBtn.style.background  = "rgba(255,164,91,0.08)";
          });
          toggleBtn.addEventListener("mouseleave", function() {
            toggleBtn.style.borderColor = "rgba(255,164,91,0.4)";
            toggleBtn.style.background  = "rgba(8,6,18,0.9)";
          });
          function _applyListView() {
            if (_dpsShowList) {
              scrollShell.style.display = "none";
              listDiv.style.display     = "block";
              toggleBtn.textContent     = "Chart";
              toggleBtn.style.color     = "#ffa45b";
              toggleBtn.style.borderColor = "#ffa45b";
            } else {
              scrollShell.style.display = "";
              listDiv.style.display     = "none";
              toggleBtn.textContent     = "Name List";
              toggleBtn.style.color     = "#fff";
              toggleBtn.style.borderColor = "rgba(255,164,91,0.4)";
            }
          }
          toggleBtn.addEventListener("click", function() {
            _dpsShowList = !_dpsShowList;
            _applyListView();
          });
          _applyListView();
          _dpsPanel.appendChild(toggleBtn);

          var hint = document.createElement("div");
          hint.textContent = "SCROLL WHEEL/DRAG  ●  HOVER/CLICK = PREVIEW";
          hint.style.cssText = "font-size:9px;font-family:'Press Start 2P',cursive;text-align:center;color:rgba(255,255,255,0.38);margin-top:8px;letter-spacing:0.4px;";
          _dpsPanel.appendChild(hint);

          requestAnimationFrame(function() {
            var visW   = scrollShell.offsetWidth || 400;
            var _maxOff = Math.min(0, visW - CHART_W);
            var _offset = 0, _dragX = 0, _dragOff = 0;
            var _isDrag = false, _dragMoved = false, _activeItem = null;
            var _touchTapDone = false;

            function _slideTo(x) {
              _offset = Math.max(_maxOff, Math.min(0, x));
              chartWrap.style.transform = "translateX(" + _offset + "px)";
            }

            scrollShell.addEventListener("wheel", function(e) {
              e.preventDefault();
              _slideTo(_offset - (e.deltaX !== 0 ? e.deltaX : e.deltaY));
            }, {passive: false});

            function _findNearest(svgLocalX) {
              var idx = Math.round((svgLocalX - PAD_L) / DOT_SPACING);
              return dotEls[Math.max(0, Math.min(N - 1, idx))] || null;
            }
            function _activate(entry, cx, cy) {
              if (!entry) return;
              _activeItem = entry.item;
              crossV.setAttribute("x1",entry.cx); crossV.setAttribute("x2",entry.cx);
              crossV.style.display = "";
              hlDot.setAttribute("cx",entry.cx); hlDot.setAttribute("cy",entry.cy);
              hlDot.style.display = "";
              _showTip(entry.item, cx, cy);
            }
            function _deactivate() {
              _activeItem = null;
              crossV.style.display = "none"; hlDot.style.display = "none"; _hideTip();
            }

            scrollShell.addEventListener("pointerdown", function(e) {
              if (e.pointerType === "mouse") return;
              scrollShell.setPointerCapture(e.pointerId);
              _isDrag = true; _dragMoved = false;
              _dragX = e.clientX; _dragOff = _offset;
            });
            scrollShell.addEventListener("pointermove", function(e) {
              if (!_isDrag) return;
              var dx = e.clientX - _dragX;
              if (Math.abs(dx) > 5) _dragMoved = true;
              _slideTo(_dragOff + dx * 1.5);
            });
            scrollShell.addEventListener("pointerup", function(e) {
              if (!_isDrag) return;
              try { scrollShell.releasePointerCapture(e.pointerId); } catch(ex){}
              _isDrag = false;

              if (!_dragMoved) {
                _touchTapDone = true;
                var entry = _findNearest(e.clientX - svg.getBoundingClientRect().left);
                if (entry) {
                  if (_dpsMobTarget === entry.item) {
                    _hideTip(); _dpsMobTarget = null; _selectDpsUnit(entry.item);
                  } else {
                    _dpsMobTarget = entry.item; _activate(entry, e.clientX, e.clientY);
                  }
                }
              }
              _dragMoved = false;
            });
            scrollShell.addEventListener("pointercancel", function() {
              _isDrag = false; _dragMoved = false;
            });

            overlay.addEventListener("mousemove", function(e) {
              _activate(_findNearest(e.clientX - svg.getBoundingClientRect().left), e.clientX, e.clientY);
            });
            overlay.addEventListener("mouseleave", _deactivate);
            overlay.addEventListener("click", function() {

              if (_touchTapDone) { _touchTapDone = false; return; }

              if (_activeItem) _selectDpsUnit(_activeItem);
            });
          });
        }

        _dpsBtn.addEventListener("click", function() {
          _dpsBtnActive = !_dpsBtnActive;
          if (_dpsBtnActive) {
            _dpsBtn.style.background    = "rgba(255,164,91,0.15)";
            _dpsBtn.style.borderColor   = "#ffa45b";
            _dpsBtn.style.color         = "#ffa45b";
            _dpsPanel.style.display     = "block";
            _buildDpsChart();
          } else {
            _dpsBtn.style.background    = "rgba(8,6,18,0.92)";
            _dpsBtn.style.borderColor   = "rgba(255,164,91,0.4)";
            _dpsBtn.style.color         = "#fff";
            _dpsPanel.style.display     = "none";
            _hideTip();
          }
        });

        if (input.parentNode) {
          input.parentNode.insertBefore(_valueSel, input);
          input.parentNode.insertBefore(_filterRow, _valueSel);
        }

        var _resultEl = document.getElementById("result");
        if (_resultEl && _resultEl.parentNode) {
          _resultEl.parentNode.insertBefore(_dpsPanel, _resultEl);
        }


        function rebuildValueSelect() {
          if (currentCategoryMode === "all") {
            _valueSel._show(false);
            return;
          }
          _valueSel._show(true);

          var opts = [];
          if (currentCategoryMode === "rarity") {
            opts.push({ value: "all", label: "All Rarities", placeholder: true });
            RARITIES.filter(function (r) { return characters.some(function (u) { return norm(u.rarity) === r; }); }).forEach(function(r) {
              opts.push({ value: r, label: r.charAt(0).toUpperCase() + r.slice(1) });
            });
            _valueSel._rebuild(opts);
            _valueSel._set(currentRarityFilter || "all");
          } else if (currentCategoryMode === "type") {
            opts.push({ value: "all", label: "All Tags", placeholder: true });
            UE_TYPE_OPTIONS.forEach(function(t) {
              opts.push({ value: norm(t), label: t });
            });
            _valueSel._rebuild(opts);
            _valueSel._set(norm(currentTypeFilter || "all"));
          } else if (currentCategoryMode === "placements") {
            opts.push({ value: "all",  label: "Select...", placeholder: true });
            opts.push({ value: "most", label: "Most" });
            opts.push({ value: "least", label: "Least" });
            _valueSel._rebuild(opts);
            _valueSel._set(currentPlacementsSort || "all");
          } else if (currentCategoryMode === "stats") {
            opts.push({ value: "all",    label: "Select...", placeholder: true });
            opts.push({ value: "damage", label: "Damage (High-Low)" });
            opts.push({ value: "range",  label: "Range (High-Low)" });
            opts.push({ value: "cd",     label: "Cooldown (High-Low)" });
            opts.push({ value: "cost",   label: "Cost (High-Low)" });
            _valueSel._rebuild(opts);
            _valueSel._set(currentStatSort || "all");
          }
        }

        function updateDropdown(filter) {
          autocomplete.innerHTML = "";
          var q = norm(filter || "");

          var matches = characters.filter(function (u) {
            var nameMatch = !q || norm(u.name).includes(q);

            var categoryMatch = true;

            if (currentCategoryMode === "rarity") {
        categoryMatch =
          currentRarityFilter === "all" ||
          norm(u.rarity) === norm(currentRarityFilter);

      } else if (currentCategoryMode === "type") {
        categoryMatch = currentTypeFilter === "all" || (u.typeTags || []).some(function (t) { return norm(t) === norm(currentTypeFilter); });

      }

            return nameMatch && categoryMatch;
          });

          matches.sort(function (a, b) {
            if (currentCategoryMode === "placements" && currentPlacementsSort !== "all") {
              var pA = a.placements || 1, pB = b.placements || 1;
              if (pA !== pB) return currentPlacementsSort === "most" ? pB - pA : pA - pB;
            }
            if (currentCategoryMode === "stats" && currentStatSort !== "all") {
              var sA = currentStatSort === "cost" ? totalCostStat(a) : maxLevelStat(a, currentStatSort);
              var sB = currentStatSort === "cost" ? totalCostStat(b) : maxLevelStat(b, currentStatSort);
              if (sA == null && sB != null) return 1;
              if (sB == null && sA != null) return -1;
              if (sA != null && sB != null && sA !== sB) return sB - sA;
            }
            var rDiff = getRarityRank(a.rarity) - getRarityRank(b.rarity);
            if (rDiff !== 0) return rDiff;
            return a.name.localeCompare(b.name);
          });

          if (!matches.length) {
            autocomplete.style.display = "none";
            return;
          }

          var _countEl = document.createElement("div");
          _countEl.className = "ue-ac-count";
          _countEl.textContent = matches.length + (matches.length === 1 ? " UNIT" : " UNITS");
          autocomplete.appendChild(_countEl);

          matches.forEach(function (u) {
            var div = document.createElement("div");
            div.className = "autocomplete-item";
            div.textContent = u.name;

            applyRarityTextStyle(div, u.rarity);

            div.addEventListener("click", function () {
              input.value = u.name;
              autocomplete.style.display = "none";

              allowDisplayAnimation = true;
              shinyToggleTriggered = false;

              if (typeof playUnitSearchSound === "function") playUnitSearchSound();

              displayUnit(u);
            });

            autocomplete.appendChild(div);
          });

          autocomplete.style.display = "block";
        }

        input.addEventListener("input", function () {
          updateDropdown(input.value);
        });

        input.addEventListener("focus", function () {
        input.value = "";
        updateDropdown("");
      });

        document.addEventListener("click", function (e) {
          if (e.target !== input && !autocomplete.contains(e.target) &&
              !_modeSel.contains(e.target) && !_valueSel.contains(e.target)) {
            autocomplete.scrollTop = 0;
            autocomplete.style.display = "none";
            if (document.activeElement === input) input.blur();
          }
        });

        input.addEventListener("keydown", function (e) {
          if (e.key !== "Enter") return;

          var q = norm(input.value);
          var found = characters.find(function (u) { return norm(u.name) === q; });
          if (!found) return;

          autocomplete.style.display = "none";

          allowDisplayAnimation = true;
          shinyToggleTriggered = false;

          if (typeof playUnitSearchSound === "function") playUnitSearchSound();

          displayUnit(found);
        });

        _modeSel._set(currentCategoryMode);
        rebuildValueSelect();

        function panelScroll() {
          var out = [];
          Array.prototype.forEach.call(_dpsPanel.querySelectorAll("*"), function (el, i) {
            if (el.scrollTop || el.scrollLeft) out.push([i, el.scrollTop, el.scrollLeft]);
          });
          return out;
        }
        function setPanelScroll(list) {
          var all = _dpsPanel.querySelectorAll("*");
          (list || []).forEach(function (q) {
            var el = all[q[0]];
            if (el) { el.scrollTop = q[1]; el.scrollLeft = q[2]; }
          });
        }
        SHARE.filters = function () {
          return { m: currentCategoryMode, r: currentRarityFilter, t: currentTypeFilter, p: currentPlacementsSort, s: currentStatSort, d: _dpsBtnActive, l: _dpsShowList, sc: _dpsBtnActive ? panelScroll() : [] };
        };
        var redrawDps = _ueDpsRefresh;
        _ueDpsRefresh = function () {
          var sc = panelScroll();
          redrawDps();
          setPanelScroll(sc);
          requestAnimationFrame(function () { setPanelScroll(sc); });
        };
        if (FILT.d) {
          _dpsBtn.click();
          setPanelScroll(FILT.sc);
          requestAnimationFrame(function () { setPanelScroll(FILT.sc); });
          setTimeout(function () { setPanelScroll(FILT.sc); }, 120);
        }

      (function () {
        try {
          var mm = location.pathname.match(/\/legacy-engine\/([^\/?#]+)/);
          if (!mm) return;
          var q = String(decodeURIComponent(mm[1])).toLowerCase().replace(/[^a-z0-9]/g, "");
          var found = characters.find(function (u) {
            return String(u.name).toLowerCase().replace(/[^a-z0-9]/g, "") === q;
          });
          if (!found) return;
          var _ueInput = document.getElementById("unitSearch");
          if (!_ueInput) return;
          _ueInput.value = found.name;
          _ueInput.dispatchEvent(new Event("input", { bubbles: true }));
          _ueInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true }));
        } catch (_e) {}
      })();

      (function () {
        function clampHoriz(el) {
          el.addEventListener("scroll", function () {
            if (el.scrollLeft < 0) el.scrollLeft = 0;
            var max = el.scrollWidth - el.clientWidth;
            if (el.scrollLeft > max) el.scrollLeft = max;
          }, { passive: true });
        }

        document.querySelectorAll("#unitEngine .unit-table-container").forEach(function (el) {
          clampHoriz(el);
        });
      })();

      })();
          })
          .catch(function(e) {
            result.innerHTML = "";
            var _errMsg = document.createElement("div");
            _errMsg.style.textAlign = "center";
            _errMsg.style.padding = "20px";
            _errMsg.style.color = "#ff4444";
            _errMsg.style.fontSize = "14px";
            _errMsg.textContent = "Failed to load unit data. Please refresh.";
            result.appendChild(_errMsg);
            console.error("Legacy Engine: failed to load characters:", e);
          });
      })();
})();
