/* Screenshot Maker by wondermayank - friendlier editing: swatch colours, brand kit, step guide, intro tour */
(function(){
'use strict';
var Ed = window.SMEd, SM = window.SM, ICON = window.SM_ICON, S = Ed.S;
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
function lum(h){ h = String(h || '#000').replace('#', ''); if(h.length === 3) h = h.split('').map(function(x){ return x + x; }).join(''); var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255; return .2126 * r + .7152 * g + .0722 * b; }
function rgbStr(h){ h = h.replace('#', ''); return parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16); }

/* ================= brand kit ================= */
var brand = {name: '', c1: '#573AFC', c2: '#7C3AED', c3: '#60A5FA', font: '', logo: null, set: false};
try{ var sv = JSON.parse(lsGet('sm_brand') || 'null'); if(sv){ brand = Object.assign(brand, sv, {logo: null}); } }catch(e){}
function syncPal(){
  var p = SM.PALS[SM.BRAND_PAL]; if(!p) return;
  var dark = lum(brand.c1) < .5, tx = dark ? '#FFFFFF' : '#1E1B4B';
  p.bg = [brand.c1, brand.c2, brand.c3]; p.text = tx; p.accent = dark ? brand.c3 : brand.c1; p.mark = rgbStr(tx); p.ui = brand.c1; p.name = 'My brand';
  SM.clearBgCache();
}
syncPal();
function tintStickers(){
  var cols = [brand.c1, brand.c2, brand.c3], k = 0, n = 0;
  S.els.forEach(function(e){ if(e.type === 'image' && String(e.imgId).indexOf('g:') === 0){ e.tint = cols[k++ % 3]; n++; } });
  Ed.commit(); Ed.requestDraw(); Ed.renderProps(); Ed.toast(n ? 'Brand colours put on ' + n + ' sticker' + (n > 1 ? 's' : '') : 'Add a sticker first');
}
window.SMBrand = {
  tintStickers: tintStickers,
  get: function(){ return JSON.parse(JSON.stringify(brand)); },
  set: function(o){ brand = Object.assign(brand, o || {}); syncPal(); fillBrand(); renderSwatches(); }
};
function brandModal(){
  if($('#brandModal')) return;
  var fonts = SM.FONT_GROUPS.map(function(g){ return '<optgroup label="' + g.name + '">' + g.fonts.map(function(f){ return '<option>' + f + '</option>'; }).join('') + '</optgroup>'; }).join('');
  var m = document.createElement('div'); m.className = 'modal'; m.id = 'brandModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Brand kit'); m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<div class="sheet sm"><button type="button" class="x" data-close="brandModal" aria-label="Close">' + ICON.close + '</button><h2>Brand kit</h2><p>Set your app colours, font and logo once. One tap puts them on every slide.</p>' +
    '<div class="form"><label class="fld wide"><span>App name</span><input type="text" id="bName" maxlength="30" placeholder="My App"></label>' +
    '<div class="colrow"><label class="fld col"><span>Main colour</span><input type="color" id="bc1"></label><label class="fld col"><span>Second colour</span><input type="color" id="bc2"></label><label class="fld col"><span>Light colour</span><input type="color" id="bc3"></label></div>' +
    '<div class="brandprev" id="bPrev"><b id="bPrevT">Your headline</b><span>Preview of your colours</span></div>' +
    '<label class="fld wide"><span>Headline font</span><select id="bFont"><option value="">Keep the template font</option>' + fonts + '</select></label>' +
    '<div class="fld wide"><span>Logo or app icon</span><div class="btn-row sm"><button type="button" class="btn btn-soft btn-sm" id="bLogo">' + ICON.up + 'Upload logo</button><img id="bLogoImg" alt="" class="blogo" hidden><button type="button" class="btn btn-outline btn-sm" id="bLogoX" hidden>Remove</button></div></div>' +
    '<div class="btn-row"><button type="button" class="btn btn-primary" id="bApply">' + ICON.magic + 'Save and apply to my slides</button><button type="button" class="btn btn-outline" id="bSave">Save only</button></div></div></div>';
  document.body.appendChild(m);
  $$('[data-close]', m).forEach(function(b){ b.addEventListener('click', function(){ Ed.closeModal('brandModal'); }); });
  m.addEventListener('mousedown', function(e){ if(e.target === m) Ed.closeModal('brandModal'); });
  ['bc1', 'bc2', 'bc3', 'bName', 'bFont'].forEach(function(id){ $('#' + id).addEventListener('input', readBrand); });
  $('#bLogo').addEventListener('click', function(){ Ed.pickFiles(false, function(r){ if(r[0]){ brand.logo = r[0].id; fillBrand(); } }); });
  $('#bLogoX').addEventListener('click', function(){ brand.logo = null; fillBrand(); });
  $('#bSave').addEventListener('click', function(){ readBrand(); brand.set = true; persist(); syncPal(); Ed.closeModal('brandModal'); Ed.toast('Brand saved'); renderSwatches(); });
  $('#bApply').addEventListener('click', function(){ readBrand(); brand.set = true; persist(); syncPal(); applyBrand(); Ed.closeModal('brandModal'); });
  enhance(m); fillBrand();
}
function persist(){ var o = Object.assign({}, brand); delete o.logo; lsSet('sm_brand', JSON.stringify(o)); }
function readBrand(){
  brand.name = $('#bName').value; brand.c1 = $('#bc1').value; brand.c2 = $('#bc2').value; brand.c3 = $('#bc3').value; brand.font = $('#bFont').value;
  var d = lum(brand.c1) < .5; var pv = $('#bPrev'); pv.style.background = 'linear-gradient(135deg,' + brand.c1 + ',' + brand.c2 + ',' + brand.c3 + ')'; pv.style.color = d ? '#fff' : '#1E1B4B';
  if(brand.font) $('#bPrevT').style.fontFamily = '"' + brand.font + '"';
}
function fillBrand(){
  if(!$('#brandModal')) return;
  $('#bName').value = brand.name || ''; $('#bc1').value = brand.c1; $('#bc2').value = brand.c2; $('#bc3').value = brand.c3; $('#bFont').value = brand.font || '';
  var im = brand.logo && SM.IMGS[brand.logo], li = $('#bLogoImg'); li.hidden = !im; $('#bLogoX').hidden = !im; if(im) li.src = im._src || im.src;
  readBrand(); $$('#brandModal label.swfld').forEach(mark);
}
function applyBrand(){
  var pal = SM.PALS[SM.BRAND_PAL];
  S.bg.pal = SM.BRAND_PAL; var bi = 0;
  S.els.forEach(function(e){
    if(e.type === 'text' && e.role === 'headline'){ e.color = pal.text; if(brand.font) e.font = brand.font; }
    if(e.type === 'image' && String(e.imgId).indexOf('g:') === 0){ e.tint = [brand.c1, brand.c2, brand.c3][bi++ % 3]; }
    if(e.type === 'appicon'){ e.c1 = brand.c1; e.c2 = brand.c2; if(brand.logo) e.imgId = brand.logo; }
  });
  var sn = $('#stName'); if(sn && brand.name) sn.value = brand.name;
  SM.clearBgCache(); SM.ensureFonts(S.els).then(function(){ Ed.requestDraw(); });
  Ed.commit(); Ed.requestDraw(); Ed.renderPanel(); Ed.renderProps(); Ed.toast('Brand colours applied');
}
function openBrand(){ brandModal(); fillBrand(); Ed.openModal('brandModal'); }

/* ================= swatch colour picker ================= */
var BASE = ['#FFFFFF', '#F4F1FC', '#C4B5FD', '#A78BFA', '#7C3AED', '#573AFC', '#2563EB', '#60A5FA', '#B9D9DC', '#1E1B4B', '#1C1C1E', '#000000'];
function swatches(){ var o = []; if(brand.set) o = [brand.c1, brand.c2, brand.c3]; return {brand: o, base: BASE}; }
function enhance(root){
  $$('label.fld.col', root).forEach(function(l){
    if(l.dataset.sw) return; var inp = $('input[type=color]', l); if(!inp) return; l.dataset.sw = '1'; l.classList.add('swfld');
    var row = document.createElement('span'); row.className = 'swrow'; l.insertBefore(row, inp); row.appendChild(inp); inp.classList.add('swcustom'); inp.title = 'Pick any colour';
    var sw = swatches(); var h = '';
    sw.brand.forEach(function(c){ h += '<button type="button" class="swb brandsw" data-c="' + c + '" style="background:' + c + '" aria-label="Brand colour ' + c + '" title="Brand colour"></button>'; });
    sw.base.forEach(function(c){ h += '<button type="button" class="swb" data-c="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '"></button>'; });
    row.insertAdjacentHTML('afterbegin', h); mark(l);
    row.addEventListener('click', function(e){
      var b = e.target.closest('.swb'); if(!b) return; e.preventDefault();
      inp.value = b.dataset.c.toLowerCase(); inp.dispatchEvent(new Event('input', {bubbles: true})); inp.dispatchEvent(new Event('change', {bubbles: true})); mark(l);
    });
    inp.addEventListener('input', function(){ mark(l); });
  });
}
function mark(l){ var inp = $('input[type=color]', l), v = (inp.value || '').toLowerCase(); $$('.swb', l).forEach(function(b){ b.classList.toggle('on', b.dataset.c.toLowerCase() === v); }); }
function renderSwatches(){ $$('label.swfld').forEach(function(l){ var inp = $('input[type=color]', l); if(inp && inp.id && /^bc[123]$/.test(inp.id)) return; l.dataset.sw = ''; l.classList.remove('swfld'); var row = $('.swrow', l); if(row){ l.insertBefore(inp, row); row.remove(); } }); roots.forEach(enhance); }
var roots = [];
['#props', '#panelBody'].forEach(function(s){
  var r = $(s); if(!r) return; roots.push(r); var t = 0;
  new MutationObserver(function(){ clearTimeout(t); t = setTimeout(function(){ enhance(r); }, 0); }).observe(r, {childList: true, subtree: true});
  enhance(r);
});
document.addEventListener('click', function(e){ var b = e.target.closest('#brandModal .swb'); if(b){} });

/* ================= step guide ================= */
function stepsBar(){
  var bar = $('#stepsBar'); if(!bar) return;
  bar.innerHTML = [['tpl', '1', 'Pick a design'], ['ph', '2', 'Add screenshots'], ['txt', '3', 'Edit the words'], ['dl', '4', 'Download']].map(function(s){
    return '<button type="button" class="stp" data-go="' + s[0] + '"><i>' + s[1] + '</i><span>' + s[2] + '</span></button>';
  }).join('');
  bar.addEventListener('click', function(e){
    var b = e.target.closest('.stp'); if(!b) return; var g = b.dataset.go;
    if(g === 'tpl' || g === 'ph'){ var t = $('[data-t="' + g + '"]'); if(t) t.click(); var p = $('#panelBody'); if(p) p.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }
    else if(g === 'txt'){ var h = null; S.els.forEach(function(e2){ if(!h && e2.type === 'text' && e2.role === 'headline') h = e2; }); if(h){ Ed.setSel(h.id); var pr = $('#props'); if(pr) pr.scrollIntoView({behavior: 'smooth', block: 'nearest'}); Ed.toast('Double-click the headline on the slide to type'); } }
    else if(g === 'dl'){ var d = $('#btnExportAll'); if(d){ d.scrollIntoView({behavior: 'smooth', block: 'center'}); d.classList.add('pulse'); setTimeout(function(){ d.classList.remove('pulse'); }, 1800); } }
  });
  function upd(){
    var has = S.shots.some(Boolean) || S.els.some(function(e){ return e.type === 'device' && e.imgId; });
    $$('.stp', bar).forEach(function(b){ var g = b.dataset.go; b.classList.toggle('done', (g === 'tpl' && !!S.templateId) || (g === 'ph' && has)); });
  }
  Ed.onCommit(upd); upd();
}

/* ================= intro tour ================= */
var STEPS = [
  {sel: '#stepsBar', title: 'Welcome to Screenshot Maker', text: 'Four easy steps: pick a design, add your screenshots, edit the words, then download. Tap a step any time to jump to it.'},
  {sel: '#tabs', title: 'Your toolbox', text: 'Templates, Layout, Elements, Background, Photos and Layers live here. Start with Templates and pick one you like. The groups cover Finance, Fitness, Games and more.'},
  {sel: '#stageScroll', title: 'Your slides', text: 'Drag anything to move it. Double-click (or double-tap) a headline to type on it. The background flows from one slide into the next.'},
  {sel: '.slide-ops', title: 'Add or remove slides', text: 'Add a slide, duplicate the one you are on, or delete it. Use the numbers above to jump between slides.'},
  {sel: '#props', title: 'Edit what you select', text: 'Tap a headline, phone or shape and its settings appear here. Colours are one-tap swatches. Use the rainbow circle for any colour.'},
  {sel: '#btnBrand', title: 'Brand kit', text: 'Save your app colours, font and logo once and put them on every slide in one tap.'},
  {sel: '#btnResize', title: 'Sizes and languages', text: 'Magic resize makes iPhone, iPad, Play Store and social sizes in one ZIP. Translate makes a copy in Hindi and more.'},
  {sel: '#btnExportAll', title: 'Download', text: 'Export this slide, or the whole set as a ZIP, ready for the App Store and Google Play. Your work is saved in this browser automatically.'}
];
var tour = null;
var introInstance = null;
function endTour(){
  if(introInstance){ try{ introInstance.exit(true); }catch(e){} introInstance = null; }
  if(!tour) return; tour.el.remove(); document.removeEventListener('keydown', tour.key); window.removeEventListener('resize', tour.rs); tour = null; lsSet('sm_tour_done', '1');
}
function showStep(i){
  var st = STEPS[i], tg = $(st.sel);
  if(!tg || tg.offsetParent === null){ if(i < STEPS.length - 1) return showStep(i + 1); return endTour(); }
  tour.i = i; tg.scrollIntoView({block: 'center', behavior: 'auto'});
  setTimeout(function(){
    if(!tour) return;
    var r = tg.getBoundingClientRect(), pad = 8, sp = tour.sp, card = tour.card;
    sp.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (Math.min(r.height, innerHeight * .8) + pad * 2) + 'px';
    card.innerHTML = '<div class="tdots">' + STEPS.map(function(s, k){ return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div><h3>' + esc(st.title) + '</h3><p>' + esc(st.text) + '</p><div class="tbtns"><button type="button" class="btn btn-outline btn-sm" data-tk="skip">Skip</button><span style="flex:1"></span>' + (i ? '<button type="button" class="btn btn-soft btn-sm" data-tk="back">Back</button>' : '') + '<button type="button" class="btn btn-primary btn-sm" data-tk="next">' + (i === STEPS.length - 1 ? 'Done' : 'Next') + '</button></div>';
    var cw = Math.min(340, innerWidth - 24), ch = card.offsetHeight, fitB = r.bottom + 14 + ch <= innerHeight - 8, fitA = r.top - ch - 14 >= 8, top;
    if(fitB) top = r.bottom + 14; else if(fitA) top = r.top - ch - 14; else top = innerHeight - ch - 12;
    top = Math.max(8, Math.min(innerHeight - ch - 8, top));
    var left = Math.max(12, Math.min(innerWidth - cw - 12, r.left + r.width / 2 - cw / 2));
    card.style.cssText = 'width:' + cw + 'px;left:' + left + 'px;top:' + top + 'px';
  }, 60);
}
function startTour(){
  if(typeof window.introJs === 'function'){
    var steps = STEPS.map(function(s){
      var el = $(s.sel);
      if(!el || el.offsetParent === null) return null;
      return { element: el, title: s.title, intro: s.text };
    }).filter(Boolean);
    if(steps.length){
      introInstance = window.introJs();
      introInstance.setOptions({ steps: steps, showProgress: true, showBullets: true, exitOnOverlayClick: true, nextLabel: 'Next', prevLabel: 'Back', doneLabel: 'Done' });
      introInstance.oncomplete(function(){ lsSet('sm_tour_done', '1'); introInstance = null; });
      introInstance.onexit(function(){ lsSet('sm_tour_done', '1'); introInstance = null; });
      introInstance.start();
      return;
    }
  }
  if(tour) return; var el = document.createElement('div'); el.className = 'tour'; el.innerHTML = '<div class="tsp"></div><div class="ttip" role="dialog" aria-live="polite"></div>'; document.body.appendChild(el);
  tour = {el: el, sp: $('.tsp', el), card: $('.ttip', el), i: 0};
  tour.key = function(e){ if(e.key === 'Escape') endTour(); else if(e.key === 'ArrowRight') go(1); else if(e.key === 'ArrowLeft') go(-1); };
  tour.rs = function(){ if(tour) showStep(tour.i); };
  document.addEventListener('keydown', tour.key); window.addEventListener('resize', tour.rs);
  el.addEventListener('click', function(e){ var b = e.target.closest('[data-tk]'); if(!b) return; if(b.dataset.tk === 'skip') endTour(); else go(b.dataset.tk === 'back' ? -1 : 1); });
  showStep(0);
}
function go(d){ var n = tour.i + d; if(n >= STEPS.length) return endTour(); if(n < 0) n = 0; showStep(n); }
function autoTour(){
  if(lsGet('sm_tour_done')) return; var tries = 0;
  (function wait(){ if($('.modal.open') && tries++ < 120) return setTimeout(wait, 500); setTimeout(startTour, 500); })();
}

/* ================= wire up ================= */
var bb = $('#btnBrand'); if(bb) bb.addEventListener('click', openBrand);
var bt = $('#btnTour'); if(bt) bt.addEventListener('click', function(){ endTour(); startTour(); });
stepsBar();
if(window.SMReady) autoTour(); else { var iv = setInterval(function(){ if(window.SMReady){ clearInterval(iv); autoTour(); } }, 300); }
window.SMTour = {start: startTour};
})();
