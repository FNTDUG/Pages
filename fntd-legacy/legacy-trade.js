function toggleSideMenu(side, ev){ if(ev){ev.stopPropagation();} var menu=document.getElementById(side+'TitleMenu'); if(!menu)return; var isOpen=menu.classList.contains('open'); document.querySelectorAll('.side-title-menu.open').forEach(function(m){m.classList.remove('open');}); if(!isOpen)menu.classList.add('open'); }
function setSideTitle(side, title){ var t=document.getElementById(side+'TitleText'); if(t)t.textContent=title; var m=document.getElementById(side+'TitleMenu'); if(m)m.classList.remove('open'); }
document.addEventListener('click', function(){ document.querySelectorAll('.side-title-menu.open').forEach(function(m){m.classList.remove('open');}); });

function _dlBlob(blob, filename){
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
}
function showShot(blob, filename){
  if (!blob) return;
  var canShareFiles = false;
  try { canShareFiles = !!(navigator.canShare && navigator.canShare({ files: [new File([blob], filename, { type: 'image/png' })] })); } catch (e) {}
  var touch = (navigator.maxTouchPoints || 0) > 0 || ('ontouchstart' in window);
  if (!(canShareFiles && touch)) { _dlBlob(blob, filename); return; }  
  var overlay = document.createElement('div'); overlay.className = 'tc-shot-overlay';
  var img = document.createElement('img'); img.src = URL.createObjectURL(blob); overlay.appendChild(img);
  function close(){ try { URL.revokeObjectURL(img.src); } catch(e){} if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }
  var actions = document.createElement('div'); actions.className = 'tc-shot-actions';
  var save = document.createElement('button'); save.type = 'button'; save.className = 'tc-shot-btn tc-shot-save';
  save.textContent = canShareFiles ? 'Save Image' : 'Download';
  save.addEventListener('click', function(){
    if (canShareFiles){
      var file = new File([blob], filename, { type: 'image/png' });
      navigator.share({ files: [file] }).then(close).catch(function(err){
        if (err && err.name === 'AbortError') return;  
        _dlBlob(blob, filename); close();               
      });
    } else { _dlBlob(blob, filename); close(); }
  });
  var closeB = document.createElement('button'); closeB.type = 'button'; closeB.className = 'tc-shot-btn tc-shot-close'; closeB.textContent = 'Close';
  closeB.addEventListener('click', close);
  overlay.addEventListener('click', function(e){ if (e.target === overlay) close(); });
  actions.appendChild(save); actions.appendChild(closeB); overlay.appendChild(actions);
  document.body.appendChild(overlay);
}

function captureTradeScreenshot(){
  var btn = document.getElementById('screenshotBtn');
  if (typeof html2canvas === 'undefined') return;  
  var frame  = document.querySelector('.trade-frame');
  var status = document.getElementById('tradeStatus');
  if (!frame || !status) return;
  if (btn) btn.disabled = true;
  document.querySelectorAll('.side-title-menu.open').forEach(function(m){ m.classList.remove('open'); });
  html2canvas(frame, {
    backgroundColor: '#0a0c1e', useCORS: true, scale: 2, logging: false,
    windowWidth: 1000, windowHeight: Math.max(2000, window.innerHeight || 900),
    onclone: function(doc){
      var ca = doc.querySelector('.counter-area'); if (ca) ca.style.display = 'none';
      if (doc.documentElement) doc.documentElement.style.width = '1000px';
      if (doc.body) { doc.body.style.width = '1000px'; doc.body.style.margin = '0'; }
      var app = doc.getElementById('tradeApp');
      if (app) { app.style.width = '900px'; app.style.maxWidth = '900px'; app.style.margin = '0 auto'; }
      var liveWm = document.getElementById('inspectWatermark');
      if (liveWm && liveWm.textContent && getComputedStyle(liveWm).display !== 'none') {
        var cf = doc.querySelector('.trade-frame');
        if (cf) {
          if (getComputedStyle(cf).position === 'static') cf.style.position = 'relative';
          var wm = doc.createElement('div');
          wm.textContent = liveWm.textContent;
          wm.style.cssText = (liveWm.style.cssText || '') + ';position:absolute;inset:0;z-index:2147483647;pointer-events:none;display:block';
          cf.appendChild(wm);
        }
      }
    }
  }).then(function(canvas){
    canvas.toBlob(function(blob){
      showShot(blob, 'fntdl-trade.png');
      if (btn) btn.disabled = false;
    }, 'image/png');
  }).catch(function(e){
    console.error('Screenshot failed:', e);
    if (btn) btn.disabled = false;
  });
}

var RARITY = {
  uncommon: { border: "linear-gradient(180deg,#3FFF8E,#5CFF4E)", text: "#5CFF4E", fill: "#103316" },
  rare: { border: "linear-gradient(180deg,#2244B0,#57A4FE)", text: "#57A4FE", fill: "#0C172B" },
  epic: { border: "linear-gradient(180deg,#8A01A1,#FD34FE)", text: "#FD5BFE", fill: "#27052A" },
  mythic: { border: "linear-gradient(180deg,#FFF006,#FFD114)", text: "#FFD114", fill: "#332D03" },
  exclusive: { border: "linear-gradient(180deg,#8CFFCB 0%,#14735B 25.1%,#33E7FF 50%,#154A76 74.6%,#4FA4FF 100%)", text: "#33E7FF", fill: "#0A2E33" },
  secret: { border: "linear-gradient(180deg,#FF8700,#FF0F0C)", text: "#FF8700", fill: "#330F01" },
  nightmare: { border: "linear-gradient(180deg,#492590,#2A1E42)", text: "#A783FF", fill: "#0C0715" }
};
var RARITY_ORDER = ["exclusive", "nightmare", "secret", "mythic", "epic", "rare", "uncommon"];
var SHINY = "linear-gradient(90deg, red, orange, yellow, lime, cyan, blue, magenta, red)";
var STATES = [["unstable", "rgba(150,95,20,0.92)"], ["stable", "rgba(70,110,140,0.92)"], ["rising", "rgba(45,120,45,0.92)"], ["dropping", "rgba(130,45,45,0.92)"], ["hyped", "rgba(120,55,85,0.92)"], ["overpaid", "rgba(150,60,143,0.92)"], ["underpaid", "rgba(0,110,104,0.92)"], ["manipulated", "rgba(150,95,0,0.92)"], ["fluctuating", "rgba(100,100,100,0.92)"]];
var TRADE_ENCHANTS = { "Boss Killer": "BK", "Withered": "W", "Puppet's Nightmare": "PN", "Shadow": "S" };
var COMMENTS = [["Upgrade", "#52b788"], ["Downgrade", "#ff6b76"], ["LF Adds", "#4895ef"], ["LF OPS", "#b98aff"], ["MLF", "#52b788"], ["NLF", "#ff6b76"]];

var items = [], values = {}, enchantColors = {};
var sides = { my: [], their: [] };
var side = "my", cat = "Units", rarityPick = "", picked = null, shiny = false, enchant = "", enchantClose = null;

function $(id) { return document.getElementById(id); }
function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function parseValue(v) {
  var parts = String(v == null ? "" : v).toLowerCase().replace(/,/g, "").split("-").map(function (p) {
    var m = p.trim().match(/^(\d*\.?\d+)\s*([kmb]?)/);
    return m ? parseFloat(m[1]) * ({ k: 1e3, m: 1e6, b: 1e9 }[m[2]] || 1) : null;
  }).filter(function (n) { return n != null; });
  return parts.length ? Math.round(parts.reduce(function (a, b) { return a + b; }, 0) / parts.length) : 0;
}
function formatValue(n) {
  var a = Math.abs(n);
  if (a >= 1e6) return +(n / 1e6).toFixed(2) + "m";
  if (a >= 1e3) return +(n / 1e3).toFixed(2) + "k";
  return String(Math.round(n));
}
function valueOf(it, isShiny) {
  var v = values[norm(it.name)];
  return v ? v[isShiny ? "shiny" : "normal"] : null;
}
function worth(e) {
  if (e.category === "Comments" || e.ask) return 0;
  var v = valueOf(e, e.shiny);
  if (!v) return 0;
  return parseValue(v.value) + parseValue((v.enchants || {})[e.enchant]);
}
function press(node, fn) {
  node.setAttribute("role", "button");
  node.tabIndex = 0;
  node.addEventListener("click", fn);
  node.addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); fn(ev); }
  });
}
function setBorder(node, it, isShiny) {
  node.style.background = isShiny ? SHINY : (RARITY[it.rarity] || { border: "#8a8494" }).border;
  node.style.backgroundSize = isShiny ? "200% 200%" : "";
  node.style.animation = isShiny ? "shinyBorderLoop 6s linear infinite" : "";
}
function frameFor(it, isShiny) {
  var f = el("div");
  f.style.cssText = "position:absolute;inset:0;padding:2px;border-radius:12px;box-sizing:border-box";
  setBorder(f, it, isShiny);
  var inner = el("div");
  inner.style.cssText = "width:100%;height:100%;border-radius:10px;overflow:hidden;position:relative;background:" + (RARITY[it.rarity] || { fill: "#222" }).fill;
  inner.appendChild(el("div", "rarity-vignette"));
  var img = el("img");
  img.src = it.img;
  img.alt = it.name;
  img.draggable = false;
  img.style.cssText = "width:100%;height:100%;object-fit:" + (it.category === "Units" ? "cover;object-position:center top" : "contain") + ";display:block";
  inner.appendChild(img);
  f.appendChild(inner);
  return f;
}
function commentFace(card, it) {
  card.style.background = "rgba(10,8,22,0.95)";
  card.style.border = "2px solid " + it.color;
  var t = el("div", "", it.name);
  t.style.cssText = "color:" + it.color + ";font-size:" + (window.innerWidth <= 600 ? 7 : 9) + "px;text-align:center;line-height:1.5;padding:2px;position:absolute;inset:0;display:flex;align-items:center;justify-content:center";
  card.appendChild(t);
}
function enchantBadge(name, cls) {
  var b = el("div", cls);
  b.style.background = enchantColors[name] || "#ffa45b";
  b.appendChild(el("div", "lt-badge", TRADE_ENCHANTS[name]));
  return b;
}

function lockScroll() {
  var open = $("unitPopup").style.display === "block" || $("unitDetail").style.display === "block" || $("amountPopup").classList.contains("visible");
  document.body.style.overflow = open ? "hidden" : "";
}
function show(id) {
  ["unitPopup", "unitDetail"].forEach(function (p) { $(p).style.display = p === id ? "block" : "none"; });
  if (enchantClose) enchantClose();
  lockScroll();
}

function render() {
  ["my", "their"].forEach(function (s) {
    var box = $(s + "Side");
    box.innerHTML = "";
    sides[s].forEach(function (e, i) {
      var card = el("div", "slot"), v = e.category === "Comments" ? null : valueOf(e, e.shiny);
      if (e.category === "Comments") commentFace(card, e);
      else {
        card.appendChild(frameFor(e, e.shiny));
        if (e.enchant) card.appendChild(enchantBadge(e.enchant, "enchantBadge"));
        card.appendChild(el("div", "stackCount", "x" + e.count));
        if (e.ask) card.classList.add("lt-novalue");
      }
      card.title = (e.shiny ? "Shiny " : "") + e.name + (e.enchant ? ", " + e.enchant : "") + (e.ask ? ", asking " + e.ask : v && v.value ? ", " + v.value : "") + ". Select to remove.";
      card.setAttribute("aria-label", card.title);
      press(card, function () { sides[s].splice(i, 1); render(); });
      box.appendChild(card);
    });
    var add = el("div", "slot addSlot", "+");
    add.setAttribute("aria-label", "Add an item to " + (s === "my" ? "the left side" : "the right side"));
    press(add, function () { side = s; buildList(); show("unitPopup"); });
    box.appendChild(add);
  });
  updateStatus();
}
function total(s) {
  return sides[s].reduce(function (n, e) { return n + worth(e) * e.count; }, 0) + parseValue($(s + "SoulBar").value);
}
function asking(s) {
  return sides[s].reduce(function (n, e) { return n + (e.ask ? parseValue(e.ask) * e.count : 0); }, 0);
}
function updateStatus() {
  var mine = total("my"), theirs = total("their"), diff = theirs - mine, st = $("tradeStatus"), anyAsk = false;
  $("myValue").textContent = formatValue(mine);
  $("yourValue").textContent = formatValue(theirs);
  ["my", "their"].forEach(function (s) {
    var a = asking(s);
    if (a) anyAsk = true;
    $(s + "CustomValue").style.display = a ? "block" : "none";
    $(s + "CustomValueText").textContent = formatValue(a);
  });
  if (anyAsk) { st.textContent = "! TRADE INCLUDES CUSTOM VALUE !"; st.style.color = "#ffd700"; }
  else if (diff > 0) { st.textContent = "WIN +" + formatValue(diff); st.style.color = "#66ff7a"; }
  else if (diff < 0) { st.textContent = "LOSS " + formatValue(diff); st.style.color = "#ff7b7b"; }
  else { st.textContent = "FAIR TRADE"; st.style.color = "#ffd27f"; }
  makeLink();
}

function packSide(s) {
  return sides[s].map(function (e) { return [e.name, e.shiny ? 1 : 0, e.enchant || 0, e.count, e.ask || 0]; });
}
function makeLink() {
  if (typeof LZString === "undefined") return;
  var data = { m: packSide("my"), t: packSide("their"), sm: $("mySoulBar").value, st: $("theirSoulBar").value };
  var used = data.m.length || data.t.length || data.sm || data.st;
  $("shareLink").value = location.origin + location.pathname + (used ? "#" + LZString.compressToEncodedURIComponent(JSON.stringify(data)) : "");
}
function readLink() {
  if (!location.hash || typeof LZString === "undefined") return;
  var d;
  try { d = JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(1))); } catch (e) { return; }
  if (!d) return;
  function cleanNum(v) { return String(v || "").replace(/[^0-9kmb.]/gi, "").slice(0, 12); }
  function unpack(list) {
    return (Array.isArray(list) ? list : []).slice(0, 100).map(function (r) {
      var it = Array.isArray(r) && items.filter(function (x) { return x.name === r[0]; })[0];
      if (!it) return null;
      var unit = it.category === "Units";
      return Object.assign({}, it, { shiny: unit && !!r[1], enchant: unit && TRADE_ENCHANTS[r[2]] ? r[2] : "", count: Math.max(1, Math.min(999999, parseInt(r[3], 10) || 1)), ask: cleanNum(r[4] || "") });
    }).filter(Boolean);
  }
  sides.my = unpack(d.m);
  sides.their = unpack(d.t);
  $("mySoulBar").value = cleanNum(d.sm);
  $("theirSoulBar").value = cleanNum(d.st);
}

function addPicked(count) {
  var e = Object.assign({}, picked, { shiny: shiny, enchant: enchant, count: count, ask: picked.category === "Comments" ? "" : $("askWrap").style.display === "none" ? "" : $("askInput").value.trim() });
  var key = function (x) { return [x.name, x.shiny, x.enchant, x.ask].join("|"); };
  var same = sides[side].filter(function (x) { return key(x) === key(e); })[0];
  if (same) { if (e.category !== "Comments") same.count += count; }
  else sides[side].push(e);
  render();
}

function buildList() {
  var list = $("unitList"), q = norm($("unitSearch").value);
  list.innerHTML = "";
  var shown = items.filter(function (it) {
    return it.category === cat && (!q || norm(it.name).indexOf(q) !== -1) && (!rarityPick || it.rarity === rarityPick);
  });
  if (cat !== "Comments") shown.sort(function (a, b) {
    var d = RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity);
    return d || a.name.localeCompare(b.name);
  });
  shown.forEach(function (it) {
    var c = el("div", "updated-card");
    c.title = it.name;
    c.setAttribute("aria-label", it.name);
    c.style.position = "relative";
    if (it.category === "Comments") commentFace(c, it);
    else c.appendChild(frameFor(it, false));
    press(c, function () {
      picked = it;
      shiny = false;
      enchant = "";
      if (it.category === "Comments") { addPicked(1); show(""); return; }
      $("askInput").value = "";
      openDetail();
      show("unitDetail");
    });
    list.appendChild(c);
  });
  if (!shown.length) {
    var none = el("div", "", "Nothing matches that search.");
    none.style.cssText = "font-size:11px;padding:20px;text-align:center;line-height:1.6";
    list.appendChild(none);
  }
}
function buildRarities() {
  var box = $("rarityFilters");
  box.innerHTML = "";
  box.style.display = cat === "Units" || cat === "Presents" ? "flex" : "none";
  RARITY_ORDER.forEach(function (r) {
    if (!items.some(function (it) { return it.category === cat && it.rarity === r; })) return;
    var b = el("div", "rarity-tab" + (rarityPick === r ? " active" : "")), i = el("div", "rarity-tab-inner", r.charAt(0).toUpperCase() + r.slice(1));
    b.style.background = RARITY[r].border;
    b.style.opacity = rarityPick && rarityPick !== r ? ".55" : "1";
    i.style.background = rarityPick === r ? RARITY[r].fill : "rgba(8,6,18,0.92)";
    i.style.color = RARITY[r].text;
    b.setAttribute("aria-pressed", String(rarityPick === r));
    b.appendChild(i);
    press(b, function () { rarityPick = rarityPick === r ? "" : r; buildRarities(); buildList(); });
    box.appendChild(b);
  });
}

function openDetail() {
  var isUnit = picked.category === "Units", v = valueOf(picked, shiny), rs = RARITY[picked.rarity] || { text: "#fff" };
  var name = $("detailName");
  name.textContent = (shiny ? "Shiny " : "") + picked.name;
  name.style.color = rs.text;
  var holder = $("detailFrame"), size = window.innerWidth <= 600 ? 110 : 140;
  holder.innerHTML = "";
  holder.style.cssText = "margin:10px auto;display:flex;justify-content:center";
  var f = frameFor(picked, shiny);
  f.style.position = "relative";
  f.style.width = f.style.height = size + "px";
  if (enchant) f.appendChild(enchantBadge(enchant, "enchantBadge"));
  holder.appendChild(f);

  var outer = el("div"), inner = el("div", "vd-panel"), grid = el("div", "lt-vd");
  outer.style.cssText = "padding:2px;border-radius:10px;margin:10px auto 12px";
  setBorder(outer, picked, shiny);
  inner.style.cssText = "border-radius:8px;padding:10px 8px;box-sizing:border-box;color:#fff;background-color:rgba(20,15,40,.92)";
  var st = norm(v && v.state).replace(/ /g, "");
  STATES.some(function (s) {
    if (st.indexOf(s[0]) === -1) return false;
    inner.style.backgroundColor = s[1];
    return true;
  });
  [["Value", v && v.value], ["Demand", v && v.demand]].forEach(function (c) {
    var col = el("div");
    col.appendChild(el("small", "", c[0]));
    col.appendChild(document.createTextNode(c[1] || "N/A"));
    grid.appendChild(col);
  });
  inner.appendChild(grid);
  if (v && v.state) inner.title = v.state;
  outer.appendChild(inner);
  $("vdContainer").innerHTML = "";
  $("vdContainer").appendChild(outer);

  $("shinyToggleBtn").style.display = isUnit ? "" : "none";
  $("shinyToggleBtn").setAttribute("aria-pressed", String(shiny));
  document.querySelector("#unitDetail .detail-divider").style.display = isUnit ? "" : "none";
  $("enchantPicker").style.display = isUnit ? "" : "none";
  if (isUnit) buildEnchants(v);
  $("askInput").classList.remove("is-bad");
  $("askWrap").style.display = v && parseValue(v.value) > 0 ? "none" : "";
  $("addItemBtn").textContent = isUnit ? "Add Unit" : picked.category === "Tickets" ? "Add Ticket" : "Add Present";

  var box = $("rewards");
  box.innerHTML = "";
  if (picked.rewards && picked.rewards.length) {
    box.appendChild(el("h4", "", picked.bundle ? "Guaranteed Contents" : "Possible Rewards"));
    picked.rewards.forEach(function (r) {
      var row = el("div");
      row.appendChild(el("span", "", r.name + (r.amount > 1 ? " x" + r.amount : "")));
      row.appendChild(el("span", "", picked.bundle ? "Guaranteed" : r.chance + "%"));
      box.appendChild(row);
    });
  }
}
function buildEnchants(v) {
  var box = $("enchantPicker"), btn = el("div", "enchant-btn"), label = el("span", "enchant-btn-label"), pop = el("div", "enchant-popup"), old = $("enchantDropdownPopup");
  if (old) old.remove();
  box.innerHTML = "";
  pop.id = "enchantDropdownPopup";
  function text(k) {
    if (!k) return "None (Base)";
    var worthIt = v && (v.enchants || {})[k];
    return k + (worthIt ? "  (+" + worthIt + ")" : "  (N/A)");
  }
  label.textContent = text(enchant);
  btn.appendChild(label);
  btn.appendChild(el("span", "enchant-btn-arrow", "\u25BC"));
  btn.setAttribute("aria-haspopup", "true");
  [""].concat(Object.keys(TRADE_ENCHANTS)).forEach(function (k) {
    var o = el("div", "enchant-option" + (k === enchant ? " ench-selected" : ""));
    o.appendChild(k ? enchantBadge(k, "enchant-opt-badge") : el("div", "enchant-opt-ph", "\u2715"));
    o.appendChild(el("span", "enchant-opt-text", text(k)));
    press(o, function (ev) { ev.stopPropagation(); enchant = k; close(); openDetail(); });
    pop.appendChild(o);
  });
  function close() { pop.classList.remove("ench-open"); btn.classList.remove("ench-open"); }
  enchantClose = close;
  press(btn, function (ev) {
    ev.stopPropagation();
    if (pop.classList.contains("ench-open")) { close(); return; }
    var r = btn.getBoundingClientRect(), below = window.innerHeight - r.bottom - 8;
    pop.style.left = r.left + "px";
    pop.style.width = r.width + "px";
    pop.style.maxHeight = Math.min(220, Math.max(below, r.top - 8)) + "px";
    pop.style.top = below >= 190 ? r.bottom + 4 + "px" : "auto";
    pop.style.bottom = below >= 190 ? "auto" : window.innerHeight - r.top + 4 + "px";
    pop.classList.add("ench-open");
    btn.classList.add("ench-open");
  });
  box.appendChild(btn);
  document.body.appendChild(pop);
}

function closeAmountPopup() { $("amountPopup").classList.remove("visible"); lockScroll(); }
function confirmAdd() {
  addPicked(Math.max(1, Math.min(999999, parseInt($("amountInput").value, 10) || 1)));
  closeAmountPopup();
  show("");
}

(function () {
  function sound(id) { var s = $(id); if (s) { s.volume = 0.15; s.currentTime = 0; s.play().catch(function () {}); } }
  function digits(ev) { ev.target.value = ev.target.value.replace(/[^0-9kmb.]/gi, ""); }
  $("pickClose").onclick = $("detailClose").onclick = function () { show(""); };
  $("detailBackBtn").onclick = function () { show("unitPopup"); };
  ["unitPopup", "unitDetail"].forEach(function (id) { $(id).addEventListener("click", function (ev) { if (ev.target.id === id) show(""); }); });
  $("unitSearch").addEventListener("input", buildList);
  $("askInput").addEventListener("input", digits);
  ["my", "their"].forEach(function (s) { $(s + "SoulBar").addEventListener("input", function (ev) { digits(ev); updateStatus(); }); });
  $("shinyToggleBtn").onclick = function () { shiny = !shiny; sound(shiny ? "shinyOnSound" : "shinyOffSound"); openDetail(); };
  $("addItemBtn").onclick = function () {
    if ($("askWrap").style.display !== "none" && !parseValue($("askInput").value)) {
      $("askInput").classList.add("is-bad");
      $("askInput").focus();
      return;
    }
    $("amountInput").value = "1";
    $("amountPopup").classList.add("visible");
    lockScroll();
    setTimeout(function () { $("amountInput").focus(); $("amountInput").select(); }, 50);
  };
  $("amountInput").addEventListener("keydown", function (ev) { if (ev.key === "Enter") confirmAdd(); });
  document.querySelectorAll(".cat-tab").forEach(function (t) {
    press(t, function () {
      cat = t.dataset.cat;
      rarityPick = "";
      document.querySelectorAll(".cat-tab").forEach(function (o) { o.classList.toggle("active", o === t); });
      buildRarities();
      buildList();
    });
  });
  document.addEventListener("click", function (ev) { if (enchantClose && !(ev.target.closest && ev.target.closest(".enchant-popup"))) enchantClose(); });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "Escape") return;
    if ($("amountPopup").classList.contains("visible")) closeAmountPopup();
    else show("");
  });

  function feed(n) { return fetch("/inf-data/legacy-" + n).then(function (r) { if (!r.ok) throw new Error(n + " " + r.status); return r.json(); }); }
  var status = $("tradeStatus");
  status.textContent = "Loading units...";
  Promise.all([feed("units"), feed("values"), feed("presents"), feed("enchants")]).then(function (d) {
    items = d[0].map(function (u) { return { name: u.name, img: u.imgNormal, rarity: u.rarity, category: "Units" }; });
    Object.keys(d[1]).forEach(function (n) {
      values[norm(n)] = d[1][n];
      if (d[1][n].kind === "item" && / ticket$/i.test(n)) items.push({ name: n, img: d[1][n].image, rarity: d[1][n].rarity || "secret", category: "Tickets" });
    });
    Object.keys(d[2]).forEach(function (n) { var p = d[2][n]; items.push({ name: n, img: p.image, rarity: p.rarity, category: "Presents", rewards: p.rewards, bundle: p.bundle }); });
    COMMENTS.forEach(function (c) { items.push({ name: c[0], color: c[1], category: "Comments" }); });
    d[3].forEach(function (e) { enchantColors[e.name] = e.color; });
    readLink();
    buildRarities();
    render();
  }).catch(function (e) {
    status.textContent = "Failed to load units. Please refresh.";
    status.style.color = "#ff7b7b";
    console.error("Legacy trade calculator:", e);
  });
})();

(function(){
  var _app   = document.getElementById("tradeApp");
  var _shown = false;
  var _alarm = null;
  var _wmTxt = (function(){ var t=""; for(var i=0;i<800;i++) t+="!USED INSPECT ELEMENT! "; return t; })();
  var _wmCss = "position:absolute;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden;font-family:'Press Start 2P',cursive;font-size:9px;color:rgba(255,0,0,0.35);line-height:2.2;word-break:break-all;padding:8px;user-select:none;-webkit-user-select:none;display:block;";

  function _playAlarm() {
    if (_alarm) return;
    try {
      _alarm = new Audio("https://www.fntduserguide.com/_downloads/de7d1886735fcdc0176c8671c3b13dcf");
      _alarm.loop = true;
      _alarm.volume = 0.8;
      _alarm.play().catch(function(){});
    } catch(e) {}
  }

  function _stampWatermark() {
    var el = document.getElementById("inspectWatermark");
    if (el) {
      el.textContent = _wmTxt;
      el.style.cssText = _wmCss;
    } else {
      var nw = document.createElement("div");
      nw.id = "inspectWatermark";
      nw.textContent = _wmTxt;
      nw.style.cssText = _wmCss;
      if (_app) _app.insertBefore(nw, _app.firstChild);
    }
  }

  function _trigger() {
    if (_shown) return;
    _shown = true;
    _stampWatermark();
    _playAlarm();
  }

  setInterval(function() {
    if (_shown) _stampWatermark();
  }, 1000);

  var _editObs = new MutationObserver(function(muts) {
    for (var i = 0; i < muts.length; i++) {
      if (muts[i].type === "characterData") { _trigger(); return; }
    }
  });
  _editObs.observe(_app, { subtree: true, characterData: true });
})();
