/* Screenshot Maker by wondermayank - project saving, magic resize, translate, store preview */
(function(){
'use strict';
var Ed = window.SMEd, SM = window.SM, ICON = window.SM_ICON, S = Ed.S;
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }

/* ================= project storage ================= */
function sceneJSON(){ var o = JSON.parse(Ed.snap()), out = {}; Ed.FIELDS.forEach(function(k){ if(o[k] !== undefined) out[k] = o[k]; }); return out; }
function imageIds(sc){
  var ids = {}; function add(id){ if(id) ids[id] = 1; }
  (sc.shots || []).forEach(add);
  (sc.els || []).forEach(function(e){ add(e.imgId); });
  if(sc.bg) add(sc.bg.img);
  Object.keys(sc.slideBg || {}).forEach(function(k){ var b = sc.slideBg[k]; if(b) add(b.img); });
  return Object.keys(ids);
}
function isRepoId(id){ return !!SM.IMGSRC[id] || id.indexOf('cbg:') === 0 || id.indexOf('frame:') === 0 || id.indexOf('gfx:') === 0; }
function collect(){
  var sc = sceneJSON(), blobs = {}, urls = {};
  imageIds(sc).forEach(function(id){ if(SM.IMGSRC[id]) urls[id] = SM.IMGSRC[id]; else if(SM.BLOBS[id]) blobs[id] = SM.BLOBS[id]; });
  var br = window.SMBrand ? window.SMBrand.get() : null; if(br && br.logo && SM.BLOBS[br.logo]) blobs[br.logo] = SM.BLOBS[br.logo]; else if(br) br.logo = null;
  return {scene: sc, blobs: blobs, urls: urls, brand: br};
}
function loadImgUrl(url){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = url; }); }
function rehydrate(blobs, urls){
  var jobs = [];
  Object.keys(blobs || {}).forEach(function(id){
    if(SM.IMGS[id]) return;
    var u = URL.createObjectURL(blobs[id]);
    jobs.push(loadImgUrl(u).then(function(im){ if(im){ im._src = u; SM.IMGS[id] = im; SM.BLOBS[id] = blobs[id]; } }));
  });
  Object.keys(urls || {}).forEach(function(id){
    if(SM.IMGS[id]) return;
    jobs.push(SM.loadRepoImage(id, urls[id]));
  });
  return Promise.all(jobs);
}

var DB = null;
function openDB(){
  if(DB) return DB;
  DB = new Promise(function(res, rej){
    if(!window.indexedDB){ rej(new Error('no idb')); return; }
    var r = indexedDB.open('sm_projects', 1);
    r.onupgradeneeded = function(){ r.result.createObjectStore('kv'); };
    r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); };
  });
  return DB;
}
function idbPut(k, v){ return openDB().then(function(db){ return new Promise(function(res, rej){ var t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = function(){ rej(t.error); }; }); }); }
function idbGet(k){ return openDB().then(function(db){ return new Promise(function(res, rej){ var t = db.transaction('kv', 'readonly'), q = t.objectStore('kv').get(k); q.onsuccess = function(){ res(q.result); }; q.onerror = function(){ rej(q.error); }; }); }); }

var timer = 0, lastSaved = '';
function autosave(){
  var c = collect(); lastSaved = Date.now();
  return idbPut('autosave', {scene: c.scene, blobs: c.blobs, urls: c.urls, brand: c.brand, t: Date.now()}).catch(function(){});
}
Ed.onCommit(function(){ clearTimeout(timer); timer = setTimeout(autosave, 900); });
window.addEventListener('pagehide', function(){ clearTimeout(timer); autosave(); });

window.SMProject = {
  loadAutosave: function(){
    return idbGet('autosave').then(function(rec){
      if(!rec || !rec.scene || !rec.scene.els) return false;
      return rehydrate(rec.blobs, rec.urls).then(function(){ if(rec.brand && window.SMBrand) window.SMBrand.set(rec.brand); Ed.loadScene(rec.scene); return true; });
    }).catch(function(){ return false; });
  },
  clear: function(){ return idbPut('autosave', null).catch(function(){}); }
};

/* .smproj file: JSON with the pictures embedded as data URLs */
function blobToData(b){ return new Promise(function(res){ var r = new FileReader(); r.onload = function(){ res(r.result); }; r.onerror = function(){ res(null); }; r.readAsDataURL(b); }); }
function dataToBlob(u){ return fetch(u).then(function(r){ return r.blob(); }); }
function saveProject(){
  var c = collect(), ids = Object.keys(c.blobs), images = {};
  Ed.toast('Saving project...');
  return Promise.all(ids.map(function(id){ return blobToData(c.blobs[id]).then(function(d){ images[id] = d; }); })).then(function(){
    var body = JSON.stringify({app: 'screenshot-maker-by-wondermayank', version: 3, scene: c.scene, images: images, urls: c.urls, brand: c.brand});
    Ed.save(new Blob([body], {type: 'application/json'}), 'my-screenshots.smproj'); Ed.toast('Project saved. Open it any time with Open');
  });
}
function openProjectFile(file){
  var r = new FileReader();
  r.onload = function(){
    var o; try{ o = JSON.parse(r.result); }catch(e){ Ed.toast('That file is not a project'); return; }
    if(!o || !o.scene || !o.scene.els){ Ed.toast('That file is not a project'); return; }
    var ids = Object.keys(o.images || {}), blobs = {};
    Promise.all(ids.map(function(id){ return dataToBlob(o.images[id]).then(function(b){ blobs[id] = b; }); })).then(function(){ return rehydrate(blobs, o.urls); }).then(function(){ if(o.brand && window.SMBrand) window.SMBrand.set(o.brand); Ed.loadScene(o.scene); Ed.renderShots(); Ed.toast('Project opened'); });
  };
  r.readAsText(file);
}
function pickProject(){
  var i = document.createElement('input'); i.type = 'file'; i.accept = '.smproj,application/json';
  i.onchange = function(){ if(i.files[0]) openProjectFile(i.files[0]); }; i.click();
}

/* ================= magic resize ================= */
function buildResizeModal(){
  var box = $('#resizeList'); if(!box) return;
  var def = {ios69: 1, ios65: 1, ipad13: 1, play: 1, playfeat: 1};
  box.innerHTML = ['App Store', 'Google Play', 'Social'].map(function(g){ return '<div class="chkgrp"><b>' + g + '</b>' + SM.SIZES.filter(function(z){ return z.grp === g; }).map(function(z){ return '<label class="chk"><input type="checkbox" value="' + z.id + '"' + (def[z.id] && z.id !== S.sizeId ? ' checked' : '') + '><span>' + esc(z.name) + (z.id === S.sizeId ? ' (current)' : '') + '</span></label>'; }).join('') + '</div>'; }).join('');
}
function runResize(){
  var picks = $$('#resizeList input:checked').map(function(i){ return i.value; });
  if(!picks.length){ Ed.toast('Pick at least one size'); return; }
  var btn = $('#resizeGo'); btn.disabled = true; var f = Ed.fmt(), files = [], i = 0;
  var src = Ed.scene(); src.templateId = S.templateId; src.layout = S.layout; src.frameType = S.frameType; src.frameColor = S.frameColor; src.model = S.model;
  (function next(){
    if(i >= picks.length){
      btn.disabled = false; Ed.save(SM.zip(files), 'wondermayank-all-sizes.zip'); Ed.closeModal('resizeModal'); Ed.toast('Saved ' + picks.length + ' sizes in one ZIP'); return;
    }
    var id = picks[i++], z = SM.SIZES.filter(function(s){ return s.id === id; })[0];
    Ed.toast('Making ' + z.name + '...');
    var sc = id === S.sizeId ? src : Ed.retarget(src, z);
    Ed.renderAll(sc, f, z.id + '-' + sc.W + 'x' + sc.H + '/').then(function(fl){ files = files.concat(fl); setTimeout(next, 20); });
  })();
}

/* ================= translate ================= */
var tr = {lang: 'hi', rows: {}};
function headlines(){
  var out = []; for(var i = 0; i < S.n; i++) out.push(null);
  S.els.forEach(function(e){ if(e.type === 'text' && e.role === 'headline'){ var k = Math.max(0, Math.min(S.n - 1, Math.floor(e.x / S.W))); if(!out[k]) out[k] = e; } });
  return out;
}
function langOf(code){ return SM.LANGS.filter(function(l){ return l.code === code; })[0]; }
function defaultRows(code){
  var hs = headlines(), t = SM.TRANS[code] || [], rows = [];
  for(var i = 0; i < S.n; i++){ var h = hs[i], d = t[i % 5]; var en = SM.TRANS.en && SM.TRANS.en[i % 5], starter = en && (h && h.text === en[0]); rows.push(h ? {h: d && (starter || tr.forceStarter) ? d[0] : h.text, s: d && (starter || tr.forceStarter) ? d[1] : (h.sub || '')} : null); }
  return rows;
}
function buildTranslate(){
  $('#trLang').innerHTML = SM.LANGS.map(function(l){ return '<option value="' + l.code + '"' + (l.code === tr.lang ? ' selected' : '') + '>' + esc(l.name) + ' - ' + esc(l.native) + '</option>'; }).join('');
  var hasApi = !!window.SM_TRANSLATE_URL; $('#trAuto').style.display = hasApi ? '' : 'none';
  $('#trExportList').innerHTML = SM.LANGS.map(function(l){ return '<label class="chk"><input type="checkbox" value="' + l.code + '"><span>' + esc(l.name) + '</span></label>'; }).join('');
  fillRows(true);
}
function fillRows(reset){
  if(reset || !tr.rows[tr.lang]) tr.rows[tr.lang] = defaultRows(tr.lang);
  var rows = tr.rows[tr.lang], hs = headlines(), l = langOf(tr.lang);
  $('#trRows').innerHTML = rows.map(function(r, i){ if(!r) return ''; return '<div class="trrow"><b>Slide ' + (i + 1) + '</b><input type="text" data-i="' + i + '" data-k="h" value="' + esc(r.h) + '" aria-label="Headline ' + (i + 1) + '"><input type="text" data-i="' + i + '" data-k="s" value="' + esc(r.s) + '" placeholder="Sub line" aria-label="Sub line ' + (i + 1) + '"></div>'; }).join('') || '<p class="hint">This set has no headline text to translate.</p>';
  var en0 = SM.TRANS.en && SM.TRANS.en[0], anyStarter = headlines().some(function(h, i){ var en = SM.TRANS.en[i % 5]; return h && en && h.text === en[0]; });
  $('#trNote').textContent = !anyStarter ? 'Your own words are kept. Type the translation in each box, then press Use on my slides.' : SM.TRANS[tr.lang] ? 'Starter copy is translated for you. Edit any line. Please have a native speaker check it before you publish.' : 'Edit the lines for this language.';
  if(l && l.font) SM.ensureFonts([{type: 'text', text: rows.map(function(r){ return r ? r.h + r.s : ''; }).join(' '), font: l.font, weight: 800}]);
}
function sceneForLang(code, rows){
  var sc = JSON.parse(JSON.stringify(Ed.scene())), l = langOf(code), hs = headlines();
  sc.templateId = S.templateId; sc.layout = S.layout; sc.frameType = S.frameType; sc.frameColor = S.frameColor; sc.model = S.model;
  var ids = {}; hs.forEach(function(e, i){ if(e && rows[i]) ids[e.id] = rows[i]; });
  sc.els.forEach(function(e){ var r = ids[e.id]; if(!r) return; e.text = r.h; if('sub' in e || r.s) e.sub = r.s; if(l && l.font){ e.font = l.font; e.subFont = l.font; } else if(code === 'en' || !l.font){ if(e._origFont) e.font = e._origFont; } });
  return sc;
}
function applyLang(){
  var rows = tr.rows[tr.lang]; if(!rows) return;
  var l = langOf(tr.lang), hs = headlines();
  hs.forEach(function(e, i){ var r = rows[i]; if(!e || !r) return; if(e._origFont == null) e._origFont = e.font || 'Inter'; e.text = r.h; if(r.s || 'sub' in e) e.sub = r.s; e.font = l && l.font ? l.font : e._origFont; if(l && l.font) e.subFont = l.font; });
  SM.ensureFonts(S.els).then(function(){ Ed.requestDraw(); });
  Ed.commit(); Ed.layoutStage(); Ed.renderProps(); Ed.closeModal('trModal'); Ed.toast('Applied ' + (l ? l.name : tr.lang) + ' to your slides');
}
function exportLangs(){
  var picks = $$('#trExportList input:checked').map(function(i){ return i.value; });
  if(!picks.length){ Ed.toast('Tick the languages to export'); return; }
  tr.rows[tr.lang] = tr.rows[tr.lang] || defaultRows(tr.lang);
  var f = Ed.fmt(), files = [], i = 0, btn = $('#trExport'); btn.disabled = true;
  (function next(){
    if(i >= picks.length){ btn.disabled = false; Ed.save(SM.zip(files), 'wondermayank-translated-' + S.W + 'x' + S.H + '.zip'); Ed.closeModal('trModal'); Ed.toast('Saved ' + picks.length + ' languages in one ZIP'); return; }
    var code = picks[i++], rows = tr.rows[code] || defaultRows(code); Ed.toast('Making ' + langOf(code).name + '...');
    var sc = sceneForLang(code, rows);
    Ed.renderAll(sc, f, code + '/').then(function(fl){ files = files.concat(fl); setTimeout(next, 20); });
  })();
}
function autoTranslate(){
  var url = window.SM_TRANSLATE_URL; if(!url) return;
  var rows = tr.rows[tr.lang], texts = []; rows.forEach(function(r){ if(r){ texts.push(r.h); texts.push(r.s); } });
  Ed.toast('Translating...');
  fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({lang: tr.lang, texts: texts})}).then(function(r){ return r.json(); }).then(function(j){
    if(!j || !j.texts) throw 0; var k = 0; rows.forEach(function(r){ if(r){ r.h = j.texts[k++] || r.h; r.s = j.texts[k++] || r.s; } }); fillRows(); Ed.toast('Translated');
  }).catch(function(){ Ed.toast('Translate service did not answer. Edit the lines by hand'); });
}

/* ================= store preview ================= */
var store = {kind: 'ios'};
function iconCanvas(size){
  var c = document.createElement('canvas'); c.width = c.height = size; var x = c.getContext('2d'), el = null;
  S.els.forEach(function(e){ if(e.type === 'appicon' && !el) el = e; });
  var o = Object.assign({c1: '#573AFC', c2: '#60A5FA', imgId: null}, el || {}, {w: size * .88, shadow: false});
  x.translate(size / 2, size / 2); SM.drawAppIcon(x, o, {s: size / 100}); return c;
}
function buildFeatureGraphic(name, sub){
  var c = document.createElement('canvas'); c.width = 1024; c.height = 500;
  var x = c.getContext('2d'), sc = Ed.scene(), pal = SM.PALS[sc.bg.pal] || SM.PALS[0];
  var bg = SM.bgBitmap(sc.bg, 1024, 500, 1024, {x0: 0, w: 1024}, 1);
  x.drawImage(bg, 0, 0, 1024, 500);
  x.save(); x.drawImage(iconCanvas(168), 68, 166); x.restore();
  x.fillStyle = pal.text || '#FFFFFF'; x.textBaseline = 'middle';
  x.font = '800 54px Inter, system-ui, sans-serif';
  x.fillText(String(name || 'My App').slice(0, 26), 272, 214);
  x.globalAlpha = 0.86; x.font = '600 28px Inter, system-ui, sans-serif';
  x.fillText(String(sub || '').slice(0, 44), 272, 282);
  x.globalAlpha = 1; return c;
}
function buildStore(){
  var name = $('#stName').value || 'My App', sub = $('#stSub').value || 'Simple, fast and made for you', ios = store.kind === 'ios';
  $$('#stKind button').forEach(function(b){ b.classList.toggle('on', b.dataset.k === store.kind); });
  var box = $('#stView'); box.className = 'stview ' + store.kind;
  var strip = ''; for(var i = 0; i < S.n; i++) strip += '<canvas class="stshot" data-i="' + i + '"></canvas>';
  var featHtml = !ios ? '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><small style="opacity:.75;font-weight:600">Play Store Feature Graphic (1024&times;500)</small><button type="button" class="btn btn-soft btn-sm" id="stFeatDl">Download 1024&times;500</button></div><canvas id="stFeatCv" width="1024" height="500" style="width:100%;height:auto;border-radius:12px;display:block"></canvas></div>' : '';
  box.innerHTML = featHtml + '<div class="sthead"><canvas class="sticon" width="160" height="160"></canvas><div class="stmeta"><b>' + esc(name) + '</b><span>' + esc(sub) + '</span><div class="stact">' + (ios ? '<em>GET</em><u>In-App Purchases</u>' : '<em>Install</em><u>Contains ads</u>') + '</div></div></div>' +
    '<div class="stbar">' + (ios ? '<div><b>4.8</b><span>RATINGS</span></div><div><b>4+</b><span>AGE</span></div><div><b>#12</b><span>CHART</span></div>' : '<div><b>4.8 &#9733;</b><span>Rating</span></div><div><b>10K+</b><span>Downloads</span></div><div><b>3+</b><span>Rated for</span></div>') + '</div>' +
    '<div class="strip">' + strip + '</div>';
  $('.sticon', box).getContext('2d').drawImage(iconCanvas(160), 0, 0);
  if(!ios){
    var fcv = buildFeatureGraphic(name, sub), target = $('#stFeatCv');
    if(target) target.getContext('2d').drawImage(fcv, 0, 0);
    var dl = $('#stFeatDl'); if(dl) dl.onclick = function(){ fcv.toBlob(function(b){ if(b) Ed.save(b, 'play-feature-graphic-1024x500.png'); }); };
  }
  var sc = Ed.scene(); SM.ensureFonts(S.els).then(function(){
    $$('.stshot', box).forEach(function(c){ var k = 300 / sc.W, i = +c.dataset.i; c.width = 300; c.height = Math.round(sc.H * k); SM.renderScene(c.getContext('2d'), sc, {x0: i * sc.W, w: sc.W}, k); });
    SM.clearBgCache();
  });
}

/* ================= wire up ================= */
function on(id, fn){ var e = $('#' + id); if(e) e.addEventListener('click', fn); }
function applyBatchJson(cfg){
  if(!cfg || typeof cfg !== 'object'){ Ed.toast('Invalid JSON preset'); return; }
  if(cfg.appName && $('#stName')) $('#stName').value = cfg.appName;
  if(cfg.subtitle && $('#stSub')) $('#stSub').value = cfg.subtitle;
  if(cfg.bgPalette != null){ S.bg.pal = +cfg.bgPalette || 0; SM.clearBgCache(); }
  if(cfg.frame){ S.frameType = cfg.frame; S.els.forEach(function(e){ if(e.type === 'device') e.frame = cfg.frame; }); }
  var hs = headlines();
  if(Array.isArray(cfg.headlines)){
    cfg.headlines.forEach(function(h, i){
      var el = hs[i]; if(!el) return;
      if(typeof h === 'string') el.text = h;
      else if(h){ if(h.title != null) el.text = h.title; if(h.sub != null) el.sub = h.sub; }
    });
  }
  var loads = Array.isArray(cfg.screenshots) ? cfg.screenshots.map(function(src, i){
    if(!src) return Promise.resolve();
    var id = 'preset_shot_' + i + '_' + Date.now();
    return SM.loadRepoImage(id, src).then(function(im){ if(im) S.shots[i] = id; });
  }) : [];
  Promise.all(loads).then(function(){
    SM.ensureFonts(S.els).then(function(){ Ed.commit(); Ed.layoutStage(); Ed.renderPanel(); Ed.renderProps(); Ed.requestDraw(); Ed.toast('Batch JSON preset applied'); });
  });
}
function pickBatchJson(){
  var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = function(){
    var f = inp.files[0]; if(!f) return;
    var rd = new FileReader(); rd.onload = function(){ try{ applyBatchJson(JSON.parse(rd.result)); }catch(e){ Ed.toast('Could not parse JSON preset'); } };
    rd.readAsText(f);
  };
  inp.click();
}
on('btnSave', saveProject); on('btnOpen', pickProject); on('btnImportJson', pickBatchJson);
try{ var _qp = new URLSearchParams(location.search).get('preset'); if(_qp){ if(_qp[0] === '{') applyBatchJson(JSON.parse(_qp)); else fetch(_qp).then(function(r){ return r.json(); }).then(applyBatchJson).catch(function(){}); } }catch(e){}
on('btnResize', function(){ buildResizeModal(); Ed.openModal('resizeModal'); }); on('resizeGo', runResize);
on('btnTranslate', function(){ tr.rows = {}; buildTranslate(); Ed.openModal('trModal'); });
on('trApply', applyLang); on('trExport', exportLangs); on('trAuto', autoTranslate);
on('btnStore', function(){ Ed.openModal('stModal'); buildStore(); });
on('trAll', function(){ $$('#trExportList input').forEach(function(i){ i.checked = true; }); });
var tl = $('#trLang'); if(tl) tl.addEventListener('change', function(){ tr.lang = tl.value; fillRows(true); });
var rowsBox = $('#trRows'); if(rowsBox) rowsBox.addEventListener('input', function(e){ var t = e.target, r = tr.rows[tr.lang]; if(t.dataset.i != null && r && r[+t.dataset.i]) r[+t.dataset.i][t.dataset.k] = t.value; });
var sk = $('#stKind'); if(sk) sk.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b){ store.kind = b.dataset.k; buildStore(); } });
['stName', 'stSub'].forEach(function(id){ var e = $('#' + id); if(e) e.addEventListener('input', function(){ clearTimeout(e._t); e._t = setTimeout(buildStore, 250); }); });
$$('.modal [data-close]').forEach(function(b){ b.addEventListener('click', function(){ Ed.closeModal(b.dataset.close); }); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') $$('.modal.open').forEach(function(m){ m.classList.remove('open'); }); });
})();
