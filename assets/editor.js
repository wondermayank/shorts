/* Screenshot Maker by wondermayank - editor core (drag and drop canvas editor) */
(function(){
'use strict';
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var ICON = window.SM_ICON;
var FIELDS = ['W', 'H', 'sizeId', 'n', 'bg', 'els', 'shots', 'templateId', 'layout', 'frameType', 'frameColor', 'model', 'slideBg', 'versions'];

var S = {W: 1290, H: 2796, sizeId: 'ios67', n: 5, bg: {a: 'mesh', b: 'waves', pal: 0, seed: 3}, els: [], shots: [], sel: null, multi: [], cur: 0, zoom: 1,
  templateId: null, layout: 'classic', frameType: 'iphone', frameColor: null, model: null, slideBg: {}, versions: {}};
var UI = {grid: false, snapGrid: false, smart: true, multi: false};
try{ var _u = JSON.parse(localStorage.getItem('sm_ui') || '{}'); ['grid', 'snapGrid', 'smart'].forEach(function(k){ if(typeof _u[k] === 'boolean') UI[k] = _u[k]; }); }catch(e){}
var view = {s: .2, dpr: 1};
var HIST = [], FUT = [], HOOKS = [];
var cv = $('#stage'), ctx = cv.getContext('2d'), scroll = $('#stageScroll'), wrapEl = $('#stageWrap');
var drag = null, guides = [], raf = 0, lastTap = {id: null, t: 0}, edit = null;
SM.BLOBS = SM.BLOBS || {};

function toast(msg){ var t = $('#toast'); if(!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(function(){ t.classList.remove('show'); }, 2400); }
function tpl(){ for(var i = 0; i < SM.TEMPLATES.length; i++) if(SM.TEMPLATES[i].id === S.templateId) return SM.TEMPLATES[i]; return null; }
function byId(id){ for(var i = 0; i < S.els.length; i++) if(S.els[i].id === id) return S.els[i]; return null; }
function selEl(){ return S.sel ? byId(S.sel) : null; }
function selEls(){ return S.multi.map(byId).filter(Boolean); }
function slideOf(x){ return Math.max(0, Math.min(S.n - 1, Math.floor(x / S.W))); }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
function frameOpts(){ return {frameType: S.frameType, frameColor: S.frameColor, model: S.model}; }

/* ---------- selection ---------- */
function setSel(id, add){
  if(!id){ S.sel = null; S.multi = []; return; }
  if(add){ var i = S.multi.indexOf(id); if(i >= 0){ S.multi.splice(i, 1); S.sel = S.multi[S.multi.length - 1] || null; } else { S.multi.push(id); S.sel = id; } }
  else { S.sel = id; S.multi = [id]; }
}

/* ---------- history ---------- */
function snap(){
  var o = {}; FIELDS.forEach(function(k){ o[k] = S[k]; });
  return JSON.stringify(o, function(k, v){ return (k === '_h' || k === '_edit') ? undefined : v; });
}
function restore(j){ var o = JSON.parse(j); FIELDS.forEach(function(k){ if(o[k] !== undefined) S[k] = o[k]; }); S.slideBg = S.slideBg || {}; S.versions = S.versions || {}; S.multi = S.multi.filter(byId); if(S.sel && !byId(S.sel)) S.sel = S.multi[0] || null; }
function commit(){
  var j = snap(); if(HIST.length && HIST[HIST.length - 1] === j) return;
  HIST.push(j); if(HIST.length > 60) HIST.shift(); FUT = []; updateUndo();
  HOOKS.forEach(function(f){ try{ f(j); }catch(e){} }); if(tab === 'layers') renderPanel();
}
function undo(){ if(HIST.length < 2) return; FUT.push(HIST.pop()); restore(HIST[HIST.length - 1]); afterRestore(); }
function redo(){ if(!FUT.length) return; var j = FUT.pop(); HIST.push(j); restore(j); afterRestore(); }
function afterRestore(){ SM.clearBgCache(); layoutStage(); renderProps(); syncToolbar(); updateUndo(); if(tab === 'layers') renderPanel(); }
function updateUndo(){ var u = $('#btnUndo'), r = $('#btnRedo'); if(u) u.disabled = HIST.length < 2; if(r) r.disabled = !FUT.length; }
function loadScene(o){
  FIELDS.forEach(function(k){ if(o[k] !== undefined) S[k] = o[k]; });
  S.slideBg = S.slideBg || {}; S.versions = S.versions || {}; S.sel = null; S.multi = []; S.cur = 0; HIST = []; FUT = [];
  SM.clearBgCache(); SM.ensureFonts(S.els).then(function(){ requestDraw(); }); commit(); layoutStage(); renderPanel(); renderProps(); syncToolbar();
}

/* ---------- stage sizing + drawing ---------- */
function isMobile(){ return window.innerWidth < 1024; }
function layoutStage(){
  endEdit(true);
  var availH = isMobile() ? Math.min(window.innerHeight * .4, 460) : Math.min(window.innerHeight * .68, 760);
  var s = availH / S.H * S.zoom; view.s = s; view.dpr = Math.min(2, window.devicePixelRatio || 1);
  var cssW = S.n * S.W * s, cssH = S.H * s;
  cv.width = Math.round(cssW * view.dpr); cv.height = Math.round(cssH * view.dpr);
  cv.style.width = cssW + 'px'; cv.style.height = cssH + 'px'; wrapEl.style.width = cssW + 'px'; wrapEl.style.height = cssH + 'px'; scroll.style.height = (cssH + 14) + 'px';
  draw(); buildChips();
}
function scene(){ return {n: S.n, W: S.W, H: S.H, bg: S.bg, els: S.els, shots: S.shots, slideBg: S.slideBg}; }
function requestDraw(){ if(raf) return; raf = requestAnimationFrame(function(){ raf = 0; draw(); }); }
function bbox(el){
  var b = SM.bounds(el), a = el.rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a), xs = [], ys = [];
  [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].forEach(function(p){ xs.push(el.x + p[0] * co - p[1] * si); ys.push(el.y + p[0] * si + p[1] * co); });
  var l = Math.min.apply(null, xs), r = Math.max.apply(null, xs), t = Math.min.apply(null, ys), bt = Math.max.apply(null, ys);
  return {l: l, r: r, t: t, b: bt, cx: (l + r) / 2, cy: (t + bt) / 2, w: r - l, h: bt - t};
}
function drawBox(el, handles){
  var b = SM.bounds(el), u = 1 / view.s; ctx.save(); ctx.translate(el.x, el.y); ctx.rotate(el.rot * Math.PI / 180);
  ctx.strokeStyle = el.locked ? '#9a93b8' : '#573AFC'; ctx.lineWidth = 2.5 * u; ctx.setLineDash(handles ? [] : [10 * u, 7 * u]); ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
  if(handles && !el.locked){
    var hs = 9 * u; [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].forEach(function(p){ ctx.fillStyle = '#fff'; ctx.strokeStyle = '#573AFC'; ctx.lineWidth = 2.5 * u; ctx.beginPath(); ctx.arc(p[0], p[1], hs, 0, 7); ctx.fill(); ctx.stroke(); });
    var rx = (b.x0 + b.x1) / 2, ry = b.y0 - 38 * u; ctx.beginPath(); ctx.moveTo(rx, b.y0); ctx.lineTo(rx, ry); ctx.strokeStyle = '#573AFC'; ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, hs, 0, 7); ctx.fillStyle = '#573AFC'; ctx.fill();
  }
  ctx.restore();
}
function draw(){
  var k = view.s * view.dpr, TW = S.n * S.W, u = 1 / view.s;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  SM.renderScene(ctx, scene(), {x0: 0, w: TW}, k);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  if(UI.grid){
    var st = S.W / 24; ctx.save(); ctx.lineWidth = 1 * u;
    for(var gx = 0, ix = 0; gx <= TW + 1; gx += st, ix++){ ctx.strokeStyle = ix % 4 === 0 ? 'rgba(96,165,250,.55)' : 'rgba(96,165,250,.22)'; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, S.H); ctx.stroke(); }
    for(var gy = 0, iy = 0; gy <= S.H + 1; gy += st, iy++){ ctx.strokeStyle = iy % 4 === 0 ? 'rgba(96,165,250,.55)' : 'rgba(96,165,250,.22)'; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(TW, gy); ctx.stroke(); }
    ctx.restore();
  }
  if(UI.safe){
    ctx.save(); ctx.strokeStyle = 'rgba(37,99,235,.55)'; ctx.lineWidth = 2 * u; ctx.setLineDash([12 * u, 10 * u]);
    var mx = S.W * .05, my = S.H * .07;
    for(var si = 0; si < S.n; si++){ ctx.strokeRect(si * S.W + mx, my, S.W - mx * 2, S.H - my * 2); }
    ctx.restore();
  }
  ctx.save(); ctx.setLineDash([22 * u, 18 * u]); ctx.lineWidth = 3 * u; ctx.strokeStyle = 'rgba(120,108,180,.7)';
  for(var i = 1; i < S.n; i++){ ctx.beginPath(); ctx.moveTo(i * S.W, 0); ctx.lineTo(i * S.W, S.H); ctx.stroke(); }
  ctx.restore();
  for(var j = 0; j < S.n; j++){
    var r = 10 * u; ctx.save(); ctx.globalAlpha = j === S.cur ? 1 : .8; ctx.fillStyle = j === S.cur ? '#2563EB' : 'rgba(15,35,71,.55)'; SM.rr(ctx, j * S.W + 10 * u, 10 * u, r * 2.6, r * 1.7, r * .85); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 ' + (r * 1.05) + 'px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(j + 1), j * S.W + 10 * u + r * 1.3, 10 * u + r * .85); ctx.restore();
  }
  guides.forEach(function(g){ ctx.save(); ctx.strokeStyle = '#FF4D9D'; ctx.lineWidth = 2 * u; ctx.beginPath(); if(g.x != null){ ctx.moveTo(g.x, 0); ctx.lineTo(g.x, S.H); } else { ctx.moveTo(0, g.y); ctx.lineTo(TW, g.y); } ctx.stroke(); ctx.restore(); });
  var els = selEls(); if(!els.length && selEl()) els = [selEl()];
  els.forEach(function(el){ drawBox(el, els.length === 1); });
  if(els.length > 1){ var l = 1e9, t = 1e9, r2 = -1e9, b2 = -1e9; els.forEach(function(e){ var bb = bbox(e); l = Math.min(l, bb.l); t = Math.min(t, bb.t); r2 = Math.max(r2, bb.r); b2 = Math.max(b2, bb.b); }); ctx.save(); ctx.strokeStyle = '#573AFC'; ctx.lineWidth = 2 * u; ctx.setLineDash([14 * u, 8 * u]); ctx.strokeRect(l, t, r2 - l, b2 - t); ctx.restore(); }
}

/* ---------- hit testing ---------- */
function loc(el, px, py){ var a = -el.rot * Math.PI / 180, dx = px - el.x, dy = py - el.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; }
function hitEl(px, py){
  for(var i = S.els.length - 1; i >= 0; i--){ var el = S.els[i]; if(el.hidden || el.locked) continue; var b = SM.bounds(el), l = loc(el, px, py); if(l[0] >= b.x0 && l[0] <= b.x1 && l[1] >= b.y0 && l[1] <= b.y1) return el; }
  return null;
}
function hitHandle(el, px, py){
  if(el.locked) return null;
  var b = SM.bounds(el), l = loc(el, px, py), u = 1 / view.s, r = (isMobile() ? 22 : 14) * u;
  var rx = (b.x0 + b.x1) / 2, ry = b.y0 - 38 * u;
  if(Math.hypot(l[0] - rx, l[1] - ry) < r) return 'rotate';
  var cs = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
  for(var i = 0; i < 4; i++) if(Math.hypot(l[0] - cs[i][0], l[1] - cs[i][1]) < r) return 'resize';
  return null;
}
function worldCenter(el){ var b = SM.bounds(el), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, a = el.rot * Math.PI / 180; return [el.x + cx * Math.cos(a) - cy * Math.sin(a), el.y + cx * Math.sin(a) + cy * Math.cos(a)]; }
function pt(e){ var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / view.s, (e.clientY - r.top) / view.s]; }

/* ---------- smart snapping ---------- */
function snapMove(base, dx, dy, ids){
  var th = 10 / view.s, k = slideOf(base.cx + dx), gl = [], gy = [], st = S.W / 24;
  guides = [];
  if(UI.smart){
    var ox = k * S.W; gl.push(ox, ox + S.W / 2, ox + S.W); gy.push(0, S.H / 2, S.H);
    S.els.forEach(function(e){ if(ids.indexOf(e.id) >= 0 || e.hidden) return; var b = bbox(e); if(Math.abs(b.cx - base.cx - dx) > S.W * 1.2) return; gl.push(b.l, b.cx, b.r); gy.push(b.t, b.cy, b.b); });
  }
  var bestX = null, bestY = null;
  [base.l + dx, base.cx + dx, base.r + dx].forEach(function(v){
    gl.forEach(function(g){ var d = g - v; if(Math.abs(d) < th && (bestX === null || Math.abs(d) < Math.abs(bestX.d))) bestX = {d: d, g: g}; });
    if(UI.snapGrid){ var gg = Math.round(v / st) * st, d2 = gg - v; if(Math.abs(d2) < th && (bestX === null || Math.abs(d2) < Math.abs(bestX.d))) bestX = {d: d2, g: gg}; }
  });
  [base.t + dy, base.cy + dy, base.b + dy].forEach(function(v){
    gy.forEach(function(g){ var d = g - v; if(Math.abs(d) < th && (bestY === null || Math.abs(d) < Math.abs(bestY.d))) bestY = {d: d, g: g}; });
    if(UI.snapGrid){ var gg = Math.round(v / st) * st, d2 = gg - v; if(Math.abs(d2) < th && (bestY === null || Math.abs(d2) < Math.abs(bestY.d))) bestY = {d: d2, g: gg}; }
  });
  if(bestX){ dx += bestX.d; guides.push({x: bestX.g}); }
  if(bestY){ dy += bestY.d; guides.push({y: bestY.g}); }
  return [dx, dy];
}

/* ---------- pointer interaction ---------- */
cv.addEventListener('pointerdown', function(e){
  if(edit) endEdit();
  cv.setPointerCapture(e.pointerId); var p = pt(e), el = selEl(), h = el && S.multi.length <= 1 && hitHandle(el, p[0], p[1]);
  if(h){
    var c = worldCenter(el); drag = {mode: h, el: el, c: c, d0: Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, w0: el.w, h0: el.h, s0: el.size, ss0: el.subSize, moved: false};
    return;
  }
  var hit = hitEl(p[0], p[1]), add = e.shiftKey || UI.multi;
  if(hit){
    var now = Date.now();
    if(!add && lastTap.id === hit.id && now - lastTap.t < 380 && (hit.type === 'text' || hit.type === 'badge')){ lastTap = {id: null, t: 0}; setSel(hit.id); startEdit(hit, p); return; }
    lastTap = {id: hit.id, t: now};
    if(add) setSel(hit.id, true); else if(S.multi.indexOf(hit.id) < 0) setSel(hit.id);
    S.cur = slideOf(hit.x);
    var ids = S.multi.slice(), items = selEls().map(function(x){ return {el: x, x0: x.x, y0: x.y}; }), pr = byId(S.sel) || hit;
    drag = {mode: 'move', items: items, ids: ids, base: bbox(pr), p0: p, moved: false, lockedAll: items.every(function(i){ return i.el.locked; })};
    renderProps(); syncChips(); requestDraw();
  } else {
    if(S.sel && !add){ setSel(null); renderProps(); } S.cur = slideOf(p[0]); syncChips(); drag = {mode: 'pan', sx: e.clientX, sl: scroll.scrollLeft, moved: false}; requestDraw();
  }
});
cv.addEventListener('pointermove', function(e){
  var p = pt(e);
  if(!drag){ var el = selEl(), h = el && S.multi.length <= 1 && hitHandle(el, p[0], p[1]); cv.style.cursor = h === 'rotate' ? 'grab' : h === 'resize' ? 'nwse-resize' : hitEl(p[0], p[1]) ? 'move' : 'default'; return; }
  drag.moved = true;
  if(drag.mode === 'pan'){ scroll.scrollLeft = drag.sl - (e.clientX - drag.sx); return; }
  if(drag.mode === 'move'){
    if(drag.lockedAll) return;
    var d = snapMove(drag.base, p[0] - drag.p0[0], p[1] - drag.p0[1], drag.ids);
    drag.items.forEach(function(it){ if(it.el.locked) return; it.el.x = it.x0 + d[0]; it.el.y = it.y0 + d[1]; });
    S.cur = slideOf(byId(S.sel) ? byId(S.sel).x : p[0]);
  } else if(drag.mode === 'resize'){
    var el2 = drag.el, r = Math.hypot(p[0] - drag.c[0], p[1] - drag.c[1]) / drag.d0; r = Math.max(.1, Math.min(8, r));
    if(el2.type === 'text'){ el2.size = drag.s0 * r; el2.w = drag.w0 * r; if(drag.ss0) el2.subSize = drag.ss0 * r; }
    else if(el2.type === 'badge'){ el2.size = drag.s0 * r; }
    else { el2.w = drag.w0 * r; if(el2.h) el2.h = drag.h0 * r; }
  } else if(drag.mode === 'rotate'){
    var a = Math.atan2(p[1] - drag.c[1], p[0] - drag.c[0]) * 180 / Math.PI + 90; a = Math.round(a * 2) / 2;
    [0, 90, -90, 180, -180].forEach(function(t){ if(Math.abs(a - t) < 3) a = t; }); drag.el.rot = a;
  }
  requestDraw();
});
function endDrag(){ if(!drag) return; var m = drag.moved && drag.mode !== 'pan'; drag = null; guides = []; if(m){ commit(); renderProps(true); } requestDraw(); }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
cv.addEventListener('dblclick', function(e){ var p = pt(e), h = hitEl(p[0], p[1]); if(h && (h.type === 'text' || h.type === 'badge') && !edit){ setSel(h.id); startEdit(h, p); } });

/* ---------- text editing on the canvas ---------- */
function startEdit(el, p){
  if(el.locked){ toast('Unlock this layer to edit it'); return; }
  endEdit(); var part = 'text', L = SM.layoutText(el), hlH = L.hl.length * el.size * 1.14;
  if(el.type === 'text' && el.sub && p){ var l = loc(el, p[0], p[1]); if(l[1] > hlH + el.size * .05) part = 'sub'; }
  var ta = document.createElement('textarea'); ta.className = 'tedit'; ta.setAttribute('aria-label', 'Edit text'); ta.value = part === 'sub' ? (el.sub || '') : (el.text || '');
  wrapEl.appendChild(ta); edit = {el: el, part: part, ta: ta, t: Date.now()}; el._edit = el.type === 'badge' ? null : part;
  ta.addEventListener('input', function(){ if(part === 'sub') el.sub = ta.value; else el.text = ta.value; placeEdit(); SM.ensureFonts([el]).then(requestDraw); requestDraw(); });
  ta.addEventListener('keydown', function(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); endEdit(); } else if(ev.key === 'Enter' && !ev.shiftKey){ ev.preventDefault(); endEdit(); } ev.stopPropagation(); });
  ta.addEventListener('blur', function(){ setTimeout(function(){ if(!(edit && edit.ta === ta)) return; if(Date.now() - edit.t < 450){ ta.focus(); return; } endEdit(); }, 60); });
  placeEdit(); ta.focus(); ta.select(); requestDraw();
}
function placeEdit(){
  if(!edit) return; var el = edit.el, ta = edit.ta, s = view.s, L = SM.layoutText(el), hlH = L.hl.length * el.size * 1.14, top, size, lh, fw = el.weight || 700;
  if(el.type === 'badge'){ var bh = el.size * 1.9; top = -bh / 2; size = el.size; lh = bh; ta.style.textAlign = 'center'; ta.style.width = Math.max(el.w, el.size * 4) * s + 'px'; ta.style.left = (el.x - Math.max(el.w, el.size * 4) / 2) * s + 'px'; ta.style.height = bh * s + 'px'; ta.style.color = el.color || '#fff'; ta.style.background = 'rgba(87,58,252,.85)'; ta.rows = 1; }
  else {
    top = edit.part === 'sub' ? hlH + el.size * .22 : 0; size = edit.part === 'sub' ? (el.subSize || el.size * .46) : el.size; lh = edit.part === 'sub' ? 1.32 * size : 1.14 * size; fw = edit.part === 'sub' ? 400 : fw;
    ta.style.textAlign = el.align || 'center'; ta.style.width = el.w * s + 'px'; ta.style.left = (el.x - el.w / 2) * s + 'px'; ta.style.color = (el.grad ? el.gc1 : el.color) || '#fff'; ta.style.background = 'rgba(255,255,255,.16)';
  }
  ta.style.top = (el.y + top) * s + 'px'; ta.style.fontFamily = '"' + (el.font || 'Inter') + '", sans-serif'; ta.style.fontWeight = fw; ta.style.fontSize = size * s + 'px'; ta.style.lineHeight = (lh / size);
  ta.style.transformOrigin = (el.type === 'badge' ? Math.max(el.w, el.size * 4) / 2 : el.w / 2) * s + 'px ' + (-top * s) + 'px'; ta.style.transform = 'rotate(' + (el.rot || 0) + 'deg)';
  if(el.type !== 'badge'){ ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
}
function endEdit(quiet){
  if(!edit) return; var el = edit.el, ta = edit.ta; edit = null; el._edit = null; if(ta.parentNode) ta.parentNode.removeChild(ta);
  if(!quiet){ commit(); renderProps(); } requestDraw();
}

/* ---------- elements ---------- */
function newDeviceEl(kind, o, cx, cy){
  var W = S.W, fc = S.frameColor || '#1c1c1e', el;
  if(kind === 'laptop') el = SM.mk('device', {x: cx, y: cy, w: W * .9, frame: 'laptop', color: '#2a2a30', slot: null});
  else if(kind === 'browser') el = SM.mk('device', {x: cx, y: cy, w: W * .9, frame: 'browser', color: '#ffffff', slot: null});
  else {
    var f = kind === 'android' ? 'android' : kind === 'tablet' ? 'ipad' : (S.frameType === 'android' ? 'android' : 'iphone'), w = kind === 'tablet' ? W * .8 : W * .62;
    el = SM.mk('device', {x: cx, y: cy, w: w, frame: f, color: fc, imgId: o && o.imgId || null, slot: null});
    if(S.model && kind === 'phone'){ var m = SM.modelOf({model: S.model}); if(m && m.kind === 'phone'){ el.model = S.model; el.frame = m.platform === 'android' ? 'android' : 'iphone'; } }
    if(kind === '3d'){ el.yaw = -26; el.pitch = 8; el.rot = -5; }
  }
  return el;
}
function addElement(kind, o, x, y){
  var cx = x != null ? x : S.cur * S.W + S.W / 2, cy = y != null ? y : S.H / 2, el;
  var tc = SM.PALS[S.bg.pal].text, font = (tpl() && tpl().font) || 'Inter', W = S.W;
  o = o || {};
  if(kind === 'phone' || kind === 'android' || kind === 'tablet' || kind === 'laptop' || kind === 'browser') el = newDeviceEl(kind, o, cx, cy);
  else if(kind === '3d'){ el = newDeviceEl('phone', o, cx, cy); el.yaw = -26; el.pitch = 8; el.rot = -5; }
  else if(kind === 'duophone'){
    var d1 = newDeviceEl('phone', o, cx - W * .15, cy + S.H * .03); d1.w = W * .52; d1.yaw = -16; d1.pitch = 6; d1.rot = -7; d1.shadow = true;
    var d2 = newDeviceEl('phone', o, cx + W * .15, cy - S.H * .03); d2.w = W * .52; d2.yaw = 14; d2.pitch = 6; d2.rot = 5; d2.shadow = true;
    S.els.push(d1, d2); setSel(d2.id); S.cur = slideOf(d2.x); commit(); renderProps(); syncChips(); requestDraw(); return;
  }
  else if(kind === 'headline') el = SM.mk('text', {x: cx, y: cy - S.H * .1, w: W * .84, text: 'Your headline here', sub: 'Add a short supporting line', size: W * .085, weight: 800, color: tc, font: font, align: 'center'});
  else if(kind === 'text') el = SM.mk('text', {x: cx, y: cy, w: W * .7, text: 'Your text', size: W * .06, weight: 700, color: tc, font: font, align: 'center'});
  else if(kind === 'badge') el = SM.mk('badge', {x: cx, y: cy, text: 'New feature', size: W * .042, color: '#FFFFFF', c1: '#573AFC', c2: '#7C3AED', font: font});
  else if(kind === 'image') el = SM.mk('image', {x: cx, y: cy, w: W * .5, imgId: o.imgId, shadow: true, radius: .04});
  else if(kind === 'appicon') el = SM.mk('appicon', {x: cx, y: cy, w: W * .26, imgId: o.imgId || null, c1: '#573AFC', c2: '#60A5FA'});
  else if(kind === 'shape') el = SM.mk('shape', {x: cx, y: cy, shape: o.shape, w: W * (o.shape === 'pill' ? .4 : .22), h: W * (o.shape === 'pill' ? .14 : o.shape === 'arrow' ? .14 : .22), c1: '#A78BFA', c2: '#60A5FA'});
  else if(kind === 'graphic'){
    var gdef = SM.GRAPHICS.filter(function(g){ return g.id === o.gid; })[0]; if(!gdef) return;
    SM.loadRepoImage('g:' + gdef.id, 'assets/graphics/' + gdef.src).then(function(im){ if(!im){ toast('Could not load that graphic'); return; } var g = SM.mk('image', {x: cx, y: cy, w: W * .34, imgId: 'g:' + gdef.id, shadow: false, radius: 0}); S.els.push(g); setSel(g.id); S.cur = slideOf(g.x); commit(); renderProps(); syncChips(); requestDraw(); });
    return;
  }
  if(!el) return;
  S.els.push(el); setSel(el.id); S.cur = slideOf(el.x); commit(); renderProps(); syncChips(); requestDraw();
}

function loadFile(file){
  return new Promise(function(res){
    if(!file || !/^image\//.test(file.type)){ res(null); return; }
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function(){ var id = 'img' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); SM.IMGS[id] = im; im._src = u; SM.BLOBS[id] = file; res({id: id, name: file.name}); };
    im.onerror = function(){ res(null); }; im.src = u;
  });
}

/* ---------- templates / layout ---------- */
function copyOf(sc){
  var out = []; for(var i = 0; i < sc.n; i++) out.push(null);
  sc.els.forEach(function(e){ if(e.type === 'text' && e.role === 'headline'){ var k = Math.max(0, Math.min(sc.n - 1, Math.floor(e.x / sc.W))); if(!out[k]) out[k] = {h: e.text, s: e.sub || ''}; } });
  return out;
}
function captureCopy(){ return copyOf(S); }
function nonGen(){ return S.els.filter(function(e){ return !e.gen; }); }
function tag(els){ els.forEach(function(e){ e.gen = true; }); return els; }

/* searchable library (stickers, elements, picture backgrounds) */
var HUES = {purple: '#7C3AED', blue: '#2563EB', teal: '#0EA5A5', green: '#22C55E', yellow: '#EAB308', orange: '#F97316', red: '#EF4444', pink: '#EC4899', neutral: '#9CA3AF'};
var libState = {};
function libUI(key, list, cell, o){
  var st = libState[key] = libState[key] || {q: '', g: 'All', t: 'all', h: ''}, groups = {}, i;
  list.forEach(function(x){ groups[x.group] = (groups[x.group] || 0) + 1; });
  var chips = ['All'].concat(Object.keys(groups).sort()).map(function(g){ return '<button type="button" class="chip sm' + (st.g === g ? ' on' : '') + '" data-lg="' + esc(g) + '">' + esc(g) + (g === 'All' ? '' : ' <small>' + groups[g] + '</small>') + '</button>'; }).join('');
  var types = o.types ? '<div class="seg wide-seg" style="margin:8px 0">' + o.types.map(function(t){ return '<button type="button" class="' + (st.t === t[0] ? 'on' : '') + '" data-lt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' : '';
  var hues = o.hues ? '<div class="huerow" aria-label="Filter by colour">' + Object.keys(HUES).map(function(h){ return '<button type="button" class="hue' + (st.h === h ? ' on' : '') + '" data-lh="' + h + '" style="background:' + HUES[h] + '" aria-label="' + h + '" title="' + h + '"></button>'; }).join('') + '</div>' : '';
  return '<div class="lib" data-lib="' + key + '"><label class="srch"><span class="sr-only">Search</span>' + ICON.search + '<input type="search" data-lq placeholder="Search, for example rocket, arrow, blue" value="' + esc(st.q) + '" autocomplete="off"></label>' + types + '<div class="cats compact libchips">' + chips + '</div>' + hues +
    '<div class="' + o.grid + ' libgrid" data-grid>' + list.map(cell).join('') + '</div><p class="hint libnone" hidden>Nothing found. Try another word or clear the filters.</p></div>';
}
function libFilter(root){
  var st = libState[root.dataset.lib], toks = st.q.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
  $$('[data-hay]', root).forEach(function(b){
    var ok = (st.g === 'All' || b.dataset.group === st.g) && (st.t === 'all' || b.dataset.type === st.t) && (!st.h || b.dataset.hue === st.h) && toks.every(function(t){ return b.dataset.hay.indexOf(t) >= 0; });
    b.hidden = !ok; if(ok) n++;
  });
  $('.libnone', root).hidden = n > 0;
}
function bindLib(p){
  $$('.lib', p).forEach(function(root){
    var st = libState[root.dataset.lib], q = $('[data-lq]', root); libFilter(root);
    q.addEventListener('input', function(){ st.q = q.value; libFilter(root); });
    root.addEventListener('click', function(e){
      var c = e.target.closest('[data-lg],[data-lt],[data-lh]'); if(!c) return;
      if(c.dataset.lg != null){ st.g = c.dataset.lg; $$('[data-lg]', root).forEach(function(x){ x.classList.toggle('on', x === c); }); }
      if(c.dataset.lt != null){ st.t = c.dataset.lt; $$('[data-lt]', root).forEach(function(x){ x.classList.toggle('on', x === c); }); }
      if(c.dataset.lh != null){ st.h = st.h === c.dataset.lh ? '' : c.dataset.lh; $$('[data-lh]', root).forEach(function(x){ x.classList.toggle('on', x.dataset.lh === st.h); }); }
      libFilter(root);
    });
  });
}
function isStarterCopy(copy){
  if(!copy || !copy.length) return true;
  var sets = [SM.COPY].concat(Object.keys(SM.COPYSETS || {}).map(function(k){ return SM.COPYSETS[k]; }));
  return copy.every(function(c, i){ return !c || sets.some(function(s){ return s[i % s.length][0] === c.h; }); });
}
function applyTemplate(t, opts){
  opts = opts || {}; var copy = opts.copy || captureCopy(), keep = nonGen();
  if(!opts.copy && isStarterCopy(copy)) copy = null;
  var b = SM.buildTemplate(t, S.n, S.W, S.H, copy, frameOpts());
  S.els = tag(b.els).concat(keep); S.bg = b.bg; S.templateId = t.id; S.layout = t.layout; S.sel = null; S.multi = [];
  SM.clearBgCache(); SM.ensureFonts(S.els).then(requestDraw); commit(); layoutStage(); renderProps(); syncToolbar(); if(opts.toast !== false) toast(t.name + ' applied');
}
function applyLayout(id){
  var t = tpl() || SM.TEMPLATES[0], t2 = Object.assign({}, t, {layout: id}); S.templateId = t.id;
  var copy = captureCopy(), keep = nonGen(), b = SM.buildTemplate(t2, S.n, S.W, S.H, copy, frameOpts());
  S.els = tag(b.els).concat(keep); S.layout = id; S.sel = null; S.multi = []; commit(); layoutStage(); renderProps(); syncToolbar();
}
/* Rebuild a scene for another size. Template based scenes are laid out again for the new shape. */
function retarget(src, z){
  var out = JSON.parse(JSON.stringify({W: src.W, H: src.H, n: src.n, bg: src.bg, els: src.els, shots: src.shots, templateId: src.templateId, layout: src.layout, frameType: src.frameType, frameColor: src.frameColor, model: src.model, slideBg: src.slideBg || {}}));
  var kx = z.w / src.W, ky = z.h / src.H, tab2 = z.id === 'ipad13', t = null;
  SM.TEMPLATES.forEach(function(x){ if(x.id === src.templateId) t = x; });
  function scaleEl(e){ e.x *= kx; e.y *= ky; if(e.w) e.w *= kx; if(e.h) e.h *= kx; if(e.size) e.size *= kx; if(e.subSize) e.subSize *= kx; return e; }
  if(t){
    var keep = out.els.filter(function(e){ return !e.gen; }).map(scaleEl), ft = out.frameType, md = out.model;
    if(tab2){ ft = 'ipad'; md = null; } else if(ft === 'ipad'){ ft = 'iphone'; md = null; }
    var b = SM.buildTemplate(Object.assign({}, t, {layout: src.layout}), src.n, z.w, z.h, copyOf(src), {frameType: ft, frameColor: out.frameColor, model: md});
    out.els = tag(b.els).concat(keep); out.frameType = ft; out.model = md;
  } else out.els = out.els.map(scaleEl);
  out.W = z.w; out.H = z.h; out.sizeId = z.id; return out;
}
function setSize(id){
  var z = null; SM.SIZES.forEach(function(s){ if(s.id === id) z = s; }); if(!z || id === S.sizeId) return;
  var r = retarget(S, z); ['W', 'H', 'els', 'frameType', 'model', 'sizeId'].forEach(function(k){ S[k] = r[k]; });
  S.sel = null; S.multi = []; SM.clearBgCache(); commit(); layoutStage(); renderProps(); syncToolbar();
}

/* slides */
function setCur(i){ S.cur = Math.max(0, Math.min(S.n - 1, i)); syncChips(); var x = S.cur * S.W * view.s, w = S.W * view.s; scroll.scrollTo({left: x - (scroll.clientWidth - w) / 2, behavior: 'smooth'}); requestDraw(); if(tab === 'bg') renderPanel(); }
function addSlideQuiet(){
  var t = tpl(), i = S.n; S.n++;
  if(t){ var cp = {h: SM.copyFor(t, i)[0], s: SM.copyFor(t, i)[1]}; S.els = S.els.concat(tag(SM.buildSlide(Object.assign({}, t, {layout: S.layout}), i, S.n, S.W, S.H, cp, frameOpts()))); }
  SM.clearBgCache(); layoutStage();
}
function addSlide(){ if(S.n >= 10){ toast('Maximum 10 slides'); return; } addSlideQuiet(); commit(); setCur(S.n - 1); }
function shiftBg(from, by){ var o = {}; Object.keys(S.slideBg).forEach(function(k){ k = +k; o[k >= from ? k + by : k] = S.slideBg[k]; }); S.slideBg = o; }
function dupSlide(){
  if(S.n >= 10){ toast('Maximum 10 slides'); return; }
  var k = S.cur, copy = []; S.els.forEach(function(e){ if(Math.floor(e.x / S.W) === k){ var c = JSON.parse(JSON.stringify(e)); c.id = SM.uid(); copy.push(c); } });
  S.els.forEach(function(e){ if(e.x >= (k + 1) * S.W) e.x += S.W; });
  copy.forEach(function(c){ c.x += S.W; if(c.slot != null) c.slot = Math.min(c.slot + 1, S.n); });
  var own = S.slideBg[k]; shiftBg(k + 1, 1); if(own) S.slideBg[k + 1] = JSON.parse(JSON.stringify(own));
  S.n++; S.els = S.els.concat(copy); SM.clearBgCache(); commit(); layoutStage(); setCur(k + 1);
}
function delSlide(){
  if(S.n <= 1){ toast('Keep at least one slide'); return; }
  var k = S.cur; S.els = S.els.filter(function(e){ return Math.floor(e.x / S.W) !== k; });
  S.els.forEach(function(e){ if(e.x >= (k + 1) * S.W) e.x -= S.W; }); delete S.slideBg[k]; shiftBg(k + 1, -1); S.n--; setSel(null); S.cur = Math.min(k, S.n - 1);
  SM.clearBgCache(); commit(); layoutStage(); renderProps();
}
function buildChips(){
  var h = ''; for(var i = 0; i < S.n; i++) h += '<button type="button" class="chip' + (i === S.cur ? ' on' : '') + '" data-i="' + i + '">' + (i + 1) + '</button>';
  $('#chips').innerHTML = h; $('#slideCount').textContent = S.n + (S.n === 1 ? ' slide' : ' slides');
}
function syncChips(){ $$('#chips .chip').forEach(function(c){ c.classList.toggle('on', +c.dataset.i === S.cur); }); }
$('#chips').addEventListener('click', function(e){ var b = e.target.closest('.chip'); if(b) setCur(+b.dataset.i); });

/* ---------- align + distribute ---------- */
function alignSel(mode){
  var els = selEls().filter(function(e){ return !e.locked; }); if(!els.length) return;
  var bb = els.map(bbox), ref;
  if(els.length === 1){ var k = slideOf(bb[0].cx); ref = {l: k * S.W, r: (k + 1) * S.W, t: 0, b: S.H}; }
  else ref = {l: Math.min.apply(null, bb.map(function(b){ return b.l; })), r: Math.max.apply(null, bb.map(function(b){ return b.r; })), t: Math.min.apply(null, bb.map(function(b){ return b.t; })), b: Math.max.apply(null, bb.map(function(b){ return b.b; }))};
  ref.cx = (ref.l + ref.r) / 2; ref.cy = (ref.t + ref.b) / 2;
  if(mode === 'dsH' || mode === 'dsV'){
    if(els.length < 3){ toast('Select 3 or more layers to distribute'); return; }
    var hor = mode === 'dsH', idx = els.map(function(e, i){ return i; }).sort(function(a, b){ return hor ? bb[a].cx - bb[b].cx : bb[a].cy - bb[b].cy; });
    var total = hor ? ref.r - ref.l : ref.b - ref.t, sum = 0; idx.forEach(function(i){ sum += hor ? bb[i].w : bb[i].h; });
    var gap = (total - sum) / (idx.length - 1), pos = hor ? ref.l : ref.t;
    idx.forEach(function(i){ var size = hor ? bb[i].w : bb[i].h, cur = hor ? bb[i].l : bb[i].t, d = pos - cur; if(hor) els[i].x += d; else els[i].y += d; pos += size + gap; });
  } else els.forEach(function(e, i){
    var b = bb[i], dx = 0, dy = 0;
    if(mode === 'l') dx = ref.l - b.l; else if(mode === 'c') dx = ref.cx - b.cx; else if(mode === 'r') dx = ref.r - b.r;
    else if(mode === 't') dy = ref.t - b.t; else if(mode === 'm') dy = ref.cy - b.cy; else if(mode === 'b') dy = ref.b - b.b;
    e.x += dx; e.y += dy;
  });
  commit(); requestDraw();
}

/* ---------- properties panel ---------- */
function rng(label, prop, min, max, step, val){ return '<label class="fld"><span>' + label + '</span><input type="range" data-p="' + prop + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output>' + Math.round(val * 100) / 100 + '</output></label>'; }
function col(label, prop, val){ return '<label class="fld col"><span>' + label + '</span><input type="color" data-p="' + prop + '" value="' + val + '"></label>'; }
function fontSelect(cur){ return SM.FONT_GROUPS.map(function(g){ return '<optgroup label="' + g.name + '">' + g.fonts.map(function(f){ return '<option' + (f === cur ? ' selected' : '') + '>' + f + '</option>'; }).join('') + '</optgroup>'; }).join(''); }
function hex(c){ c = String(c || '#ffffff'); if(/^#[0-9a-f]{6}$/i.test(c)) return c; if(/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map(function(x){ return x + x; }).join(''); var m = c.match(/\d+/g); if(m && m.length >= 3) return '#' + m.slice(0, 3).map(function(x){ return ('0' + (+x).toString(16)).slice(-2); }).join(''); return '#ffffff'; }
function modelSelect(el){
  var groups = {}, order = [];
  SM.DEVICES.forEach(function(d){ var g = d.platform === 'ios' ? (d.kind === 'tablet' ? 'iPad' : 'iPhone') : (/^pixel/.test(d.id) ? 'Google Pixel' : /^galaxy/.test(d.id) ? 'Samsung Galaxy' : 'Other Android'); if(!groups[g]){ groups[g] = []; order.push(g); } groups[g].push(d); });
  return '<option value="">Generic</option>' + order.map(function(g){ return '<optgroup label="' + g + '">' + groups[g].map(function(d){ return '<option value="' + d.id + '"' + (el.model === d.id ? ' selected' : '') + '>' + esc(d.label) + '</option>'; }).join('') + '</optgroup>'; }).join('');
}
var propsKey = '';
function alignRow(multi){
  var b = function(m, ic, t){ return '<button type="button" class="mini" data-al="' + m + '" title="' + t + '" aria-label="' + t + '">' + ICON[ic] + '</button>'; };
  var h = '<div class="fld wide"><span>' + (multi ? 'Align selected layers' : 'Align on slide') + '</span><div class="btn-row sm">' + b('l', 'alL', 'Align left') + b('c', 'alC', 'Align centre') + b('r', 'alR', 'Align right') + b('t', 'alT', 'Align top') + b('m', 'alM', 'Align middle') + b('b', 'alB', 'Align bottom');
  if(multi) h += '<span class="tb-sep"></span>' + b('dsH', 'dsH', 'Space evenly across') + b('dsV', 'dsV', 'Space evenly down');
  return h + '</div></div>';
}
function renderProps(soft){
  var el = selEl(), box = $('#props'), h = '', n = S.multi.length;
  if(!el){ box.innerHTML = '<div class="props-empty">' + ICON.sparkle + '<div><b>Nothing selected</b><span>Tap or click an element on a slide to edit it. Double-click text to type on the slide. Drag to move, corner dots to resize, top dot to rotate. Hold Shift to select more than one.</span></div></div>'; propsKey = ''; return; }
  var key = el.id + ':' + el.type + ':' + n;
  if(soft && key === propsKey){ $$('#props [data-p]').forEach(function(i){ var p = i.dataset.p, v = el[p]; if(v != null && i.type === 'range'){ i.value = v; var o = i.nextElementSibling; if(o) o.textContent = Math.round(v * 100) / 100; } }); return; }
  propsKey = key;
  var names = {device: 'Device', text: 'Text', shape: 'Shape', badge: 'Badge', image: 'Image', appicon: 'App icon'};
  h += '<div class="props-head"><b>' + (n > 1 ? n + ' layers selected' : names[el.type]) + '</b><div class="btn-row sm">' +
    '<button class="mini" data-act="front" title="Bring to front">' + ICON.front + '</button><button class="mini" data-act="back" title="Send to back">' + ICON.back + '</button>' +
    '<button class="mini" data-act="dup" title="Duplicate">' + ICON.copy + '</button><button class="mini danger" data-act="del" title="Delete">' + ICON.trash + '</button></div></div><div class="props-body">';
  h += alignRow(n > 1);
  if(n > 1){ box.innerHTML = h + '</div>'; return; }
  if(el.type === 'text'){
    h += '<label class="fld wide"><span>Headline (double-click it on the slide to type there)</span><textarea data-p="text" rows="2">' + esc(el.text) + '</textarea></label>';
    h += '<label class="fld wide"><span>Sub line</span><textarea data-p="sub" rows="2">' + esc(el.sub || '') + '</textarea></label>';
    h += rng('Size', 'size', 20, 260, 1, el.size) + rng('Width', 'w', 200, S.W * 2, 5, el.w);
    h += '<label class="fld"><span>Font</span><select data-p="font">' + fontSelect(el.font || 'Inter') + '</select></label>';
    h += '<label class="fld"><span>Weight</span><select data-p="weight">' + [400, 600, 700, 800].map(function(w){ return '<option value="' + w + '"' + (+el.weight === w ? ' selected' : '') + '>' + w + '</option>'; }).join('') + '</select></label>';
    h += col('Colour', 'color', hex(el.color)) + '<div class="fld"><span>Auto contrast</span><button type="button" class="btn btn-soft btn-sm" data-act="autocontrast">Match background</button></div>'; h += '<div class="fld"><span>Align</span><div class="seg">' + ['left', 'center', 'right'].map(function(a){ return '<button type="button" class="' + (el.align === a ? 'on' : '') + '" data-align="' + a + '">' + ICON['align_' + a[0]] + '</button>'; }).join('') + '</div></div>';
    h += '<label class="fld wide"><span>Highlight words (separate with commas)</span><input type="text" data-p="hl" value="' + esc(el.hl || '') + '" placeholder="free, fast"></label>' + col('Highlight colour', 'hlColor', hex(el.hlColor || '#FFD166'));
    h += '<label class="fld chk"><input type="checkbox" data-p="grad"' + (el.grad ? ' checked' : '') + '><span>Gradient text</span></label>' + col('Gradient from', 'gc1', hex(el.gc1 || '#573AFC')) + col('Gradient to', 'gc2', hex(el.gc2 || '#60A5FA'));
    h += '<label class="fld chk"><input type="checkbox" data-p="tshadow"' + (el.tshadow ? ' checked' : '') + '><span>Soft shadow</span></label>';
  } else if(el.type === 'badge'){
    h += '<label class="fld wide"><span>Text</span><input type="text" data-p="text" value="' + esc(el.text) + '"></label>' + rng('Size', 'size', 20, 120, 1, el.size) + col('From', 'c1', hex(el.c1)) + col('To', 'c2', hex(el.c2)) + col('Text', 'color', hex(el.color));
  } else if(el.type === 'shape'){
    h += '<label class="fld"><span>Shape</span><select data-p="shape">' + SM.SHAPES.map(function(s){ return '<option value="' + s.id + '"' + (s.id === el.shape ? ' selected' : '') + '>' + s.name + '</option>'; }).join('') + '</select></label>' + rng('Width', 'w', 40, S.W * 1.5, 5, el.w) + rng('Height', 'h', 40, S.W * 1.5, 5, el.h) + col('From', 'c1', hex(el.c1)) + col('To', 'c2', hex(el.c2));
  } else if(el.type === 'appicon'){
    h += rng('Size', 'w', 60, S.W, 2, el.w) + col('From', 'c1', hex(el.c1)) + col('To', 'c2', hex(el.c2)) + '<div class="fld wide"><span>Icon image</span><div class="btn-row sm"><button type="button" class="btn btn-soft btn-sm" data-act="icon">' + ICON.up + 'Upload your icon</button>' + (el.imgId ? '<button type="button" class="btn btn-outline btn-sm" data-act="clearicon">Use default</button>' : '') + '</div></div><label class="fld chk"><input type="checkbox" data-p="shadow"' + (el.shadow !== false ? ' checked' : '') + '><span>Shadow</span></label>';
  } else if(el.type === 'device'){
    var cf = SM.CUSTOM_FRAMES.map(function(f){ return '<option value="custom:' + f.id + '"' + (el.frame === 'custom:' + f.id ? ' selected' : '') + '>' + esc(f.name || f.id) + '</option>'; }).join('');
    var styles = SM.FRAME_TYPES.concat([{id: 'laptop', name: 'Laptop'}, {id: 'browser', name: 'Browser window'}]);
    h += '<label class="fld"><span>Style</span><select data-p="frame">' + styles.map(function(f){ return '<option value="' + f.id + '"' + (f.id === el.frame ? ' selected' : '') + '>' + f.name + '</option>'; }).join('') + cf + '</select></label>';
    if(el.frame !== 'laptop' && el.frame !== 'browser' && el.frame !== 'plain') h += '<label class="fld"><span>Model</span><select data-p="model">' + modelSelect(el) + '</select></label>';
    h += rng('Size', 'w', 100, S.W * 1.8, 5, el.w);
    var m = SM.modelOf(el), cols = m ? m.colors.map(function(n){ return {id: n, c: SM.DEVICE_COLORS[n] || '#1c1c1e'}; }) : SM.FRAME_COLORS;
    h += '<div class="fld wide"><span>Frame colour</span><div class="sw">' + cols.map(function(c){ return '<button type="button" class="swatch' + (el.color === c.c ? ' on' : '') + '" data-fc="' + c.c + '" style="background:' + c.c + '" aria-label="' + c.id + '"></button>'; }).join('') + '<input type="color" data-p="color" value="' + hex(el.color) + '" aria-label="Custom colour"></div></div>';
    if(el.frame !== 'laptop' && el.frame !== 'browser') h += '<div class="fld wide"><span>3D &amp; shadow presets</span><div class="btn-row sm">' +
      '<button type="button" class="btn btn-soft btn-sm" data-p3d="0,0,0">Flat</button>' +
      '<button type="button" class="btn btn-soft btn-sm" data-p3d="-22,8,-4">Hero Left</button>' +
      '<button type="button" class="btn btn-soft btn-sm" data-p3d="22,8,4">Hero Right</button>' +
      '<button type="button" class="btn btn-soft btn-sm" data-p3d="-14,18,-8">Floating</button></div></div>' +
      rng('3D turn', 'yaw', -60, 60, 1, el.yaw || 0) + rng('3D tilt', 'pitch', -45, 45, 1, el.pitch || 0);
    h += '<div class="fld wide"><span>Screenshot</span><div class="btn-row sm"><button type="button" class="btn btn-soft btn-sm" data-act="shot">' + ICON.up + 'Upload screenshot</button>' + (el.imgId || (el.slot != null && S.shots[el.slot]) ? '<button type="button" class="btn btn-outline btn-sm" data-act="clearshot">Remove</button>' : '') + '</div></div>';
    h += '<label class="fld chk"><input type="checkbox" data-p="shadow"' + (el.shadow !== false ? ' checked' : '') + '><span>Shadow</span></label>';
  } else if(el.type === 'image'){
    h += rng('Size', 'w', 60, S.W * 1.8, 5, el.w) + rng('Corners', 'radius', 0, .5, .01, el.radius || 0) + '<label class="fld chk"><input type="checkbox" data-p="shadow"' + (el.shadow ? ' checked' : '') + '><span>Shadow</span></label>';
    if(String(el.imgId).indexOf('g:') === 0){
      var bk = window.SMBrand ? SMBrand.get() : {c1: '#573AFC', c2: '#7C3AED', c3: '#60A5FA'};
      h += '<div class="fld wide"><span>Colour</span><div class="btn-row sm"><button type="button" class="btn btn-soft btn-sm" data-act="tint" data-c="' + bk.c1 + '"><i class="tdot" style="background:' + bk.c1 + '"></i>Brand 1</button><button type="button" class="btn btn-soft btn-sm" data-act="tint" data-c="' + bk.c2 + '"><i class="tdot" style="background:' + bk.c2 + '"></i>Brand 2</button><button type="button" class="btn btn-soft btn-sm" data-act="tint" data-c="' + bk.c3 + '"><i class="tdot" style="background:' + bk.c3 + '"></i>Brand 3</button>' + (el.tint ? '<button type="button" class="btn btn-outline btn-sm" data-act="tint" data-c="">Original</button>' : '') + '</div></div>' +
        '<div class="fld wide"><span>Brand colour on every sticker</span><div class="btn-row sm"><button type="button" class="btn btn-soft btn-sm" data-act="tintall">Match my brand</button></div></div>';
    }
  }
  h += rng('Rotate', 'rot', -180, 180, 1, el.rot) + rng('Opacity', 'op', .1, 1, .01, el.op == null ? 1 : el.op);
  box.innerHTML = h + '</div>';
}
var NUM = {size: 1, w: 1, h: 1, rot: 1, op: 1, radius: 1, weight: 1, subSize: 1, yaw: 1, pitch: 1};
$('#props').addEventListener('input', function(e){
  var t = e.target, p = t.dataset.p, el = selEl(); if(!p || !el) return;
  var v = t.type === 'checkbox' ? t.checked : NUM[p] ? parseFloat(t.value) : t.value;
  if(p === 'model'){ el.model = v || null; if(v){ var m = SM.modelOf(el); if(m){ el.frame = m.platform === 'android' ? 'android' : m.kind === 'tablet' ? 'ipad' : 'iphone'; var cc = SM.DEVICE_COLORS[m.color]; if(cc && !S.frameColor) el.color = cc; } } renderProps(); requestDraw(); return; }
  el[p] = v; if(p === 'size' && el.type === 'text' && el.subSize) el.subSize = v * .46;
  if(t.type === 'range'){ var o = t.nextElementSibling; if(o) o.textContent = Math.round(v * 100) / 100; }
  if(p === 'frame'){ if(el.frame === 'laptop' && !el.color) el.color = '#2a2a30'; if(el.model && (el.frame === 'laptop' || el.frame === 'browser' || el.frame === 'plain')) el.model = null; renderProps(); }
  if(p === 'shape') renderProps();
  if(p === 'font' || p === 'text' || p === 'sub') SM.ensureFonts([el]).then(requestDraw);
  requestDraw();
});
$('#props').addEventListener('change', function(){ commit(); });
$('#props').addEventListener('click', function(e){
  var el = selEl(), b = e.target.closest('button'); if(!b || !el) return;
  if(b.dataset.al){ alignSel(b.dataset.al); renderProps(); return; }
  if(b.dataset.align){ el.align = b.dataset.align; commit(); renderProps(); requestDraw(); return; }
  if(b.dataset.fc){ el.color = b.dataset.fc; commit(); renderProps(); requestDraw(); return; }
  if(b.dataset.p3d){ var pv = b.dataset.p3d.split(',').map(Number); el.yaw = pv[0]; el.pitch = pv[1]; el.rot = pv[2]; el.shadow = true; commit(); renderProps(); requestDraw(); return; }
  var a = b.dataset.act;
  if(a === 'del') delSel(); else if(a === 'dup') dupSel();
  else if(a === 'front'){ selEls().forEach(function(x){ S.els.splice(S.els.indexOf(x), 1); S.els.push(x); }); commit(); requestDraw(); }
  else if(a === 'back'){ selEls().reverse().forEach(function(x){ S.els.splice(S.els.indexOf(x), 1); S.els.unshift(x); }); commit(); requestDraw(); }
  else if(a === 'shot'){ pickFiles(false, function(r){ if(r[0]){ el.imgId = r[0].id; commit(); renderProps(); requestDraw(); } }); }
  else if(a === 'clearshot'){ el.imgId = null; if(el.slot != null) S.shots[el.slot] = null; commit(); renderProps(); requestDraw(); }
  else if(a === 'icon'){ pickFiles(false, function(r){ if(r[0]){ el.imgId = r[0].id; commit(); renderProps(); requestDraw(); } }); }
  else if(a === 'clearicon'){ el.imgId = null; commit(); renderProps(); requestDraw(); }
  else if(a === 'tint'){ el.tint = b.dataset.c || null; commit(); renderProps(); requestDraw(); }
  else if(a === 'tintall'){ if(window.SMBrand) SMBrand.tintStickers(); }
  else if(a === 'autocontrast'){
    var sp = S.slideBg[slideOf(el.x)], bg = sp || S.bg, cHex = null;
    if(bg && bg.c1) cHex = bg.c1;
    else if(bg && bg.img && SM.IMGS[bg.img]){ var av = SM.avgColor(SM.IMGS[bg.img]); cHex = av ? '#' + ((1 << 24) + (av[0] << 16) + (av[1] << 8) + av[2]).toString(16).slice(1) : null; }
    else { var pal = SM.PALS[(bg && bg.pal != null) ? bg.pal : S.bg.pal] || SM.PALS[0]; cHex = pal.bg[0]; }
    var ch = hex(cHex || '#2563EB').replace('#', ''), r = parseInt(ch.substr(0, 2), 16), g = parseInt(ch.substr(2, 2), 16), bl = parseInt(ch.substr(4, 2), 16);
    var lum = (0.299 * r + 0.587 * g + 0.114 * bl) / 255;
    el.color = lum > 0.58 ? '#0F2347' : '#FFFFFF';
    commit(); renderProps(); requestDraw(); toast('Text colour matched to background');
  }
});
function delSel(){ var ids = S.multi.length ? S.multi.slice() : (S.sel ? [S.sel] : []); if(!ids.length) return; S.els = S.els.filter(function(e){ return ids.indexOf(e.id) < 0; }); setSel(null); commit(); renderProps(); requestDraw(); }
function dupSel(){
  var els = selEls(); if(!els.length) return; var ids = [];
  els.forEach(function(el){ var c = JSON.parse(JSON.stringify(el)); c.id = SM.uid(); c.x += S.W * .04; c.y += S.W * .04; c.gen = false; c.slot = null; c.locked = false; S.els.push(c); ids.push(c.id); });
  S.multi = ids; S.sel = ids[ids.length - 1]; commit(); renderProps(); requestDraw();
}

/* ---------- files ---------- */
function pickFiles(multi, cb){
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = !!multi;
  inp.onchange = function(){ Promise.all(Array.prototype.map.call(inp.files, loadFile)).then(function(r){ cb(r.filter(Boolean)); }); };
  inp.click();
}
function addShots(list){
  if(!list.length) return; list.forEach(function(r){ var k = S.shots.indexOf(null); if(k < 0 || k >= S.n){ S.shots.push(r.id); } else S.shots[k] = r.id; });
  S.shots = S.shots.filter(function(x, i){ return x || i < S.n; });
  var need = Math.min(10, S.shots.filter(Boolean).length); while(S.n < need) addSlideQuiet(); commit(); renderShots(); requestDraw(); toast(list.length + (list.length > 1 ? ' screenshots added' : ' screenshot added'));
}
scroll.addEventListener('dragover', function(e){ e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; scroll.classList.add('dropping'); });
scroll.addEventListener('dragleave', function(){ scroll.classList.remove('dropping'); });
scroll.addEventListener('drop', function(e){
  e.preventDefault(); scroll.classList.remove('dropping'); var p = pt(e);
  var data = e.dataTransfer.getData('text/sm'), shot = e.dataTransfer.getData('text/sm-shot');
  if(shot){ var h = hitEl(p[0], p[1]); if(h && h.type === 'device'){ h.imgId = shot; setSel(h.id); commit(); renderProps(); requestDraw(); } else addElement('phone', {imgId: shot}, p[0], p[1]); return; }
  if(data){ try{ var o = JSON.parse(data); if(o.kind === 'image'){ pickFiles(false, function(r){ if(r[0]) addElement('image', {imgId: r[0].id}, p[0], p[1]); }); } else addElement(o.kind, o, p[0], p[1]); }catch(err){} return; }
  var files = Array.prototype.filter.call(e.dataTransfer.files || [], function(f){ return /^image\//.test(f.type); });
  if(files.length){ Promise.all(files.map(loadFile)).then(function(r){ r = r.filter(Boolean); var h = hitEl(p[0], p[1]); if(h && h.type === 'device' && r.length === 1){ h.imgId = r[0].id; setSel(h.id); commit(); renderProps(); requestDraw(); } else if(S.els.some(function(x){ return x.type === 'device'; })){ addShots(r); } else addElement('phone', {imgId: r[0].id}, p[0], p[1]); }); }
});

/* ---------- background helpers ---------- */
var bgScope = 'all';
function slideSpec(){ return S.slideBg[S.cur] || null; }
function setBgSpec(spec){ if(bgScope === 'all'){ S.bg = spec; SM.clearBgCache(); } else { S.slideBg[S.cur] = spec; } commit(); renderPanel(); requestDraw(); }
function useImageBg(id){ if(bgScope === 'all') setBgSpec({a: 'mesh', b: 'none', pal: S.bg.pal, seed: S.bg.seed, img: id, imgKey: id}); else setBgSpec({type: 'img', img: id}); }

/* ---------- left panel ---------- */
var TABS = [{id: 'tpl', name: 'Templates', i: 'template'}, {id: 'lay', name: 'Layout', i: 'layout'}, {id: 'els', name: 'Elements', i: 'elements'}, {id: 'bg', name: 'Background', i: 'bg'}, {id: 'ph', name: 'Photos', i: 'photo'}, {id: 'layers', name: 'Layers', i: 'layers'}];
var tab = 'tpl', catSel = 'All';
function buildTabs(){ $('#tabs').innerHTML = TABS.map(function(t){ return '<button type="button" role="tab" class="tab' + (t.id === tab ? ' on' : '') + '" data-t="' + t.id + '">' + ICON[t.i] + '<span>' + t.name + '</span></button>'; }).join(''); }
function setTab(t){ tab = t; buildTabs(); renderPanel(); }
$('#tabs').addEventListener('click', function(e){ var b = e.target.closest('.tab'); if(b) setTab(b.dataset.t); });
function thumb(t, h){ var c = document.createElement('canvas'); c.height = h; c.width = Math.round(h * 1290 / 2796 * 3); SM.previewTemplate(c, t, 3); return c; }
function layerName(e){
  if(e.type === 'text') return (e.text || 'Text').replace(/\s+/g, ' ').slice(0, 26);
  if(e.type === 'device'){ var m = SM.modelOf(e); return (m ? m.label : e.frame === 'laptop' ? 'Laptop' : e.frame === 'browser' ? 'Browser' : e.frame === 'ipad' ? 'Tablet' : e.frame === 'android' ? 'Android phone' : e.frame === 'plain' ? 'Screen' : 'iPhone') + ' - slide ' + (slideOf(e.x) + 1); }
  if(e.type === 'badge') return 'Badge: ' + e.text; if(e.type === 'shape') return 'Shape: ' + e.shape; if(e.type === 'appicon') return 'App icon'; return 'Image';
}
function layerIcon(e){ return e.type === 'text' ? ICON.text : e.type === 'device' ? (e.frame === 'laptop' ? ICON.laptop : e.frame === 'browser' ? ICON.browser : e.frame === 'ipad' ? ICON.tablet : ICON.phone) : e.type === 'badge' ? ICON.badge : e.type === 'shape' ? (ICON[e.shape] || ICON.circle) : e.type === 'appicon' ? ICON.appicon : ICON.image; }
function renderPanel(){ renderPanelBase(); bindLib($('#panelBody')); }
function renderPanelBase(){
  var p = $('#panelBody'); p.className = 'panel-body tab-' + tab;
  if(tab === 'tpl'){
    var chipH = function(c){ return '<button type="button" class="chip sm' + (c === catSel ? ' on' : '') + '" data-cat="' + c + '">' + c + '</button>'; };
    p.innerHTML = '<label class="search" style="max-width:none;margin-bottom:12px">' + ICON.zin + '<input type="search" id="tplSearch" placeholder="Search 635+ templates (e.g. Finance, 3D, Blue)..." aria-label="Search templates"></label>' +
      '<div class="cats compact"><span class="catlbl">Style</span>' + SM.CATS.slice(0, 8).map(chipH).join('') + '<span class="catlbl">App type</span>' + (SM.GROUPS || []).map(chipH).join('') + '</div><div class="tgrid" id="tgrid"></div>';
    var g = $('#tgrid'), io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ var b = e.target; if(!b._p){ b._p = 1; b.insertBefore(thumb(b._t, 150), b.firstChild); } io.unobserve(b); } });
    }, {root: p, rootMargin: '220px'}) : null;
    SM.TEMPLATES.filter(function(t){ return SM.inCat(t, catSel); }).forEach(function(t){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tcard' + (t.id === S.templateId ? ' on' : ''); b.dataset.id = t.id; b._t = t;
      b.dataset.hay = (t.name + ' ' + t.cat + ' ' + t.group + ' ' + t.layout).toLowerCase();
      if(!io) b.appendChild(thumb(t, 150)); else { var ph = document.createElement('div'); ph.style.cssText = 'width:100%;aspect-ratio:1.38/1;border-radius:12px;background:var(--canvas-deep)'; b.appendChild(ph); }
      var s = document.createElement('span'); s.textContent = t.name; b.appendChild(s); g.appendChild(b);
      if(io) io.observe(b);
    });
    var ts = $('#tplSearch'); if(ts) ts.addEventListener('input', function(){
      var q = ts.value.trim().toLowerCase();
      $$('.tcard', g).forEach(function(b){ b.style.display = !q || b.dataset.hay.indexOf(q) >= 0 ? '' : 'none'; });
    });
    if(io) io = null;
  } else if(tab === 'lay'){
    p.innerHTML = '<p class="hint">Change how headline and device sit on every slide. Your text and screenshots stay.</p><div class="lgrid">' + SM.LAYOUTS.map(function(l){ return '<button type="button" class="lcard' + (l.id === S.layout ? ' on' : '') + '" data-l="' + l.id + '"><canvas width="150" height="110"></canvas><span>' + l.name + '</span></button>'; }).join('') + '</div>';
    $$('.lcard canvas', p).forEach(function(c, i){ var t = Object.assign({}, tpl() || SM.TEMPLATES[0], {layout: SM.LAYOUTS[i].id}); c.height = 110; c.width = Math.round(110 * 1290 / 2796 * 3); SM.previewTemplate(c, t, 3); });
  } else if(tab === 'els'){
    var it = function(kind, label, icon, extra, gid){ return '<button type="button" class="pitem" draggable="true" data-kind="' + kind + '"' + (extra ? ' data-shape="' + extra + '"' : '') + (gid ? ' data-gid="' + gid + '"' : '') + '>' + ICON[icon] + '<span>' + label + '</span></button>'; };
    var gr = SM.GRAPHICS.length ? libUI('gfx', SM.GRAPHICS, function(g){ return '<button type="button" class="pitem gfx" draggable="true" data-kind="graphic" data-gid="' + esc(g.id) + '" data-hay="' + esc(g.hay) + '" data-group="' + esc(g.group) + '" data-type="' + g.type + '"><img src="assets/graphics/' + esc(g.src) + '" alt="' + esc(g.name || g.id) + '" loading="lazy"><span>' + esc(g.name || g.id) + '</span></button>'; }, {types: [['all', 'All'], ['sticker', 'Stickers'], ['element', 'Elements']], grid: 'pgrid'}) : '';
    p.innerHTML = '<p class="hint">Drag an item onto a slide, or tap it to add it to the current slide. Double-click text on a slide to type on it.</p><div class="sub-title">Devices</div><div class="pgrid">' +
      it('phone', 'iPhone', 'phone') + it('android', 'Android', 'android') + it('tablet', 'Tablet', 'tablet') + it('3d', '3D phone', 'cube3d') + it('duophone', '2-Phone hero', 'phone') + it('laptop', 'Laptop', 'laptop') + it('browser', 'Browser', 'browser') +
      '</div><div class="sub-title" style="margin-top:18px">Text and images</div><div class="pgrid">' + it('headline', 'Headline', 'title') + it('text', 'Text', 'text') + it('badge', 'Badge', 'badge') + it('image', 'Image', 'image') + it('appicon', 'App icon', 'appicon') +
      '</div><div class="sub-title" style="margin-top:18px">Shapes</div><div class="pgrid">' + SM.SHAPES.map(function(s){ return it('shape', s.name, s.id, s.id); }).join('') + '</div>' +
      (gr ? '<div class="sub-title" style="margin-top:18px">Stickers and elements</div>' + gr : '');
  } else if(tab === 'bg'){
    var own = slideSpec(), isSlide = bgScope === 'slide', palIdx = isSlide ? (own && own.pal != null ? own.pal : S.bg.pal) : S.bg.pal, curA = isSlide ? (own && own.type === 'pat' ? own.a : null) : (!S.bg.img ? S.bg.a : null);
    var scopeUI = '<div class="seg wide-seg"><button type="button" class="' + (!isSlide ? 'on' : '') + '" data-scope="all">All slides (flow)</button><button type="button" class="' + (isSlide ? 'on' : '') + '" data-scope="slide">Slide ' + (S.cur + 1) + ' only</button></div>';
    var pals = SM.PALS.map(function(pl, i){ return '<button type="button" class="pal' + (i === palIdx ? ' on' : '') + '" data-pal="' + i + '" title="' + pl.name + '" style="background:linear-gradient(135deg,' + pl.bg.join(',') + ')"></button>'; }).join('');
    var pats = SM.BGS.map(function(b){ return '<button type="button" class="bgc' + (curA === b.id ? ' on' : '') + '" data-a="' + b.id + '"><canvas width="120" height="80" data-id="' + b.id + '"></canvas><span>' + b.name + '</span></button>'; }).join('');
    var flow = '<option value="none">Same pattern on all slides</option>' + SM.BGS.map(function(b){ return '<option value="' + b.id + '"' + (S.bg.b === b.id ? ' selected' : '') + '>Flows into ' + b.name + '</option>'; }).join('');
    var cb = SM.CUSTOM_BGS.length ? '<div class="sub-title" style="margin-top:18px">Picture backgrounds</div>' + libUI('bgl', SM.CUSTOM_BGS, function(b, i){ return '<button type="button" class="bgc" data-cbg="' + i + '" data-hay="' + esc(b.hay) + '" data-group="' + esc(b.group) + '" data-hue="' + b.hue + '"><img src="assets/backgrounds/' + esc(b.src) + '" alt="' + esc(b.name || b.id) + '" loading="lazy"><span>' + esc(b.name || b.id) + '</span></button>'; }, {hues: true, grid: 'bggrid'}) : '';
    var sol = own && own.type === 'solid' ? own.c1 : '#ffffff', g1 = own && own.type === 'grad' ? own.c1 : '#573AFC', g2 = own && own.type === 'grad' ? own.c2 : '#60A5FA', ga = own && own.type === 'grad' ? own.angle : 90;
    var colourUI = '<div class="sub-title" style="margin-top:18px">Plain colour or gradient</div><div class="colrow"><label class="fld col"><span>Solid</span><input type="color" id="bgSolid" value="' + hex(isSlide ? sol : '#ffffff') + '"></label>' +
      '<label class="fld col"><span>From</span><input type="color" id="bgG1" value="' + hex(g1) + '"></label><label class="fld col"><span>To</span><input type="color" id="bgG2" value="' + hex(g2) + '"></label>' +
      '<label class="fld"><span>Angle</span><input type="range" id="bgGA" min="0" max="360" step="5" value="' + ga + '"></label></div><div class="btn-row"><button type="button" class="btn btn-soft btn-sm" id="bgSolidGo">Use solid</button><button type="button" class="btn btn-soft btn-sm" id="bgGradGo">Use gradient</button></div>';
    var curBgObj = isSlide ? (own || {}) : S.bg;
    var fxUI = '<div class="sub-title" style="margin-top:16px">Effects (Blur &amp; Film grain)</div><div class="colrow">' +
      '<label class="fld"><span>Blur</span><input type="range" id="bgBlur" min="0" max="30" step="1" value="' + (curBgObj.blur || 0) + '"><output>' + (curBgObj.blur || 0) + '</output></label>' +
      '<label class="fld"><span>Grain</span><input type="range" id="bgGrain" min="0" max="100" step="5" value="' + (curBgObj.grain || 0) + '"><output>' + (curBgObj.grain || 0) + '</output></label></div>';
    p.innerHTML = scopeUI + (isSlide ? '<p class="hint" style="margin-top:12px">This slide gets its own background. The other slides keep the flowing one.' + (own ? '</p><button type="button" class="btn btn-outline btn-sm" id="bgReset">Back to flowing background</button>' : '</p>') : '') +
      '<div class="sub-title" style="margin-top:16px">Colours</div><div class="pals">' + pals + '</div><div class="sub-title" style="margin-top:18px">Pattern</div><div class="bggrid">' + pats + '</div>' +
      (isSlide ? '' : '<label class="fld wide" style="margin-top:16px"><span>One pattern flows into another</span><select id="bgFlow">' + flow + '</select></label>') +
      '<div class="btn-row" style="margin-top:12px"><button type="button" class="btn btn-soft btn-sm" id="bgShuffle">' + ICON.shuffle + 'Shuffle</button><button type="button" class="btn btn-outline btn-sm" id="bgUpload">' + ICON.up + 'Upload background</button></div>' + fxUI + colourUI + cb;
    $$('.bgc canvas', p).forEach(function(c){ var k = 80 / 2796, bm = SM.bgBitmap({a: c.dataset.id, b: 'none', pal: palIdx, seed: S.bg.seed}, 3 * 1290, 2796, 1290, {x0: 0, w: 3 * 1290}, k); c.getContext('2d').drawImage(bm, 0, 0, 120, 80); });
  } else if(tab === 'ph'){
    var ft = SM.FRAME_TYPES.filter(function(f){ return f.id !== 'plain' || true; }).map(function(f){ return '<button type="button" class="chip' + (f.id === S.frameType ? ' on' : '') + '" data-ft="' + f.id + '">' + f.name + '</button>'; }).join('') + SM.CUSTOM_FRAMES.map(function(f){ return '<button type="button" class="chip' + ('custom:' + f.id === S.frameType ? ' on' : '') + '" data-ft="custom:' + f.id + '">' + esc(f.name || f.id) + '</button>'; }).join('');
    var m = S.model ? SM.modelOf({model: S.model}) : null, cols = m ? m.colors.map(function(n){ return {id: n, c: SM.DEVICE_COLORS[n] || '#1c1c1e'}; }) : SM.FRAME_COLORS;
    var fcs = cols.map(function(c){ return '<button type="button" class="swatch' + (S.frameColor === c.c ? ' on' : '') + '" data-fcall="' + c.c + '" style="background:' + c.c + '" aria-label="' + c.id + '"></button>'; }).join('');
    p.innerHTML = '<div class="drop" id="dropZone">' + ICON.photo + '<b>Drop your screenshots here</b><span>or tap to choose. One screenshot per slide, in order.</span><button type="button" class="btn btn-primary btn-sm" id="shotPick">' + ICON.up + 'Choose screenshots</button></div><div class="shots" id="shots"></div>' +
      '<div class="sub-title" style="margin-top:18px">Frame style for all devices (' + (SM.FRAME_TYPES.length + SM.CUSTOM_FRAMES.length) + ')</div>' +
      '<label class="search" style="max-width:none;margin-bottom:10px;height:38px">' + ICON.zin + '<input type="search" id="frameSearch" placeholder="Filter frames (Pixel, iPhone, iPad, Mac, Watch)..." aria-label="Filter frames"></label>' +
      '<div class="cats" id="frameChips">' + ft + '</div>' +
      '<label class="fld wide" style="margin-top:12px"><span>Device model (' + SM.DEVICES.length + ' phones and tablets)</span><select id="modelAll">' + modelSelect({model: S.model}) + '</select></label><div class="sw" style="margin-top:10px">' + fcs + '</div>';
    var fs = $('#frameSearch'); if(fs) fs.addEventListener('input', function(){
      var q = fs.value.trim().toLowerCase();
      $$('#frameChips .chip').forEach(function(c){ c.style.display = !q || c.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none'; });
    });
    renderShots();
  } else if(tab === 'layers'){
    var rows = S.els.map(function(e, i){ return {e: e, i: i}; }).reverse().map(function(o){ var e = o.e; return '<div class="lrow' + (S.multi.indexOf(e.id) >= 0 ? ' on' : '') + (e.hidden ? ' off' : '') + '" draggable="true" data-id="' + e.id + '"><button type="button" class="lsel" data-lsel="' + e.id + '">' + layerIcon(e) + '<span>' + esc(layerName(e)) + '</span></button><button type="button" class="mini s" data-lact="up" data-id="' + e.id + '" title="Move up">' + ICON.up + '</button><button type="button" class="mini s" data-lact="down" data-id="' + e.id + '" title="Move down"><span style="display:flex;transform:scaleY(-1)">' + ICON.up + '</span></button><button type="button" class="mini s" data-lact="hide" data-id="' + e.id + '" title="Show or hide">' + (e.hidden ? ICON.eyeoff : ICON.eye) + '</button><button type="button" class="mini s" data-lact="lock" data-id="' + e.id + '" title="Lock or unlock">' + (e.locked ? ICON.lock : ICON.unlock) + '</button></div>'; }).join('');
    p.innerHTML = '<p class="hint">Top of the list is in front. Drag a row to reorder, or use the arrows. Hidden layers are not exported. Locked layers cannot be moved on the slide.</p><div class="btn-row" style="margin-bottom:12px"><button type="button" class="btn btn-soft btn-sm" id="lSlide">Select all on slide ' + (S.cur + 1) + '</button><button type="button" class="btn btn-outline btn-sm" id="lNone">Select none</button></div><div class="lrows" id="lrows">' + (rows || '<p class="hint">No layers yet. Add something from the Elements tab.</p>') + '</div>';
  }
}
function renderShots(){
  var box = $('#shots'); if(!box) return; var h = '';
  S.shots.forEach(function(id, i){ if(!id || !SM.IMGS[id]) return; h += '<div class="shot" draggable="true" data-id="' + id + '"><img src="' + (SM.IMGS[id]._src || '') + '" alt="Screenshot ' + (i + 1) + '"><b>' + (i + 1) + '</b><button type="button" data-rm="' + i + '" aria-label="Remove">' + ICON.close + '</button></div>'; });
  box.innerHTML = h || '<p class="hint">No screenshots yet. Templates show a sample app screen until you add yours.</p>';
}
function applyModelAll(id){
  S.model = id || null; var m = id ? SM.modelOf({model: id}) : null;
  S.els.forEach(function(el){ if(el.type !== 'device' || el.frame === 'laptop' || el.frame === 'browser') return; el.model = id || null; if(m) el.frame = m.platform === 'android' ? 'android' : m.kind === 'tablet' ? 'ipad' : 'iphone'; });
  if(m && !S.frameColor){ var cc = SM.DEVICE_COLORS[m.color]; if(cc) S.els.forEach(function(el){ if(el.type === 'device' && el.frame !== 'laptop' && el.frame !== 'browser') el.color = cc; }); }
  commit(); renderPanel(); renderProps(); requestDraw();
}
$('#panelBody').addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return;
  if(b.dataset.cat){ catSel = b.dataset.cat; renderPanel(); return; }
  if(b.classList.contains('tcard')){ SM.TEMPLATES.forEach(function(t){ if(t.id === b.dataset.id) applyTemplate(t); }); $$('.tcard').forEach(function(x){ x.classList.toggle('on', x === b); }); return; }
  if(b.dataset.l){ applyLayout(b.dataset.l); renderPanel(); return; }
  if(b.classList.contains('pitem')){ var o = {kind: b.dataset.kind, shape: b.dataset.shape, gid: b.dataset.gid}; if(o.kind === 'image') pickFiles(false, function(r){ if(r[0]) addElement('image', {imgId: r[0].id}); }); else addElement(o.kind, o); return; }
  if(b.dataset.scope){ bgScope = b.dataset.scope; renderPanel(); return; }
  if(b.dataset.pal != null){ var pi = +b.dataset.pal; if(bgScope === 'all'){ S.bg.pal = pi; S.bg.img = null; SM.clearBgCache(); commit(); renderPanel(); requestDraw(); } else { var cs = slideSpec(); setBgSpec({type: 'pat', a: cs && cs.type === 'pat' ? cs.a : 'mesh', pal: pi, seed: cs && cs.seed || S.bg.seed}); } return; }
  if(b.dataset.a){ if(bgScope === 'all'){ S.bg.a = b.dataset.a; S.bg.img = null; if(S.bg.b === S.bg.a) S.bg.b = 'none'; SM.clearBgCache(); commit(); renderPanel(); requestDraw(); } else { var c2 = slideSpec(); setBgSpec({type: 'pat', a: b.dataset.a, pal: c2 && c2.pal != null ? c2.pal : S.bg.pal, seed: c2 && c2.seed || S.bg.seed}); } return; }
  if(b.id === 'bgShuffle'){ var sd = Math.floor(Math.random() * 9999) + 1; if(bgScope === 'all'){ S.bg.seed = sd; SM.clearBgCache(); commit(); renderPanel(); requestDraw(); } else { var c3 = slideSpec(); setBgSpec({type: 'pat', a: c3 && c3.type === 'pat' ? c3.a : 'mesh', pal: c3 && c3.pal != null ? c3.pal : S.bg.pal, seed: sd}); } return; }
  if(b.id === 'bgReset'){ delete S.slideBg[S.cur]; commit(); renderPanel(); requestDraw(); return; }
  if(b.id === 'bgSolidGo'){ setBgSpecScoped({type: 'solid', c1: $('#bgSolid').value}); return; }
  if(b.id === 'bgGradGo'){ setBgSpecScoped({type: 'grad', c1: $('#bgG1').value, c2: $('#bgG2').value, angle: +$('#bgGA').value}); return; }
  if(b.id === 'bgUpload'){ pickFiles(false, function(r){ if(r[0]) useImageBg(r[0].id); }); return; }
  if(b.dataset.cbg != null){ var cbg = SM.CUSTOM_BGS[+b.dataset.cbg], id = 'cbg:' + cbg.id; SM.loadRepoImage(id, 'assets/backgrounds/' + cbg.src).then(function(im){ if(!im){ toast('Could not load that background'); return; } useImageBg(id); }); return; }
  if(b.id === 'shotPick'){ pickFiles(true, addShots); return; }
  if(b.dataset.rm != null){ S.shots[+b.dataset.rm] = null; commit(); renderShots(); requestDraw(); return; }
  if(b.dataset.ft){ S.frameType = b.dataset.ft; S.els.forEach(function(el){ if(el.type === 'device' && el.frame !== 'laptop' && el.frame !== 'browser'){ el.frame = S.frameType; if(S.frameType === 'plain' || S.frameType.indexOf('custom:') === 0 || S.frameType === 'ipad') el.model = null; } }); if(S.frameType === 'plain' || S.frameType === 'ipad') S.model = null; commit(); renderPanel(); renderProps(); requestDraw(); return; }
  if(b.dataset.fcall){ S.frameColor = b.dataset.fcall; S.els.forEach(function(el){ if(el.type === 'device' && el.frame !== 'browser') el.color = S.frameColor; }); commit(); renderPanel(); renderProps(); requestDraw(); return; }
  if(b.id === 'lSlide'){ var ids = S.els.filter(function(x){ return Math.floor(x.x / S.W) === S.cur && !x.hidden; }).map(function(x){ return x.id; }); S.multi = ids; S.sel = ids[ids.length - 1] || null; renderPanel(); renderProps(); requestDraw(); return; }
  if(b.id === 'lNone'){ setSel(null); renderPanel(); renderProps(); requestDraw(); return; }
  if(b.dataset.lsel){ var add = UI.multi || e.shiftKey; setSel(b.dataset.lsel, add); var le = byId(b.dataset.lsel); if(le) S.cur = slideOf(le.x); renderPanel(); renderProps(); syncChips(); requestDraw(); return; }
  if(b.dataset.lact){
    var el = byId(b.dataset.id); if(!el) return; var i = S.els.indexOf(el), a = b.dataset.lact;
    if(a === 'up' && i < S.els.length - 1){ S.els.splice(i, 1); S.els.splice(i + 1, 0, el); }
    else if(a === 'down' && i > 0){ S.els.splice(i, 1); S.els.splice(i - 1, 0, el); }
    else if(a === 'hide') el.hidden = !el.hidden; else if(a === 'lock') el.locked = !el.locked;
    commit(); renderPanel(); requestDraw();
  }
});
function setBgSpecScoped(spec){ if(bgScope === 'slide') setBgSpec(spec); else { toast('Switch to "Slide only" to give one slide a plain colour or gradient'); bgScope = 'slide'; setBgSpec(spec); } }
$('#panelBody').addEventListener('change', function(e){
  if(e.target.id === 'bgFlow'){ S.bg.b = e.target.value; if(S.bg.b === S.bg.a) S.bg.b = 'none'; SM.clearBgCache(); commit(); requestDraw(); }
  else if(e.target.id === 'modelAll') applyModelAll(e.target.value);
});
/* layer rows: drag to reorder */
var layerDrag = null;
$('#panelBody').addEventListener('dragstart', function(e){
  var row = e.target.closest('.lrow'), it = e.target.closest('.pitem'), sh = e.target.closest('.shot');
  if(row){ layerDrag = row.dataset.id; e.dataTransfer.setData('text/plain', 'layer'); e.dataTransfer.effectAllowed = 'move'; return; }
  if(it){ e.dataTransfer.setData('text/sm', JSON.stringify({kind: it.dataset.kind, shape: it.dataset.shape, gid: it.dataset.gid})); e.dataTransfer.effectAllowed = 'copy'; }
  else if(sh){ e.dataTransfer.setData('text/sm-shot', sh.dataset.id); e.dataTransfer.effectAllowed = 'copy'; }
});
$('#panelBody').addEventListener('dragover', function(e){ var d = e.target.closest('#dropZone'), row = e.target.closest('.lrow'); if(d){ e.preventDefault(); d.classList.add('over'); } if(row && layerDrag){ e.preventDefault(); row.classList.add('dragover'); } });
$('#panelBody').addEventListener('dragleave', function(e){ var d = e.target.closest('#dropZone'), row = e.target.closest('.lrow'); if(d) d.classList.remove('over'); if(row) row.classList.remove('dragover'); });
$('#panelBody').addEventListener('drop', function(e){
  var d = e.target.closest('#dropZone'), row = e.target.closest('.lrow');
  if(row && layerDrag){ e.preventDefault(); var from = byId(layerDrag), to = byId(row.dataset.id); layerDrag = null; if(from && to && from !== to){ S.els.splice(S.els.indexOf(from), 1); S.els.splice(S.els.indexOf(to) + 1, 0, from); commit(); renderPanel(); requestDraw(); } return; }
  if(!d) return; e.preventDefault(); d.classList.remove('over'); Promise.all(Array.prototype.map.call(e.dataTransfer.files, loadFile)).then(function(r){ addShots(r.filter(Boolean)); });
});
$('#panelBody').addEventListener('dragend', function(){ layerDrag = null; });
$('#panelBody').addEventListener('click', function(e){ if(e.target.closest('#dropZone') && !e.target.closest('button')) pickFiles(true, addShots); });
$('#panelBody').addEventListener('input', function(e){
  var t = e.target;
  if(t.id === 'bgGA' && bgScope === 'slide' && slideSpec() && slideSpec().type === 'grad'){ slideSpec().angle = +t.value; requestDraw(); }
  else if(t.id === 'bgBlur' || t.id === 'bgGrain'){
    var k = t.id === 'bgBlur' ? 'blur' : 'grain', v = +t.value;
    if(t.nextElementSibling) t.nextElementSibling.textContent = v;
    if(bgScope === 'slide'){ var sp = slideSpec() || {type: 'pat', a: S.bg.a || 'mesh', pal: S.bg.pal, seed: S.bg.seed}; sp[k] = v; S.slideBg[S.cur] = sp; }
    else { S.bg[k] = v; }
    SM.clearBgCache(); requestDraw();
  }
});

/* ---------- toolbar ---------- */
function syncToolbar(){
  $('#sizeSel').value = S.sizeId; $('#zoomVal').textContent = Math.round(S.zoom * 100) + '%'; $('#slideCount').textContent = S.n + (S.n === 1 ? ' slide' : ' slides');
  $('#btnGrid').classList.toggle('on', UI.grid); $('#btnSnapGrid').classList.toggle('on', UI.snapGrid); $('#btnMulti').classList.toggle('on', UI.multi); $('#btnSmart').classList.toggle('on', UI.smart); var bs = $('#btnSafe'); if(bs) bs.classList.toggle('on', !!UI.safe);
}
function saveUI(){ try{ localStorage.setItem('sm_ui', JSON.stringify({grid: UI.grid, snapGrid: UI.snapGrid, smart: UI.smart, safe: !!UI.safe})); }catch(e){} }
$('#sizeSel').innerHTML = ['App Store', 'Google Play', 'Social'].map(function(g){ return '<optgroup label="' + g + '">' + SM.SIZES.filter(function(s){ return s.grp === g; }).map(function(s){ return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('') + '</optgroup>'; }).join('');
$('#sizeSel').addEventListener('change', function(e){ setSize(e.target.value); });
$('#btnUndo').addEventListener('click', undo); $('#btnRedo').addEventListener('click', redo);
$('#btnZoomIn').addEventListener('click', function(){ S.zoom = Math.min(2.5, S.zoom * 1.2); syncToolbar(); layoutStage(); });
$('#btnZoomOut').addEventListener('click', function(){ S.zoom = Math.max(.35, S.zoom / 1.2); syncToolbar(); layoutStage(); });
$('#btnAdd').addEventListener('click', addSlide); $('#btnDup').addEventListener('click', dupSlide); $('#btnDel').addEventListener('click', delSlide);
$('#btnPrev').addEventListener('click', function(){ setCur(S.cur - 1); }); $('#btnNext').addEventListener('click', function(){ setCur(S.cur + 1); });
$('#btnGrid').addEventListener('click', function(){ UI.grid = !UI.grid; saveUI(); syncToolbar(); requestDraw(); });
$('#btnSnapGrid').addEventListener('click', function(){ UI.snapGrid = !UI.snapGrid; if(UI.snapGrid) UI.grid = true; saveUI(); syncToolbar(); requestDraw(); toast(UI.snapGrid ? 'Snap to grid is on' : 'Snap to grid is off'); });
$('#btnSmart').addEventListener('click', function(){ UI.smart = !UI.smart; saveUI(); syncToolbar(); toast(UI.smart ? 'Smart guides are on' : 'Smart guides are off'); });
$('#btnMulti').addEventListener('click', function(){ UI.multi = !UI.multi; syncToolbar(); toast(UI.multi ? 'Tap layers to select more than one' : 'Single select'); });
var _bs = $('#btnSafe'); if(_bs) _bs.addEventListener('click', function(){ UI.safe = !UI.safe; saveUI(); syncToolbar(); requestDraw(); toast(UI.safe ? 'Safe-zone guides on' : 'Safe-zone guides off'); });

/* export */
function slideCanvas(sc, i, width){
  var c = document.createElement('canvas'), k = width ? width / sc.W : 1; c.width = Math.round(sc.W * k); c.height = Math.round(sc.H * k);
  SM.renderScene(c.getContext('2d'), sc, {x0: i * sc.W, w: sc.W}, k); return c;
}
function blobOf(c, fmt){ return new Promise(function(res){ c.toBlob(res, fmt === 'jpg' ? 'image/jpeg' : 'image/png', .94); }); }
function save(blob, name){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
function fmt(){ return $('#fmtSel').value; }
/* render every slide of a scene into [{name, data}] */
function renderAll(sc, f, prefix, onStep){
  var files = [], i = 0;
  return SM.ensureFonts(sc.els).then(function(){
    return new Promise(function(done){
      (function next(){
        if(i >= sc.n){ SM.clearBgCache(); done(files); return; }
        var k = i++; blobOf(slideCanvas(sc, k), f).then(function(b){ return b.arrayBuffer(); }).then(function(ab){ files.push({name: (prefix || '') + 'screenshot-' + String(k + 1).padStart(2, '0') + '.' + f, data: new Uint8Array(ab)}); SM.clearBgCache(); if(onStep) onStep(k + 1); setTimeout(next, 15); });
      })();
    });
  });
}
function exportOne(){
  endEdit(); setSel(null); renderProps(); requestDraw(); var f = fmt(); toast('Rendering slide ' + (S.cur + 1) + '...');
  SM.ensureFonts(S.els).then(function(){ return blobOf(slideCanvas(scene(), S.cur), f); }).then(function(b){ SM.clearBgCache(); save(b, 'screenshot-' + String(S.cur + 1).padStart(2, '0') + '.' + f); layoutStage(); toast('Saved slide ' + (S.cur + 1)); });
}
function exportAll(){
  endEdit(); setSel(null); renderProps(); var f = fmt(); toast('Rendering ' + S.n + ' slides...');
  renderAll(scene(), f, '').then(function(files){ save(SM.zip(files), 'wondermayank-screenshots-' + S.W + 'x' + S.H + '.zip'); layoutStage(); toast('ZIP saved'); });
}
$('#btnExport').addEventListener('click', exportOne); $('#btnExportAll').addEventListener('click', exportAll);

/* keyboard */
var keyT = 0;
document.addEventListener('keydown', function(e){
  var tg = e.target; if(tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT')) return;
  var mod = e.ctrlKey || e.metaKey, els = selEls();
  if(mod && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if(mod && e.key.toLowerCase() === 'y'){ e.preventDefault(); redo(); }
  else if(mod && e.key.toLowerCase() === 'd'){ e.preventDefault(); dupSel(); }
  else if(mod && e.key.toLowerCase() === 'a'){ e.preventDefault(); var ids = S.els.filter(function(x){ return !x.hidden && Math.floor(x.x / S.W) === S.cur; }).map(function(x){ return x.id; }); S.multi = ids; S.sel = ids[ids.length - 1] || null; renderProps(); requestDraw(); if(tab === 'layers') renderPanel(); }
  else if(els.length && (e.key === 'Delete' || e.key === 'Backspace')){ e.preventDefault(); delSel(); }
  else if(els.length && e.key === 'Enter' && els.length === 1 && (els[0].type === 'text' || els[0].type === 'badge')){ e.preventDefault(); startEdit(els[0], null); }
  else if(els.length && e.key.indexOf('Arrow') === 0){ e.preventDefault(); var d = e.shiftKey ? 24 : 4; els.forEach(function(el){ if(el.locked) return; if(e.key === 'ArrowLeft') el.x -= d; if(e.key === 'ArrowRight') el.x += d; if(e.key === 'ArrowUp') el.y -= d; if(e.key === 'ArrowDown') el.y += d; }); requestDraw(); clearTimeout(keyT); keyT = setTimeout(commit, 400); }
  else if(e.key === 'Escape'){ setSel(null); renderProps(); requestDraw(); }
});

/* ---------- Best mode wizard ---------- */
var bestShots = [];
function openModal(id){ var m = $('#' + id); if(!m) return; m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); }
function closeModal(id){ var m = $('#' + id); if(!m) return; m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
$$('[data-close]').forEach(function(b){ b.addEventListener('click', function(){ closeModal(b.dataset.close); }); });
$$('.modal').forEach(function(m){ m.addEventListener('click', function(e){ if(e.target === m) m.classList.remove('open'); }); });
function renderBestShots(){ $('#bestShots').innerHTML = bestShots.map(function(r, i){ return '<div class="shot"><img src="' + SM.IMGS[r.id]._src + '" alt=""><b>' + (i + 1) + '</b></div>'; }).join(''); $('#bestGo').disabled = !bestShots.length; }
$('#bestPick').addEventListener('click', function(){ pickFiles(true, function(r){ bestShots = bestShots.concat(r).slice(0, 10); renderBestShots(); }); });
var bz = $('#bestDrop');
bz.addEventListener('dragover', function(e){ e.preventDefault(); bz.classList.add('over'); }); bz.addEventListener('dragleave', function(){ bz.classList.remove('over'); });
bz.addEventListener('drop', function(e){ e.preventDefault(); bz.classList.remove('over'); Promise.all(Array.prototype.map.call(e.dataTransfer.files, loadFile)).then(function(r){ bestShots = bestShots.concat(r.filter(Boolean)).slice(0, 10); renderBestShots(); }); });
$('#bestGo').addEventListener('click', function(){
  var vibe = $('#bestVibe').value, name = $('#bestName').value.trim(), lines = $('#bestLines').value.split('\n').map(function(x){ return x.trim(); }).filter(Boolean);
  var list = SM.TEMPLATES.filter(function(t){ return vibe === 'auto' || (vibe === 'light' && (t.cat === 'Light' || t.cat === 'Minimal')) || (vibe === 'dark' && t.cat === 'Dark') || (vibe === 'color' && (t.cat === 'Gradient' || t.cat === 'Bold' || t.cat === 'Flow' || t.cat === '3D')); });
  var rgb = SM.avgColor(SM.IMGS[bestShots[0].id]), t = SM.bestTemplate(rgb, list);
  S.shots = bestShots.map(function(r){ return r.id; }); S.n = Math.max(3, Math.min(10, S.shots.length)); S.els = []; S.slideBg = {}; S.cur = 0;
  var copy = []; for(var i = 0; i < S.n; i++){ var d = SM.COPY[i % 5]; copy.push({h: lines[i] || (i === 0 && name ? 'Meet ' + name : d[0]), s: lines[i] ? '' : (i === 0 && name ? 'Simple, fast and made for you' : d[1])}); }
  closeModal('bestModal'); applyTemplate(t, {copy: copy, toast: false}); renderShots(); toast('Best match: ' + t.name);
});

/* ---------- chooser (3 options) ---------- */
function startMode(mode){
  closeModal('chooser');
  if(mode === 'template'){ setTab('tpl'); if(!S.els.length) applyTemplate(SM.TEMPLATES[0], {toast: false}); toast('Pick a template on the left'); }
  else if(mode === 'make'){
    S.n = 3; S.els = []; S.templateId = null; S.layout = 'classic'; S.bg = {a: 'mesh', b: 'waves', pal: 0, seed: 7}; S.shots = []; S.slideBg = {}; S.sel = null; S.multi = []; S.cur = 0; SM.clearBgCache();
    commit(); layoutStage(); renderProps(); syncToolbar(); setTab('els'); toast('Blank canvas ready. Drag items onto a slide');
  }
  else if(mode === 'best'){ bestShots = []; renderBestShots(); openModal('bestModal'); }
}
window.SMStart = startMode;
$$('[data-mode]').forEach(function(b){ b.addEventListener('click', function(){ startMode(b.dataset.mode); }); });

/* ---------- public API for editor2.js ---------- */
window.SMEd = {
  S: S, UI: UI, FIELDS: FIELDS, toast: toast, commit: commit, requestDraw: requestDraw, layoutStage: layoutStage, renderProps: renderProps, renderPanel: renderPanel, syncToolbar: syncToolbar,
  openModal: openModal, closeModal: closeModal, pickFiles: pickFiles, loadFile: loadFile, scene: scene, retarget: retarget, copyOf: copyOf, renderAll: renderAll, slideCanvas: slideCanvas,
  blobOf: blobOf, save: save, fmt: fmt, loadScene: loadScene, onCommit: function(f){ HOOKS.push(f); }, tpl: tpl, setSel: setSel, snap: snap, renderShots: renderShots
};

/* ---------- init ---------- */
window.addEventListener('resize', function(){ clearTimeout(window._rz); window._rz = setTimeout(layoutStage, 120); });
document.addEventListener('themechange', function(){ requestDraw(); });
Promise.all([SM.fontsReady(), SM.loadExternal()]).then(function(){
  var q = new URLSearchParams(location.search), mode = q.get('mode'), tid = q.get('t'), restored = false;
  buildTabs(); syncToolbar();
  if(tid){ SM.TEMPLATES.forEach(function(t){ if(t.id === tid){ S.templateId = t.id; S.layout = t.layout; applyTemplate(t, {toast: false}); restored = true; } }); }
  var after = function(){
    if(!restored){ applyTemplate(SM.TEMPLATES[0], {toast: false}); restored = true; }
    HIST = []; commit(); layoutStage(); renderPanel(); renderProps(); syncToolbar();
    if(mode) startMode(mode);
    document.body.classList.add('ready'); window.SMReady = true; document.dispatchEvent(new CustomEvent('smready'));
  };
  if(!restored && !mode && window.SMProject && window.SMProject.loadAutosave){ window.SMProject.loadAutosave().then(function(ok){ restored = !!ok; after(); }).catch(function(){ after(); }); }
  else after();
});
})();
