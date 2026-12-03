/* Screenshot Maker by wondermayank - rendering engine (backgrounds, devices, templates)
   Everything is drawn on <canvas>. Slides share ONE panorama, so a background flows from slide to slide. */
(function(){
'use strict';
var SM = window.SM = {};

/* ---------- sizes ---------- */
SM.SIZES = [
  {id:'ios67', name:'iPhone 6.7" (1290 x 2796)', w:1290, h:2796, grp:'App Store'},
  {id:'ios69', name:'iPhone 6.9" (1320 x 2868)', w:1320, h:2868, grp:'App Store'},
  {id:'ios65', name:'iPhone 6.5" (1242 x 2688)', w:1242, h:2688, grp:'App Store'},
  {id:'ios55', name:'iPhone 5.5" (1242 x 2208)', w:1242, h:2208, grp:'App Store'},
  {id:'ipad13', name:'iPad 13" (2064 x 2752)', w:2064, h:2752, grp:'App Store'},
  {id:'play', name:'Google Play phone (1080 x 1920)', w:1080, h:1920, grp:'Google Play'},
  {id:'play169', name:'Google Play tall (1080 x 2160)', w:1080, h:2160, grp:'Google Play'},
  {id:'play7', name:'Play 7" tablet (1200 x 1920)', w:1200, h:1920, grp:'Google Play'},
  {id:'play10', name:'Play 10" tablet (1600 x 2560)', w:1600, h:2560, grp:'Google Play'},
  {id:'playfeat', name:'Play feature graphic (1024 x 500)', w:1024, h:500, grp:'Google Play'},
  {id:'igpost', name:'Instagram post 4:5 (1080 x 1350)', w:1080, h:1350, grp:'Social'},
  {id:'igstory', name:'Instagram / Reels story (1080 x 1920)', w:1080, h:1920, grp:'Social'},
  {id:'ph', name:'Product Hunt gallery (1270 x 760)', w:1270, h:760, grp:'Social'},
  {id:'xcard', name:'X / Twitter post (1600 x 900)', w:1600, h:900, grp:'Social'},
  {id:'linkedin', name:'LinkedIn / Facebook (1200 x 627)', w:1200, h:627, grp:'Social'},
  {id:'yt', name:'YouTube thumbnail (1280 x 720)', w:1280, h:720, grp:'Social'}
];

/* ---------- palettes (blue + purple family from the clay kit) ---------- */
SM.PALS = [
  {name:'Thunder',   bg:['#573AFC','#7C3AED','#60A5FA'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#573AFC'},
  {name:'Lavender',  bg:['#F4F1FC','#E4DEFF','#C4B5FD'], text:'#2B2640', accent:'#573AFC', mark:'87,58,252',  ui:'#C4B5FD'},
  {name:'Sky',       bg:['#B9D9DC','#60A5FA','#A78BFA'], text:'#16204A', accent:'#FFFFFF', mark:'255,255,255', ui:'#60A5FA'},
  {name:'Midnight',  bg:['#1A1730','#2E2650','#573AFC'], text:'#FFFFFF', accent:'#A78BFA', mark:'196,181,253', ui:'#2E2650'},
  {name:'Aurora',    bg:['#9A7AFB','#60A5FA','#7C3AED'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#9A7AFB'},
  {name:'Snow',      bg:['#FFFFFF','#F4F1FC','#B9D9DC'], text:'#2B2640', accent:'#7C3AED', mark:'124,58,237', ui:'#E4DEFF'},
  {name:'Grape',     bg:['#7C3AED','#A78BFA','#C4B5FD'], text:'#FFFFFF', accent:'#FFFFFF', mark:'255,255,255', ui:'#7C3AED'},
  {name:'Ocean',     bg:['#2563EB','#60A5FA','#B9D9DC'], text:'#FFFFFF', accent:'#FFFFFF', mark:'255,255,255', ui:'#2563EB'},
  {name:'Ice',       bg:['#B9D9DC','#E4F4F6','#60A5FA'], text:'#1B2559', accent:'#573AFC', mark:'87,58,252',  ui:'#B9D9DC'},
  {name:'Dusk',      bg:['#312E81','#573AFC','#A78BFA'], text:'#FFFFFF', accent:'#C4B5FD', mark:'255,255,255', ui:'#312E81'},
  {name:'Indigo',    bg:['#1E1B4B','#4338CA','#818CF8'], text:'#FFFFFF', accent:'#B9D9DC', mark:'255,255,255', ui:'#4338CA'},
  {name:'Cloud',     bg:['#EEF2FF','#C7D2FE','#B9D9DC'], text:'#2B2640', accent:'#573AFC', mark:'87,58,252',  ui:'#C7D2FE'}
];

SM.FONT_GROUPS = [
  {name: 'Latin', fonts: ['Inter', 'Poppins', 'Space Grotesk', 'Outfit', 'Sora', 'Playfair Display', 'Montserrat', 'Raleway', 'Nunito', 'Lora', 'Bebas Neue', 'Pacifico', 'Dancing Script']},
  {name: 'Hindi, Marathi and other Indian scripts', fonts: ['Noto Sans Devanagari', 'Hind', 'Mukta', 'Baloo 2', 'Noto Sans Bengali', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Gujarati']},
  {name: 'Arabic, Japanese, Korean', fonts: ['Noto Sans Arabic', 'Noto Sans JP', 'Noto Sans KR']}
];
SM.FONTS = SM.FONT_GROUPS[0].fonts.slice(0, 6);   /* loaded up front; the rest load when used */
/* Load the fonts (and the right script subset) used by these text elements */
SM.ensureFonts = function(els){
  if(!document.fonts || !document.fonts.load) return Promise.resolve();
  var jobs = [];
  (els || []).forEach(function(e){
    if(e.type !== 'text' && e.type !== 'badge') return;
    var txt = (e.text || '') + ' ' + (e.sub || ''), f = e.font || 'Inter';
    [400, e.weight || 700].forEach(function(w){ jobs.push(document.fonts.load(w + ' 40px "' + f + '"', txt).catch(function(){})); });
  });
  return Promise.race([Promise.all(jobs), new Promise(function(r){ setTimeout(r, 3000); })]);
};

SM.BGS = [
  {id:'mesh', name:'Mesh'}, {id:'waves', name:'Waves'}, {id:'aurora', name:'Aurora'}, {id:'rings', name:'Rings'},
  {id:'blobs', name:'Blobs'}, {id:'dots', name:'Dots'}, {id:'stripes', name:'Stripes'}, {id:'lines', name:'Flow lines'},
  {id:'arcs', name:'Arcs'}, {id:'hex', name:'Hexagons'}, {id:'grid', name:'Grid'}, {id:'confetti', name:'Confetti'}
];

/* ---------- helpers ---------- */
var _uid = 0;
SM.uid = function(){ return 'e' + (++_uid) + Math.random().toString(36).slice(2, 6); };
function rng(seed){ var a = (seed|0) + 0x6D2B79F5; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lin(ctx, x0, y0, x1, y1, stops){ var g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(function(c, i){ g.addColorStop(i / Math.max(1, stops.length - 1), c); }); return g; }
function rgba(hex, a){ var h = hex.replace('#', ''); if(h.length === 3) h = h.split('').map(function(c){ return c + c; }).join(''); var n = parseInt(h, 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
SM.rgba = rgba;
function rr(ctx, x, y, w, h, r){ r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
SM.rr = rr;

/* ---------- background patterns (drawn in panorama coordinates) ---------- */
var PAT = {};
PAT.mesh = function(c, TW, H, W, p, r){
  var n = Math.max(4, Math.round(TW / W * 2));
  for(var k = 0; k < n; k++){
    var x = (k + .5) * TW / n + (r() - .5) * W * .5, y = r() * H, rad = H * (.3 + r() * .3);
    var col = p.bg[k % 3], g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rgba(col, .95)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};
PAT.waves = function(c, TW, H, W, p, r){
  var L = 6, ph = r() * 6;
  for(var l = 0; l < L; l++){
    var by = H * (.45 + l * .1), amp = H * (.04 + l * .008), f = Math.PI * 2 / (W * (1.5 - l * .08));
    c.beginPath(); c.moveTo(0, H);
    for(var x = 0; x <= TW + 24; x += 24) c.lineTo(x, by + Math.sin(x * f + ph + l) * amp);
    c.lineTo(TW + 24, H); c.closePath();
    c.fillStyle = l % 2 ? 'rgba(' + p.mark + ',.14)' : rgba(p.bg[(l + 1) % 3], .5); c.fill();
  }
};
PAT.aurora = function(c, TW, H, W, p, r){
  c.lineCap = 'round'; c.lineJoin = 'round';
  for(var k = 0; k < 4; k++){
    var pts = [], seg = Math.max(4, Math.round(TW / W * 3)), y0 = H * (.15 + k * .2);
    for(var i = 0; i <= seg; i++) pts.push([i * TW / seg, y0 + Math.sin(i * 1.3 + k * 2 + r()) * H * .13]);
    var col = p.bg[k % 3];
    [.2, .14, .09, .05].forEach(function(wd, j){
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for(var i = 1; i < pts.length; i++){ var m = pts[i - 1]; c.quadraticCurveTo(m[0], m[1], (m[0] + pts[i][0]) / 2, (m[1] + pts[i][1]) / 2); }
      c.strokeStyle = rgba(col, .11 + j * .04); c.lineWidth = H * wd; c.stroke();
    });
  }
};
PAT.rings = function(c, TW, H, W, p){
  var seams = Math.round(TW / W);
  for(var k = 0; k <= seams; k++){
    var cx = k * W, cy = H * (k % 2 ? .72 : .28);
    for(var rad = W * .2; rad < W * 1.6; rad += W * .17){
      c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.strokeStyle = 'rgba(' + p.mark + ',' + (.26 - rad / W * .1).toFixed(3) + ')'; c.lineWidth = W * .012; c.stroke();
    }
  }
};
PAT.blobs = function(c, TW, H, W, p, r){
  var seams = Math.round(TW / W);
  for(var k = 0; k <= seams; k++){
    var cx = k * W + (r() - .5) * W * .2, cy = H * (.15 + r() * .7), rad = W * (.45 + r() * .3), pts = 9;
    c.beginPath();
    for(var i = 0; i <= pts; i++){
      var a = i / pts * Math.PI * 2, rv = rad * (.8 + r() * .35), x = cx + Math.cos(a) * rv, y = cy + Math.sin(a) * rv;
      if(i) c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); else c.moveTo(x, y);
      var px = x, py = y;
    }
    c.closePath(); c.fillStyle = k % 2 ? 'rgba(' + p.mark + ',.16)' : rgba(p.bg[(k + 1) % 3], .55); c.fill();
  }
};
PAT.dots = function(c, TW, H, W, p){
  var sp = W / 16;
  for(var x = sp / 2; x < TW; x += sp) for(var y = sp / 2; y < H; y += sp){
    var v = .5 + .5 * Math.sin(x / W * 3.1 + y / H * 2.2), rad = sp * (.06 + v * .2);
    c.beginPath(); c.arc(x, y, rad, 0, 7); c.fillStyle = 'rgba(' + p.mark + ',' + (.1 + v * .25).toFixed(3) + ')'; c.fill();
  }
};
PAT.stripes = function(c, TW, H, W, p){
  c.save(); c.rotate(-.42); var bw = W * .09, ext = TW + H;
  for(var x = -H; x < ext; x += bw * 2){ c.fillStyle = 'rgba(' + p.mark + ',.11)'; c.fillRect(x, -H, bw, H * 3); }
  c.restore();
};
PAT.lines = function(c, TW, H, W, p){
  for(var k = 0; k < 16; k++){
    c.beginPath();
    for(var x = 0; x <= TW + 20; x += 20){ var y = H * (.08 + k * .055) + Math.sin(x / W * 2.4 + k * .35) * H * .09 + Math.sin(x / W * 5 + k) * H * .015; if(x) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = 'rgba(' + p.mark + ',' + (.1 + (k % 4) * .07) + ')'; c.lineWidth = W * .004; c.stroke();
  }
};
PAT.arcs = function(c, TW, H, W, p){
  var seams = Math.round(TW / W);
  for(var k = 0; k <= seams; k++){
    var cx = k * W, cy = H * (k % 2 ? .3 : .75);
    c.beginPath(); c.arc(cx, cy, H * .26, 0, 7); c.fillStyle = 'rgba(' + p.mark + ',.13)'; c.fill();
    c.beginPath(); c.arc(cx, cy, H * .4, 0, 7); c.strokeStyle = 'rgba(' + p.mark + ',.22)'; c.lineWidth = W * .018; c.stroke();
    c.beginPath(); c.arc(cx, cy, H * .52, 0, 7); c.strokeStyle = 'rgba(' + p.mark + ',.12)'; c.lineWidth = W * .01; c.stroke();
  }
};
PAT.hex = function(c, TW, H, W, p){
  var s = W / 8, hh = s * Math.sqrt(3) / 2;
  for(var row = -1; row * hh < H + hh; row++) for(var col = -1; col * s * 1.5 < TW + s; col++){
    var cx = col * s * 1.5, cy = row * hh * 2 + (col % 2 ? hh : 0), v = .5 + .5 * Math.sin(cx / W * 2.6 + cy / H * 3);
    c.beginPath();
    for(var i = 0; i < 6; i++){ var a = Math.PI / 3 * i, x = cx + Math.cos(a) * s * .92, y = cy + Math.sin(a) * s * .92; if(i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.closePath(); c.strokeStyle = 'rgba(' + p.mark + ',' + (.08 + v * .2).toFixed(3) + ')'; c.lineWidth = W * .004; c.stroke();
    if(v > .85){ c.fillStyle = 'rgba(' + p.mark + ',.08)'; c.fill(); }
  }
};
PAT.grid = function(c, TW, H, W, p){
  var sp = W / 9; c.lineWidth = W * .0025;
  for(var x = 0; x <= TW; x += sp){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.strokeStyle = 'rgba(' + p.mark + ',.14)'; c.stroke(); }
  for(var y = 0; y <= H; y += sp){ c.beginPath(); c.moveTo(0, y); c.lineTo(TW, y); c.strokeStyle = 'rgba(' + p.mark + ',.14)'; c.stroke(); }
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(p.bg[0], 0)); g.addColorStop(1, rgba(p.bg[1], .35)); c.fillStyle = g; c.fillRect(0, 0, TW, H);
};
PAT.confetti = function(c, TW, H, W, p, r){
  var n = Math.round(TW * H / (W * W) * 34);
  for(var i = 0; i < n; i++){
    var x = r() * TW, y = r() * H, s = W * (.012 + r() * .03), a = r() * 6, col = i % 3 === 0 ? 'rgba(' + p.mark + ',.55)' : rgba(p.bg[i % 3], .8);
    c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col;
    if(i % 3 === 0){ c.beginPath(); c.arc(0, 0, s * .6, 0, 7); c.fill(); }
    else if(i % 3 === 1){ rr(c, -s, -s / 2.6, s * 2, s / 1.3, s / 3); c.fill(); }
    else { c.beginPath(); c.moveTo(0, -s); c.lineTo(s, s * .7); c.lineTo(-s, s * .7); c.closePath(); c.fill(); }
    c.restore();
  }
};

function paintPattern(c, id, TW, H, W, p, seed){ (PAT[id] || PAT.mesh)(c, TW, H, W, p, rng(seed)); }

function makeCanvas(w, h){ var cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; }

/* Returns a bitmap of the background for the given view of the panorama.
   view = {x0, w} in panorama units, s = pixels per unit. */
var BGC = [];
var _grainTile = null;
function grainTile(){
  if(_grainTile) return _grainTile;
  var t = makeCanvas(128, 128), x = t.getContext('2d'), id = x.createImageData(128, 128), d = id.data;
  for(var i = 0; i < d.length; i += 4){ var v = (Math.random() * 255) | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  x.putImageData(id, 0, 0); return _grainTile = t;
}
SM.bgBitmap = function(bg, TW, H, W, view, s){
  var key = [JSON.stringify(bg && bg.imgKey ? {k: bg.imgKey, bl: bg.blur || 0, gr: bg.grain || 0} : bg), TW, H, W, view.x0, view.w, s.toFixed(4)].join('|');
  for(var i = 0; i < BGC.length; i++) if(BGC[i].k === key){ var hit = BGC.splice(i, 1)[0]; BGC.push(hit); return hit.cv; }
  var cv = makeCanvas(view.w * s, H * s), c = cv.getContext('2d');
  c.setTransform(s, 0, 0, s, -view.x0 * s, 0);
  var p = SM.PALS[bg.pal] || SM.PALS[0];
  var bl = bg.blur ? Math.max(0, Math.min(40, +bg.blur)) : 0;
  if(bl){ c.save(); c.filter = 'blur(' + (bl * s).toFixed(1) + 'px)'; }
  if(bg.img && SM.IMGS[bg.img]){
    var im = SM.IMGS[bg.img], k = Math.max(TW / im.width, H / im.height), dw = im.width * k, dh = im.height * k;
    c.drawImage(im, (TW - dw) / 2, (H - dh) / 2, dw, dh);
  } else {
    c.fillStyle = lin(c, 0, 0, TW, H, p.bg); c.fillRect(view.x0 - 2, 0, view.w + 4, H);
    if(bg.b && bg.b !== 'none'){
      var A = makeCanvas(cv.width, cv.height), B = makeCanvas(cv.width, cv.height);
      [[A, bg.a, 1], [B, bg.b, 2]].forEach(function(t){
        var cc = t[0].getContext('2d'); cc.setTransform(s, 0, 0, s, -view.x0 * s, 0);
        paintPattern(cc, t[1], TW, H, W, p, (bg.seed || 1) * t[2]);
        cc.globalCompositeOperation = 'destination-in'; cc.setTransform(1, 0, 0, 1, 0, 0);
        /* mask in pixel space: A fades out across the middle of the panorama, B fades in */
        var x0 = (TW * .22 - view.x0) * s, x1 = (TW * .78 - view.x0) * s, g = cc.createLinearGradient(x0, 0, Math.max(x1, x0 + 1), 0);
        if(t[2] === 1){ g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); } else { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); }
        cc.fillStyle = g; cc.fillRect(0, 0, cv.width, cv.height);
      });
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(A, 0, 0); c.drawImage(B, 0, 0);
    } else paintPattern(c, bg.a || 'mesh', TW, H, W, p, bg.seed || 1);
  }
  if(bl) c.restore();
  if(bg.grain && +bg.grain > 0){
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = Math.min(0.45, (+bg.grain) / 220);
    c.fillStyle = c.createPattern(grainTile(), 'repeat');
    c.fillRect(0, 0, cv.width, cv.height);
    c.restore();
  }
  BGC.push({k: key, cv: cv}); if(BGC.length > 14) BGC.shift();
  return cv;
};
SM.clearBgCache = function(){ BGC.length = 0; };

/* ---------- device frames ---------- */
SM.IMGS = {};      /* id -> HTMLImageElement (screenshots, uploaded images, external frames) */
SM.CUSTOM_FRAMES = [];   /* from assets/frames/frames.json */
SM.FRAME_COLORS = [
  {id:'black', c:'#1c1c1e'}, {id:'white', c:'#f5f5f7'}, {id:'silver', c:'#d9dce1'},
  {id:'purple', c:'#A78BFA'}, {id:'blue', c:'#60A5FA'}, {id:'indigo', c:'#573AFC'}
];
SM.FRAME_TYPES = [{id:'iphone', name:'iPhone'}, {id:'android', name:'Android'}, {id:'ipad', name:'iPad'}, {id:'plain', name:'Screen only'}];

var _dm = null;
function modelOf(el){
  if(!el.model) return null;
  if(!_dm){ _dm = {}; (SM.DEVICES || []).forEach(function(d){ _dm[d.id] = d; }); }
  return _dm[el.model] || null;
}
SM.modelOf = modelOf;
/* geometry as fractions of the device width */
function geom(el){
  var m = modelOf(el);
  if(m){
    var bf = Math.max(.022, Math.min(.06, m.bezel / (m.w + 2 * m.bezel))), classic = m.front === 'classic';
    var top = classic ? .17 : bf, ratio = classic ? (m.h / m.w) * (1 - 2 * bf) + top * 2 : (m.h + 2 * m.bezel) / (m.w + 2 * m.bezel);
    var br = m.front === 'tablet' ? .05 : classic ? .085 : m.front === 'fold' ? .07 : m.shape === 'squared' ? .06 : m.platform === 'ios' ? .155 : .11;
    return {ratio: ratio, bf: bf, top: top, bot: top, br: br, front: m.front, platform: m.platform, kind: m.kind};
  }
  var t = el.frame || 'iphone';
  if(t === 'android') return {ratio: 2.08, bf: .036, top: .036, bot: .036, br: .1, front: 'punch', platform: 'android', kind: 'phone'};
  if(t === 'ipad') return {ratio: 1.34, bf: .03, top: .03, bot: .03, br: .05, front: 'tablet', platform: 'ios', kind: 'tablet'};
  if(t === 'plain') return {ratio: 2.17, bf: 0, top: 0, bot: 0, br: .09, front: 'none', platform: 'ios', kind: 'phone'};
  if(t === 'laptop') return {ratio: .69, front: 'laptop'};
  if(t === 'browser') return {ratio: .66, front: 'browser'};
  return {ratio: 2.1, bf: .036, top: .036, bot: .036, br: .14, front: 'island', platform: 'ios', kind: 'phone'};
}
SM.deviceRatio = function(el){
  if(el.frame && el.frame.indexOf('custom:') === 0){ var f = customFrame(el.frame); if(f && f.w && f.h) return f.h / f.w; }
  return geom(el).ratio;
};
function customFrame(id){ var n = id.slice(7); for(var i = 0; i < SM.CUSTOM_FRAMES.length; i++) if(SM.CUSTOM_FRAMES[i].id === n) return SM.CUSTOM_FRAMES[i]; return null; }

function drawPlaceholder(c, x, y, w, h, acc, v){
  c.save(); rr(c, x, y, w, h, 0); c.clip();
  c.fillStyle = '#F7F5FF'; c.fillRect(x, y, w, h);
  if(w > h * 1.15){ /* wide screen: dashboard */
    var q = h / 100;
    c.fillStyle = '#fff'; c.fillRect(x, y, w * .17, h);
    for(var s1 = 0; s1 < 5; s1++){ c.fillStyle = s1 === v % 5 ? acc : '#E4DEFF'; rr(c, x + w * .02, y + q * (12 + s1 * 12), w * .13, q * 7, q * 3); c.fill(); }
    c.fillStyle = lin(c, x + w * .17, y, x + w, y, [acc, '#A78BFA']); c.fillRect(x + w * .17, y, w * .83, q * 14);
    var cw = (w * .83 - q * 16) / 3;
    for(var k = 0; k < 3; k++){ c.fillStyle = '#fff'; c.shadowColor = 'rgba(87,58,252,.12)'; c.shadowBlur = q * 3; rr(c, x + w * .17 + q * 4 + k * (cw + q * 4), y + q * 20, cw, q * 22, q * 3); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = k === 1 ? '#60A5FA' : acc; rr(c, x + w * .17 + q * 8 + k * (cw + q * 4), y + q * 25, cw * .4, q * 4, q * 2); c.fill(); }
    c.fillStyle = '#fff'; rr(c, x + w * .17 + q * 4, y + q * 48, w * .83 - q * 8, q * 46, q * 3); c.fill();
    c.strokeStyle = acc; c.lineWidth = q * .9; c.beginPath();
    for(var i2 = 0; i2 <= 12; i2++){ var px2 = x + w * .17 + q * 10 + i2 * (w * .83 - q * 20) / 12, py2 = y + q * 86 - (Math.sin(i2 * .7) * .5 + .5) * q * 22 - i2 * q * 1.4; if(i2) c.lineTo(px2, py2); else c.moveTo(px2, py2); }
    c.stroke(); c.restore(); return;
  }
  var u = w / 100, top = h * .2;
  c.fillStyle = lin(c, x, y, x + w, y + top, [acc, '#A78BFA']); c.fillRect(x, y, w, top);
  c.fillStyle = 'rgba(255,255,255,.9)'; rr(c, x + 8 * u, y + top * .52, 34 * u, 5 * u, 2.5 * u); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, x + 8 * u, y + top * .52 + 8 * u, 22 * u, 3.5 * u, 2 * u); c.fill();
  var cy = y + top + 6 * u, i;
  function card(yy, hh){ c.fillStyle = '#fff'; c.shadowColor = 'rgba(87,58,252,.12)'; c.shadowBlur = 5 * u; c.shadowOffsetY = 1.5 * u; rr(c, x + 6 * u, yy, w - 12 * u, hh, 5 * u); c.fill(); c.shadowColor = 'transparent'; }
  if(v % 4 === 0){
    for(i = 0; i < 5; i++){ card(cy, 15 * u); c.fillStyle = i % 2 ? '#60A5FA' : acc; c.beginPath(); c.arc(x + 15 * u, cy + 7.5 * u, 4.5 * u, 0, 7); c.fill(); c.fillStyle = '#D9D3F2'; rr(c, x + 24 * u, cy + 4.5 * u, 40 * u, 3.4 * u, 1.7 * u); c.fill(); rr(c, x + 24 * u, cy + 9.5 * u, 26 * u, 2.8 * u, 1.4 * u); c.fill(); cy += 18 * u; }
  } else if(v % 4 === 1){
    var cw = (w - 18 * u) / 2;
    for(i = 0; i < 6; i++){ var gx = x + 6 * u + (i % 2) * (cw + 6 * u), gy = cy + Math.floor(i / 2) * (cw * .9 + 6 * u); c.fillStyle = '#fff'; rr(c, gx, gy, cw, cw * .9, 5 * u); c.fill(); c.fillStyle = i % 3 === 0 ? acc : i % 3 === 1 ? '#60A5FA' : '#C4B5FD'; rr(c, gx + 4 * u, gy + 4 * u, cw - 8 * u, cw * .5, 4 * u); c.fill(); c.fillStyle = '#D9D3F2'; rr(c, gx + 4 * u, gy + cw * .66, cw * .6, 3 * u, 1.5 * u); c.fill(); }
  } else if(v % 4 === 2){
    card(cy, 44 * u); c.strokeStyle = acc; c.lineWidth = 1.6 * u; c.beginPath();
    for(i = 0; i <= 10; i++){ var px = x + 12 * u + i * (w - 24 * u) / 10, py = cy + 34 * u - (Math.sin(i * .8) * .5 + .5) * 18 * u - i * 1.2 * u; if(i) c.lineTo(px, py); else c.moveTo(px, py); }
    c.stroke(); cy += 50 * u;
    for(i = 0; i < 3; i++){ card(cy, 14 * u); c.fillStyle = '#D9D3F2'; rr(c, x + 12 * u, cy + 5 * u, 44 * u, 3.4 * u, 1.7 * u); c.fill(); c.fillStyle = acc; rr(c, x + w - 30 * u, cy + 4.5 * u, 18 * u, 5 * u, 2.5 * u); c.fill(); cy += 17 * u; }
  } else {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w / 2, cy + 14 * u, 13 * u, 0, 7); c.fill(); c.fillStyle = acc; c.beginPath(); c.arc(x + w / 2, cy + 14 * u, 10 * u, 0, 7); c.fill(); cy += 36 * u;
    for(i = 0; i < 4; i++){ card(cy, 13 * u); c.fillStyle = '#D9D3F2'; rr(c, x + 12 * u, cy + 4.8 * u, 50 * u, 3.4 * u, 1.7 * u); c.fill(); cy += 16 * u; }
  }
  c.fillStyle = '#fff'; c.fillRect(x, y + h - 13 * u, w, 13 * u);
  for(i = 0; i < 4; i++){ c.fillStyle = i === (v % 4) ? acc : '#D9D3F2'; c.beginPath(); c.arc(x + w * (i + .5) / 4, y + h - 6.5 * u, 2.6 * u, 0, 7); c.fill(); }
  c.restore();
}

function drawShot(c, img, x, y, w, h){
  var k = Math.max(w / img.width, h / img.height), dw = img.width * k, dh = img.height * k;
  c.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

SM.drawDevice = function(c, el, env){
  if((el.yaw || el.pitch) && !env._flat){ draw3D(c, el, env); return; }
  var w = el.w, ratio = SM.deviceRatio(el), h = w * ratio, x = -w / 2, y = -h / 2, s = env.s || 1;
  var img = el.imgId && SM.IMGS[el.imgId] || (el.slot != null && env.shots && SM.IMGS[env.shots[el.slot]]) || null;
  var acc = env.accent || '#573AFC', v = (el.slot != null ? el.slot : 0) + (el.role === 'second' ? 2 : 0);
  var sh = el.shadow !== false;
  if(el.frame && el.frame.indexOf('custom:') === 0){
    var f = customFrame(el.frame), fim = f && SM.IMGS['frame:' + f.id];
    if(f && fim){
      if(sh){ c.save(); c.shadowColor = 'rgba(20,10,60,.32)'; c.shadowBlur = w * .07 * s; c.shadowOffsetY = w * .03 * s; c.fillStyle = '#000'; rr(c, x + w * f.screen.x, y + h * f.screen.y, w * f.screen.w, h * f.screen.h, w * (f.screen.r || 0)); c.fill(); c.restore(); }
      c.save(); rr(c, x + w * f.screen.x, y + h * f.screen.y, w * f.screen.w, h * f.screen.h, w * (f.screen.r || 0)); c.clip();
      if(img) drawShot(c, img, x + w * f.screen.x, y + h * f.screen.y, w * f.screen.w, h * f.screen.h); else drawPlaceholder(c, x + w * f.screen.x, y + h * f.screen.y, w * f.screen.w, h * f.screen.h, acc, v);
      c.restore(); c.drawImage(fim, x, y, w, h); return;
    }
  }
  var g = geom(el), col = el.color || '#1c1c1e';
  if(g.front === 'laptop'){ drawLaptop(c, el, w, h, img, acc, v, sh, s, col); return; }
  if(g.front === 'browser'){ drawBrowser(c, el, w, h, img, acc, v, sh, s, col); return; }
  var bez = w * g.bf, topB = w * g.top, botB = w * g.bot, br = w * g.br;
  var sx = x + bez, sy = y + topB, sw = w - bez * 2, sh2 = h - topB - botB, sr = g.front === 'classic' ? w * .01 : Math.max(0, br - bez);
  if(g.front !== 'none'){
    c.fillStyle = shade(col, -18);
    if(g.kind === 'phone' && g.platform === 'ios' && g.front !== 'classic'){ rr(c, x - w * .012, y + h * .17, w * .014, h * .035, w * .006); c.fill(); rr(c, x - w * .012, y + h * .23, w * .014, h * .06, w * .006); c.fill(); rr(c, x - w * .012, y + h * .3, w * .014, h * .06, w * .006); c.fill(); rr(c, x + w - w * .002, y + h * .25, w * .014, h * .09, w * .006); c.fill(); }
    else if(g.kind === 'phone'){ rr(c, x + w - w * .002, y + h * .2, w * .013, h * .05, w * .006); c.fill(); rr(c, x + w - w * .002, y + h * .28, w * .013, h * .09, w * .006); c.fill(); }
    else if(g.kind === 'tablet'){ rr(c, x + w * .78, y - w * .01, w * .08, w * .012, w * .006); c.fill(); }
  }
  c.save();
  if(sh){ c.shadowColor = 'rgba(20,10,60,.34)'; c.shadowBlur = w * .08 * s; c.shadowOffsetY = w * .035 * s; }
  rr(c, x, y, w, h, br); c.fillStyle = col; c.fill(); c.restore();
  if(g.front !== 'none'){
    var gr = c.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.4, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.12)');
    rr(c, x, y, w, h, br); c.fillStyle = gr; c.fill();
    rr(c, x + w * .004, y + w * .004, w - w * .008, h - w * .008, br - w * .004); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = w * .004; c.stroke();
  }
  c.save(); rr(c, sx, sy, sw, sh2, sr); c.clip();
  if(img) drawShot(c, img, sx, sy, sw, sh2); else drawPlaceholder(c, sx, sy, sw, sh2, acc, v);
  if(g.front === 'notch'){ c.fillStyle = '#05050a'; c.beginPath(); var nw = w * .5, nh = w * .075, nx = x + w / 2 - nw / 2, ny = sy; c.moveTo(nx, ny); c.lineTo(nx + nw, ny); c.arcTo(nx + nw, ny + nh, nx + nw - nh, ny + nh, nh * .7); c.lineTo(nx + nh, ny + nh); c.arcTo(nx, ny + nh, nx, ny, nh * .7); c.closePath(); c.fill(); }
  c.restore();
  if(g.front === 'island'){ rr(c, x + w / 2 - w * .14, sy + w * .03, w * .28, w * .08, w * .04); c.fillStyle = '#05050a'; c.fill(); }
  else if(g.front === 'punch'){ c.beginPath(); c.arc(x + w / 2, sy + w * .05, w * .022, 0, 7); c.fillStyle = '#05050a'; c.fill(); }
  else if(g.front === 'fold'){ c.beginPath(); c.arc(x + w * .8, sy + w * .05, w * .02, 0, 7); c.fillStyle = '#05050a'; c.fill(); }
  else if(g.front === 'tablet'){ c.beginPath(); c.arc(x + w / 2, y + topB / 2, w * .007, 0, 7); c.fillStyle = '#05050a'; c.fill(); }
  else if(g.front === 'classic'){
    rr(c, x + w / 2 - w * .09, y + topB * .62, w * .18, w * .016, w * .008); c.fillStyle = shade(col, 30); c.fill();
    c.beginPath(); c.arc(x + w / 2 - w * .16, y + topB * .62 + w * .008, w * .013, 0, 7); c.fillStyle = shade(col, 30); c.fill();
    c.beginPath(); c.arc(x + w / 2, y + h - botB / 2, w * .065, 0, 7); c.strokeStyle = shade(col, 45); c.lineWidth = w * .006; c.stroke();
  }
};

function drawLaptop(c, el, w, h, img, acc, v, sh, s, col){
  var lid = w * .64, base = h - lid, bz = w * .022, x = -w / 2, y = -h / 2, col2 = el.color && el.color !== '#1c1c1e' ? col : '#d9dce1';
  c.save();
  if(sh){ c.shadowColor = 'rgba(20,10,60,.34)'; c.shadowBlur = w * .07 * s; c.shadowOffsetY = w * .03 * s; }
  rr(c, x, y, w, lid, w * .03); c.fillStyle = col2 === '#d9dce1' ? '#2a2a30' : col2; c.fill(); c.restore();
  var sx = x + bz, sy = y + bz, sw = w - bz * 2, sh2 = lid - bz * 2;
  c.save(); rr(c, sx, sy, sw, sh2, w * .008); c.clip(); if(img) drawShot(c, img, sx, sy, sw, sh2); else drawPlaceholder(c, sx, sy, sw, sh2, acc, v); c.restore();
  c.beginPath(); c.arc(x + w / 2, y + bz / 2, w * .004, 0, 7); c.fillStyle = '#555a66'; c.fill();
  var bx = x - w * .06, bw = w * 1.12, by = y + lid, g = c.createLinearGradient(0, by, 0, by + base); g.addColorStop(0, '#eceef3'); g.addColorStop(1, '#b9bdc8');
  c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + bw, by); c.lineTo(bx + bw - base * .3, by + base); c.arcTo(bx + bw - base * 1.6, by + base * 1.1, bx + bw - base * 2.2, by + base, base); c.lineTo(bx + base * 2.2, by + base); c.arcTo(bx + base * 1.6, by + base * 1.1, bx + base * .3, by + base, base); c.closePath(); c.fillStyle = g; c.fill();
  rr(c, -w * .08, by, w * .16, base * .6, base * .3); c.fillStyle = 'rgba(80,84,100,.35)'; c.fill();
}
function drawBrowser(c, el, w, h, img, acc, v, sh, s, col){
  var x = -w / 2, y = -h / 2, bar = w * .06, r = w * .022, dark = el.color && /^#(1|2|3)/i.test(el.color);
  c.save();
  if(sh){ c.shadowColor = 'rgba(20,10,60,.3)'; c.shadowBlur = w * .06 * s; c.shadowOffsetY = w * .025 * s; }
  rr(c, x, y, w, h, r); c.fillStyle = dark ? '#23232b' : '#ffffff'; c.fill(); c.restore();
  c.save(); rr(c, x, y, w, h, r); c.clip();
  c.fillStyle = dark ? '#2e2e38' : '#EEF0F7'; c.fillRect(x, y, w, bar);
  ['#A78BFA', '#60A5FA', '#B9D9DC'].forEach(function(cc, i){ c.beginPath(); c.arc(x + bar * (.55 + i * .5), y + bar / 2, w * .009, 0, 7); c.fillStyle = cc; c.fill(); });
  rr(c, x + w * .16, y + bar * .22, w * .62, bar * .56, bar * .28); c.fillStyle = dark ? '#3d3d4a' : '#fff'; c.fill();
  if(img) drawShot(c, img, x, y + bar, w, h - bar); else drawPlaceholder(c, x, y + bar, w, h - bar, acc, v);
  c.restore();
}

/* 3D tilt: the flat device is drawn once, then warped with a simple perspective strip transform */
function draw3D(c, el, env){
  var sc = Math.max(.04, env.s || 1), w = el.w, h = w * SM.deviceRatio(el);
  var fw = Math.ceil(w * sc), fh = Math.ceil(h * sc), F = makeCanvas(fw + 12, fh + 12), fc = F.getContext('2d');
  fc.translate(F.width / 2, F.height / 2); fc.scale(sc, sc);
  var flat = Object.assign({}, el, {yaw: 0, pitch: 0, shadow: false});
  SM.drawDevice(fc, flat, {s: sc, shots: env.shots, accent: env.accent, _flat: true});
  var yaw = (el.yaw || 0) * Math.PI / 180, pit = (el.pitch || 0) * Math.PI / 180, d = 3.2, k = w * sc;
  var OW = Math.ceil(F.width * 1.5), OH = Math.ceil(F.height * 1.4), G = makeCanvas(OW, OH), gc = G.getContext('2d'), N = Math.max(60, Math.min(180, Math.round(F.width / 5)));
  gc.imageSmoothingQuality = 'high';
  for(var i = 0; i < N; i++){
    var u0 = i / N - .5, u1 = (i + 1) / N - .5, fa = d / (d + u0 * Math.sin(yaw)), fb = d / (d + u1 * Math.sin(yaw)), fm = (fa + fb) / 2;
    var X0 = u0 * Math.cos(yaw) * fa * k, X1 = u1 * Math.cos(yaw) * fb * k;
    gc.drawImage(F, i * F.width / N, 0, F.width / N + .5, F.height, OW / 2 + Math.min(X0, X1), OH / 2 - F.height * fm / 2, Math.abs(X1 - X0) + 1.2, F.height * fm);
  }
  var H = makeCanvas(OW, OH), hc = H.getContext('2d'), M = Math.max(60, Math.min(220, Math.round(OH / 5)));
  hc.imageSmoothingQuality = 'high';
  for(var j = 0; j < M; j++){
    var v0 = (j / M - .5) * OH / k, v1 = ((j + 1) / M - .5) * OH / k, fa2 = d / (d + v0 * Math.sin(pit)), fb2 = d / (d + v1 * Math.sin(pit)), fm2 = (fa2 + fb2) / 2;
    var Y0 = v0 * Math.cos(pit) * fa2 * k, Y1 = v1 * Math.cos(pit) * fb2 * k;
    hc.drawImage(G, 0, j * OH / M, OW, OH / M + .5, OW / 2 - OW * fm2 / 2, OH / 2 + Math.min(Y0, Y1), OW * fm2, Math.abs(Y1 - Y0) + 1.2);
  }
  c.save();
  if(el.shadow !== false){ c.shadowColor = 'rgba(20,10,60,.38)'; c.shadowBlur = w * .09 * sc; c.shadowOffsetY = w * .04 * sc; }
  c.drawImage(H, -OW / 2 / sc, -OH / 2 / sc, OW / sc, OH / sc);
  c.restore();
}
function shade(hex, amt){ var h = hex.replace('#', ''); if(h.length === 3) h = h.split('').map(function(c){ return c + c; }).join(''); var n = parseInt(h, 16), r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, (n >> 8 & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt)); return 'rgb(' + r + ',' + g + ',' + b + ')'; }

/* ---------- text ---------- */
var _mc = document.createElement('canvas').getContext('2d');
function wrap(c, text, maxW){
  var out = [];
  String(text || '').split('\n').forEach(function(par){
    var words = par.split(' '), line = '';
    words.forEach(function(wd){ var t = line ? line + ' ' + wd : wd; if(c.measureText(t).width > maxW && line){ out.push(line); line = wd; } else line = t; });
    out.push(line);
  });
  return out;
}
SM.layoutText = function(el, c){
  c = c || _mc;
  c.font = (el.weight || 700) + ' ' + el.size + 'px "' + (el.font || 'Inter') + '", sans-serif';
  var hl = wrap(c, el.text, el.w), sl = [];
  var h = hl.length * el.size * 1.14;
  if(el.sub){ c.font = '400 ' + (el.subSize || el.size * .46) + 'px "' + (el.font || 'Inter') + '", sans-serif'; sl = wrap(c, el.sub, el.w); h += el.size * .22 + sl.length * (el.subSize || el.size * .46) * 1.32; }
  return {hl: hl, sl: sl, h: h};
};
function normWord(w){ try{ return w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }catch(e){ return w.toLowerCase().replace(/[^a-z0-9]/g, ''); } }
function hlSet(el){ var o = {}; String(el.hl || '').split(/[\s,]+/).forEach(function(w){ var n = normWord(w); if(n) o[n] = 1; }); return o; }
function textFill(c, el){
  if(!el.grad) return el.color || '#fff';
  var g = c.createLinearGradient(-el.w / 2, 0, el.w / 2, Math.max(1, el._h || el.size * 2));
  g.addColorStop(0, el.gc1 || '#573AFC'); g.addColorStop(1, el.gc2 || '#60A5FA'); return g;
}
function drawLine(c, t, x, y, a, hl, base, hlc){
  if(!hl){ c.fillStyle = base; c.fillText(t, x, y); return; }
  var words = t.split(' '), sp = c.measureText(' ').width, tw = c.measureText(t).width, cx = a === 'left' ? x : a === 'right' ? x - tw : x - tw / 2;
  c.textAlign = 'left';
  words.forEach(function(wd){ c.fillStyle = hl[normWord(wd)] ? hlc : base; c.fillText(wd, cx, y); cx += c.measureText(wd).width + sp; });
  c.textAlign = a;
}
SM.drawText = function(c, el, env){
  var L = SM.layoutText(el, c), a = el.align || 'center', x = a === 'left' ? -el.w / 2 : a === 'right' ? el.w / 2 : 0, s = env && env.s || 1;
  el._h = L.h; c.textAlign = a; c.textBaseline = 'top';
  if(el.tshadow){ c.shadowColor = 'rgba(15,10,50,.4)'; c.shadowBlur = el.size * .14 * s; c.shadowOffsetY = el.size * .05 * s; }
  var fill = textFill(c, el), hl = el.hl ? hlSet(el) : null, hlc = el.hlColor || '#FFD166';
  c.font = (el.weight || 700) + ' ' + el.size + 'px "' + (el.font || 'Inter') + '", sans-serif';
  var y = 0;
  L.hl.forEach(function(t){ if(el._edit !== 'text') drawLine(c, t, x, y, a, hl, fill, hlc); y += el.size * 1.14; });
  if(L.sl.length){
    var ss = el.subSize || el.size * .46; y += el.size * .22; c.font = '400 ' + ss + 'px "' + (el.font || 'Inter') + '", sans-serif'; c.globalAlpha *= .78;
    L.sl.forEach(function(t){ if(el._edit !== 'sub'){ c.fillStyle = el.grad ? fill : (el.color || '#fff'); c.fillText(t, x, y); } y += ss * 1.32; });
  }
};

/* ---------- shapes ---------- */
SM.SHAPES = [{id:'circle', name:'Circle'}, {id:'ring', name:'Ring'}, {id:'rect', name:'Rounded'}, {id:'pill', name:'Pill'}, {id:'blob', name:'Blob'}, {id:'star', name:'Star'}, {id:'heart', name:'Heart'}, {id:'bolt', name:'Bolt'}, {id:'check', name:'Check'}, {id:'arrow', name:'Arrow'}];
SM.drawShape = function(c, el){
  var w = el.w, h = el.h, x = -w / 2, y = -h / 2, g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, el.c1 || '#A78BFA'); g.addColorStop(1, el.c2 || '#60A5FA'); c.fillStyle = g; c.strokeStyle = g;
  switch(el.shape){
    case 'circle': c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); c.fill(); break;
    case 'ring': c.lineWidth = Math.min(w, h) * .16; c.beginPath(); c.ellipse(0, 0, w / 2 - c.lineWidth / 2, h / 2 - c.lineWidth / 2, 0, 0, 7); c.stroke(); break;
    case 'rect': rr(c, x, y, w, h, Math.min(w, h) * .26); c.fill(); break;
    case 'pill': rr(c, x, y, w, h, h / 2); c.fill(); break;
    case 'blob': c.beginPath(); for(var i = 0; i <= 8; i++){ var a = i / 8 * 6.2832, rv = .5 + .08 * Math.sin(i * 2.3 + 1) + .06 * Math.cos(i * 3.1), px = Math.cos(a) * rv * w, py = Math.sin(a) * rv * h; if(i) c.quadraticCurveTo(lx, ly, (lx + px) / 2, (ly + py) / 2); else c.moveTo(px, py); var lx = px, ly = py; } c.closePath(); c.fill(); break;
    case 'star': c.beginPath(); for(var k = 0; k < 10; k++){ var ang = -Math.PI / 2 + k * Math.PI / 5, r2 = k % 2 ? .22 : .5; var sx = Math.cos(ang) * r2 * w, sy = Math.sin(ang) * r2 * h; if(k) c.lineTo(sx, sy); else c.moveTo(sx, sy); } c.closePath(); c.fill(); break;
    case 'heart': c.beginPath(); c.moveTo(0, h * .38); c.bezierCurveTo(-w * .62, -h * .05, -w * .32, -h * .5, 0, -h * .2); c.bezierCurveTo(w * .32, -h * .5, w * .62, -h * .05, 0, h * .38); c.closePath(); c.fill(); break;
    case 'bolt': c.beginPath(); c.moveTo(w * .12, -h * .5); c.lineTo(-w * .32, h * .06); c.lineTo(-w * .02, h * .06); c.lineTo(-w * .14, h * .5); c.lineTo(w * .34, -h * .1); c.lineTo(w * .04, -h * .1); c.closePath(); c.fill(); break;
    case 'check': c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.min(w, h) * .16; c.beginPath(); c.moveTo(-w * .34, 0); c.lineTo(-w * .08, h * .27); c.lineTo(w * .36, -h * .26); c.stroke(); break;
    case 'arrow': c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.min(w, h) * .14; c.beginPath(); c.moveTo(-w * .4, 0); c.lineTo(w * .4, 0); c.moveTo(w * .12, -h * .3); c.lineTo(w * .4, 0); c.lineTo(w * .12, h * .3); c.stroke(); break;
  }
};

/* ---------- app icon ---------- */
SM.drawAppIcon = function(c, el, env){
  var w = el.w, x = -w / 2, r = w * .2237, im = el.imgId && SM.IMGS[el.imgId], s = env && env.s || 1;
  c.save();
  if(el.shadow !== false){ c.shadowColor = 'rgba(20,10,60,.32)'; c.shadowBlur = w * .09 * s; c.shadowOffsetY = w * .04 * s; }
  rr(c, x, x, w, w, r); c.fillStyle = '#573AFC'; c.fill(); c.restore();
  c.save(); rr(c, x, x, w, w, r); c.clip();
  if(im){ var k = Math.max(w / im.width, w / im.height), dw = im.width * k, dh = im.height * k; c.drawImage(im, -dw / 2, -dh / 2, dw, dh); }
  else {
    var g = c.createLinearGradient(x, x, x + w, x + w); g.addColorStop(0, el.c1 || '#573AFC'); g.addColorStop(1, el.c2 || '#60A5FA'); c.fillStyle = g; c.fillRect(x, x, w, w);
    c.beginPath(); c.arc(x + w * .85, x + w * .12, w * .45, 0, 7); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w * .06, -w * .3); c.lineTo(-w * .2, w * .04); c.lineTo(-w * .02, w * .04); c.lineTo(-w * .08, w * .3); c.lineTo(w * .2, -w * .06); c.lineTo(w * .02, -w * .06); c.closePath(); c.fill();
  }
  c.restore();
};

/* ---------- elements ---------- */
SM.bounds = function(el){
  if(el.type === 'text'){ SM.layoutText(el); var L = SM.layoutText(el); el._h = L.h; return {x0: -el.w / 2, y0: 0, x1: el.w / 2, y1: L.h}; }
  var h = SM.elHeight(el); return {x0: -el.w / 2, y0: -h / 2, x1: el.w / 2, y1: h / 2};
};
SM.elHeight = function(el){
  if(el.type === 'appicon') return el.w;
  if(el.type === 'device') return el.w * SM.deviceRatio(el);
  if(el.type === 'image'){ var im = SM.IMGS[el.imgId]; return im ? el.w * im.height / im.width : el.w; }
  if(el.type === 'badge') return el.size * 1.9;
  return el.h || el.w;
};
/* brand colour for stickers and elements: stickers keep their shading, flat elements become one colour */
SM._tc = {};
SM.tinted = function(id, im, hex){
  var key = id + '|' + hex; if(SM._tc[key]) return SM._tc[key];
  var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 640 / Math.max(w, h)); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var x = cv.getContext('2d');
  var g = String(id).indexOf('g:') === 0 ? SM.GRAPHICS.filter(function(q){ return 'g:' + q.id === id; })[0] : null, flat = g && g.type === 'element';
  x.drawImage(im, 0, 0, w, h);
  if(flat){ x.globalCompositeOperation = 'source-in'; x.fillStyle = hex; x.fillRect(0, 0, w, h); }
  else { x.globalCompositeOperation = 'color'; x.fillStyle = hex; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, w, h); }
  SM._tc[key] = cv; return cv;
};
SM.drawElement = function(c, el, env){
  c.save(); c.translate(el.x, el.y); if(el.rot) c.rotate(el.rot * Math.PI / 180); c.globalAlpha = el.op == null ? 1 : el.op;
  if(el.type === 'device') SM.drawDevice(c, el, env);
  else if(el.type === 'text') SM.drawText(c, el, env);
  else if(el.type === 'appicon') SM.drawAppIcon(c, el, env);
  else if(el.type === 'shape') SM.drawShape(c, el);
  else if(el.type === 'image'){ var im = SM.IMGS[el.imgId]; if(im){ var h = el.w * im.height / im.width; c.save(); if(el.shadow){ c.shadowColor = 'rgba(20,10,60,.3)'; c.shadowBlur = el.w * .05 * (env.s || 1); c.shadowOffsetY = el.w * .02 * (env.s || 1); } rr(c, -el.w / 2, -h / 2, el.w, h, (el.radius || 0) * el.w); c.clip(); c.drawImage(el.tint ? SM.tinted(el.imgId, im, el.tint) : im, -el.w / 2, -h / 2, el.w, h); c.restore(); } }
  else if(el.type === 'badge'){
    c.font = '700 ' + el.size + 'px "' + (el.font || 'Inter') + '", sans-serif'; var tw = c.measureText(el.text).width, bw = tw + el.size * 1.6, bh = el.size * 1.9;
    el.w = bw; c.save(); c.shadowColor = 'rgba(20,10,60,.25)'; c.shadowBlur = el.size * .6 * (env.s || 1); c.shadowOffsetY = el.size * .2 * (env.s || 1);
    var g = c.createLinearGradient(-bw / 2, 0, bw / 2, 0); g.addColorStop(0, el.c1 || '#573AFC'); g.addColorStop(1, el.c2 || '#7C3AED'); rr(c, -bw / 2, -bh / 2, bw, bh, bh / 2); c.fillStyle = g; c.fill(); c.restore();
    c.fillStyle = el.color || '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(el.text, 0, 0);
  }
  c.restore();
};
SM.drawElements = function(c, els, env){
  els.forEach(function(el, i){
    if(el.hidden) return;
    var a = env.anim && env.anim(el, i); if(!a){ SM.drawElement(c, el, env); return; }
    if(a.alpha <= 0.002) return;
    var cp = Object.assign({}, el, {op: (el.op == null ? 1 : el.op) * a.alpha, x: el.x + (a.dx || 0), y: el.y + (a.dy || 0), rot: (el.rot || 0) + (a.rot || 0)});
    c.save(); c.translate(cp.x, cp.y); c.scale(a.sc, a.sc); c.translate(-cp.x, -cp.y); SM.drawElement(c, cp, env); c.restore();
  });
};

/* Render a part of the scene. ctx is already at its natural pixel size.
   view = {x0, w} (panorama units); s = pixels per unit. */
SM.drawSlideBg = function(ctx, spec, ox, W, H, s, pal){
  if(!spec) return;
  if(spec.type === 'solid'){ ctx.fillStyle = spec.c1 || '#ffffff'; ctx.fillRect(ox - .5, 0, W + 1, H); }
  else if(spec.type === 'grad'){
    var a = (spec.angle || 0) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), cx = ox + W / 2, cy = H / 2, hl = (Math.abs(dx) * W + Math.abs(dy) * H) / 2;
    var g = ctx.createLinearGradient(cx - dx * hl, cy - dy * hl, cx + dx * hl, cy + dy * hl); g.addColorStop(0, spec.c1 || '#573AFC'); g.addColorStop(1, spec.c2 || '#60A5FA');
    ctx.fillStyle = g; ctx.fillRect(ox - .5, 0, W + 1, H);
  } else if(spec.type === 'img' && SM.IMGS[spec.img]){
    var im = SM.IMGS[spec.img], k = Math.max(W / im.width, H / im.height), dw = im.width * k, dh = im.height * k;
    ctx.save(); ctx.beginPath(); ctx.rect(ox, 0, W, H); ctx.clip(); ctx.drawImage(im, ox + (W - dw) / 2, (H - dh) / 2, dw, dh); ctx.restore();
  } else if(spec.type === 'pat'){
    ctx.drawImage(SM.bgBitmap({a: spec.a, b: spec.b || 'none', pal: spec.pal, seed: spec.seed || 1}, W, H, W, {x0: 0, w: W}, s), ox, 0, W, H);
  }
};
SM.renderScene = function(ctx, scene, view, s){
  var TW = scene.n * scene.W, p = SM.PALS[scene.bg.pal] || SM.PALS[0];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(SM.bgBitmap(scene.bg, TW, scene.H, scene.W, view, s), 0, 0);
  ctx.setTransform(s, 0, 0, s, -view.x0 * s, 0);
  if(scene.slideBg) Object.keys(scene.slideBg).forEach(function(k){
    k = +k; var ox = k * scene.W; if(k >= scene.n || ox + scene.W < view.x0 || ox > view.x0 + view.w) return;
    SM.drawSlideBg(ctx, scene.slideBg[k], ox, scene.W, scene.H, s, p);
  });
  SM.drawElements(ctx, scene.els, {s: s, anim: scene.anim, shots: scene.shots, accent: p.ui === '#E4DEFF' || p.ui === '#C4B5FD' || p.ui === '#C7D2FE' || p.ui === '#B9D9DC' ? '#573AFC' : (p.bg[0].toLowerCase() === '#1a1730' ? '#573AFC' : p.ui)});
  ctx.restore();
};

/* ---------- templates ---------- */
var COPY = [
  ['Everything you need in one app', 'Simple, fast and made to help you every day'],
  ['Plan your day in seconds', 'Smart reminders keep you on track'],
  ['Track your progress', 'Clear charts show how far you have come'],
  ['Made for you', 'Personalised so it fits the way you work'],
  ['Download free today', 'Join thousands of happy users']
];
SM.COPY = COPY;
SM.COPYSETS = {};
SM.copyFor = function(t, i){ var set = (t && SM.COPYSETS[t.group]) || COPY; return set[i % set.length]; };

function mk(type, o){ return Object.assign({id: SM.uid(), type: type, x: 0, y: 0, rot: 0, op: 1}, o); }
SM.mk = mk;

var LAY = {};
function head(i, W, H, c, o){ o = o || {}; return mk('text', Object.assign({x: i * W + W / 2, y: H * .06, w: W * .86, text: c.h, sub: c.s, size: W * .088, weight: c.weight || 800, color: c.tc, font: c.font, align: 'center', role: 'headline'}, o)); }
var _model = null;
function dev(i, W, H, c, o){ o = Object.assign({frame: c.frameType || 'iphone', color: c.frame, slot: i, role: 'main'}, o); if(_model) o.model = _model; return mk('device', o); }
function centerY(top, w, frame){ return top + w * (_model ? SM.deviceRatio({model: _model, frame: frame}) : ({iphone: 2.1, android: 2.08, ipad: 1.34}[frame] || 2.1)) / 2; }

LAY.wide = function(i, n, W, H, c){
  var w = H * .5; c = Object.assign({}, c);
  return [head(i, W, H, c, {x: i * W + W * .3, y: H * .2, w: W * .48, size: H * .105, align: 'left'}), dev(i, W, H, c, {x: i * W + W * .74, y: H * .1 + w * (_model ? SM.deviceRatio({model: _model, frame: c.frameType}) : 2.1) / 2, w: w})];
};
LAY.square = function(i, n, W, H, c){ var w = W * .62; return [head(i, W, H, c, {size: W * .078, y: H * .05}), dev(i, W, H, c, {x: i * W + W / 2, y: H * .27 + w * (_model ? SM.deviceRatio({model: _model, frame: c.frameType}) : 2.1) / 2, w: w})]; };
function layFor(t, W, H){ return W > H * 1.15 ? 'wide' : (H < W * 1.6 ? 'square' : t.layout); }
LAY.classic = function(i, n, W, H, c){ var w = W * .7; return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W / 2, y: centerY(H * .29, w, c.frameType), w: w})]; };
LAY.peek = function(i, n, W, H, c){ var w = W * .84; return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W / 2, y: centerY(H * .3, w, c.frameType), w: w})]; };
LAY.tilt = function(i, n, W, H, c){ var w = W * .7; return [head(i, W, H, c, {align: 'left'}), dev(i, W, H, c, {x: i * W + W * (i % 2 ? .44 : .56), y: centerY(H * .31, w, c.frameType), w: w, rot: i % 2 ? 8 : -8})]; };
LAY.bottom = function(i, n, W, H, c){ var w = W * .72; return [dev(i, W, H, c, {x: i * W + W / 2, y: H * .3, w: w}), head(i, W, H, c, {y: H * .71})]; };
LAY.duo = function(i, n, W, H, c){
  var w1 = W * .56, w2 = W * .66;
  return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W * .72, y: centerY(H * .33, w1, c.frameType), w: w1, rot: 7, role: 'second', op: .92}), dev(i, W, H, c, {x: i * W + W * .4, y: centerY(H * .35, w2, c.frameType), w: w2, rot: -4})];
};
LAY.stagger = function(i, n, W, H, c){ return i % 2 ? LAY.bottom(i, n, W, H, c) : LAY.peek(i, n, W, H, c); };
LAY.bridge = function(i, n, W, H, c){
  var w = W * .62, out = [head(i, W, H, c)];
  if(i === 0) out.push(dev(i, W, H, c, {x: 0 + 0, y: centerY(H * .3, w, c.frameType), w: w, slot: 0}));
  out.push(dev(i, W, H, c, {x: (i + 1) * W, y: centerY(H * .3, w, c.frameType), w: w, slot: Math.min(i + 1, n - 1)}));
  return out;
};
LAY.bigtext = function(i, n, W, H, c){ var w = W * .6; return [head(i, W, H, c, {size: W * .13, y: H * .055}), dev(i, W, H, c, {x: i * W + W / 2, y: centerY(H * .6, w, c.frameType), w: w})]; };
LAY.float = function(i, n, W, H, c){
  var w = W * .66, ox = i * W, p = c.pal;
  return [head(i, W, H, c),
    mk('shape', {shape: 'circle', x: ox + W * .15, y: H * .45, w: W * .2, h: W * .2, c1: p.accent, c2: p.bg[2], op: .9}),
    mk('shape', {shape: 'star', x: ox + W * .88, y: H * .62, w: W * .16, h: W * .16, c1: '#FFFFFF', c2: p.accent, op: .95, rot: 12}),
    dev(i, W, H, c, {x: ox + W / 2, y: centerY(H * .3, w, c.frameType), w: w}),
    mk('badge', {x: ox + W * .2, y: H * .76, text: ['New', 'Free', 'Top rated', 'Fast', 'Try it'][i % 5], size: W * .042, color: '#FFFFFF', c1: '#573AFC', c2: '#7C3AED', font: c.font})];
};
LAY.zoom = function(i, n, W, H, c){ var w = W * 1.04; return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W / 2, y: centerY(H * .27, w, c.frameType), w: w})]; };
LAY.tilt3d = function(i, n, W, H, c){ var w = W * .66, dir = i % 2 ? 1 : -1; return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W / 2, y: centerY(H * .3, w, c.frameType), w: w, yaw: 26 * dir, pitch: 8, rot: -4 * dir})]; };
LAY.duo3d = function(i, n, W, H, c){
  var w1 = W * .54, w2 = W * .6;
  return [head(i, W, H, c), dev(i, W, H, c, {x: i * W + W * .7, y: centerY(H * .34, w1, c.frameType), w: w1, yaw: 28, pitch: 6, role: 'second', op: .95}), dev(i, W, H, c, {x: i * W + W * .38, y: centerY(H * .36, w2, c.frameType), w: w2, yaw: -24, pitch: 6})];
};
LAY.laptop = function(i, n, W, H, c){
  var lw = W * .92, ph = W * .3, out = [head(i, W, H, c, {y: H * .07}), mk('device', {frame: 'laptop', color: '#2a2a30', slot: i, role: 'second', x: i * W + W / 2, y: H * .34 + lw * .69 / 2, w: lw})];
  out.push(dev(i, W, H, c, {x: i * W + W * .76, y: H * .34 + lw * .69 + ph * 2.1 * .12, w: ph}));
  return out;
};
SM.LAYOUTS = [{id:'classic', name:'Classic'}, {id:'peek', name:'Peek'}, {id:'tilt', name:'Tilt'}, {id:'bottom', name:'Text below'}, {id:'duo', name:'Duo'}, {id:'stagger', name:'Zig-zag'}, {id:'bridge', name:'Bridge'}, {id:'bigtext', name:'Big text'}, {id:'float', name:'Floating'}, {id:'zoom', name:'Zoom'}, {id:'tilt3d', name:'3D tilt'}, {id:'duo3d', name:'3D duo'}, {id:'laptop', name:'Laptop + phone'}];

/* id, name, category, layout, bgA, bgB, palette, frame colour, font */
var T = [
  ['thunder-flow', 'Thunder Flow', 'Flow', 'classic', 'mesh', 'waves', 0, '#1c1c1e', 'Inter'],
  ['lavender-peek', 'Lavender Peek', 'Light', 'peek', 'blobs', 0, 1, '#f5f5f7', 'Poppins'],
  ['sky-zigzag', 'Sky Zig-zag', 'Gradient', 'stagger', 'waves', 0, 2, '#f5f5f7', 'Outfit'],
  ['midnight-rings', 'Midnight Rings', 'Dark', 'classic', 'rings', 0, 3, '#1c1c1e', 'Space Grotesk'],
  ['aurora-bridge', 'Aurora Bridge', 'Gradient', 'bridge', 'aurora', 0, 4, '#1c1c1e', 'Sora'],
  ['snow-dots', 'Snow Dots', 'Minimal', 'classic', 'dots', 0, 5, '#d9dce1', 'Inter'],
  ['grape-tilt', 'Grape Tilt', 'Flow', 'tilt', 'stripes', 'mesh', 6, '#1c1c1e', 'Poppins'],
  ['ocean-zoom', 'Ocean Zoom', 'Flow', 'zoom', 'waves', 'dots', 7, '#f5f5f7', 'Outfit'],
  ['ice-float', 'Ice Float', 'Light', 'float', 'blobs', 0, 8, '#f5f5f7', 'Inter'],
  ['dusk-duo', 'Dusk Duo', 'Dark', 'duo', 'arcs', 0, 9, '#1c1c1e', 'Sora'],
  ['indigo-lines', 'Indigo Lines', 'Dark', 'bottom', 'lines', 0, 10, '#1c1c1e', 'Space Grotesk'],
  ['cloud-serif', 'Cloud Serif', 'Minimal', 'bigtext', 'grid', 0, 11, '#d9dce1', 'Playfair Display'],
  ['thunder-rings-aurora', 'Rings to Aurora', 'Flow', 'peek', 'rings', 'aurora', 0, '#1c1c1e', 'Inter'],
  ['lavender-bridge', 'Lavender Bridge', 'Light', 'bridge', 'mesh', 0, 1, '#f5f5f7', 'Poppins'],
  ['sky-hex-duo', 'Sky Hex Duo', 'Gradient', 'duo', 'hex', 0, 2, '#f5f5f7', 'Outfit'],
  ['midnight-flow', 'Midnight Flow', 'Flow', 'tilt', 'aurora', 'dots', 3, '#1c1c1e', 'Space Grotesk'],
  ['grape-party', 'Grape Party', 'Bold', 'float', 'confetti', 0, 6, '#1c1c1e', 'Poppins'],
  ['ocean-below', 'Ocean Below', 'Gradient', 'bottom', 'mesh', 0, 7, '#f5f5f7', 'Outfit'],
  ['snow-lines-zigzag', 'Snow Zig-zag', 'Minimal', 'stagger', 'lines', 0, 5, '#d9dce1', 'Inter'],
  ['dusk-wave-flow', 'Dusk Wave Flow', 'Flow', 'zoom', 'blobs', 'rings', 9, '#1c1c1e', 'Sora'],
  ['aurora-big', 'Aurora Big', 'Bold', 'bigtext', 'waves', 0, 4, '#1c1c1e', 'Poppins'],
  ['ice-hex-flow', 'Ice Hex Flow', 'Flow', 'peek', 'hex', 'waves', 8, '#f5f5f7', 'Inter'],
  ['indigo-bridge-flow', 'Indigo Bridge', 'Flow', 'bridge', 'grid', 'aurora', 10, '#1c1c1e', 'Space Grotesk'],
  ['cloud-arcs-tilt', 'Cloud Arcs', 'Light', 'tilt', 'arcs', 0, 11, '#f5f5f7', 'Outfit'],
  ['thunder-stripes', 'Thunder Stripes', 'Bold', 'stagger', 'stripes', 0, 0, '#f5f5f7', 'Poppins'],
  ['sky-dots-blobs', 'Sky Dots to Blobs', 'Flow', 'bottom', 'dots', 'blobs', 2, '#f5f5f7', 'Sora'],
  ['thunder-3d', 'Thunder 3D', '3D', 'tilt3d', 'mesh', 'rings', 0, '#1c1c1e', 'Poppins'],
  ['midnight-3d-duo', 'Midnight 3D Duo', '3D', 'duo3d', 'aurora', 0, 3, '#1c1c1e', 'Sora'],
  ['lavender-laptop', 'Lavender Laptop', 'Light', 'laptop', 'blobs', 'waves', 1, '#2a2a30', 'Outfit']
];
SM.TEMPLATES = T.map(function(t, idx){ return {id: t[0], name: t[1], cat: t[2], layout: t[3], bgA: t[4], bgB: t[5] || 'none', pal: t[6], frame: t[7], font: t[8], seed: idx + 3, group: 'General'}; });
SM.CATS = ['All', 'Flow', '3D', 'Gradient', 'Light', 'Dark', 'Minimal', 'Bold'];
SM.GROUPS = [];
SM.inCat = function(t, c){ return c === 'All' || t.cat === c || t.group === c; };

/* Build elements + background for a template. copy = [{h,s}, ...] */
SM.buildSlide = function(t, i, n, W, H, cp, opts){
  opts = opts || {}; var pal = SM.PALS[t.pal]; _model = opts.model || null;
  cp = cp || {h: SM.copyFor(t, i)[0], s: SM.copyFor(t, i)[1]};
  var c = {h: cp.h, s: cp.s, tc: pal.text, font: t.font, frame: opts.frameColor || t.frame, frameType: opts.frameType || 'iphone', pal: pal};
  return (LAY[layFor(t, W, H)] || LAY.classic)(i, n, W, H, c);
};
SM.buildTemplate = function(t, n, W, H, copy, opts){
  opts = opts || {}; _model = opts.model || null;
  var pal = SM.PALS[t.pal], els = [], i;
  for(i = 0; i < n; i++){
    var cp = (copy && copy[i]) || {h: SM.copyFor(t, i)[0], s: SM.copyFor(t, i)[1]};
    var c = {h: cp.h, s: cp.s, tc: pal.text, font: t.font, frame: opts.frameColor || t.frame, frameType: opts.frameType || 'iphone', pal: pal};
    els = els.concat((LAY[layFor(t, W, H)] || LAY.classic)(i, n, W, H, c));
  }
  return {els: els, bg: {a: t.bgA, b: t.bgB, pal: t.pal, seed: t.seed}, templateId: t.id};
};

/* ---------- scene preview into a canvas (used by cards / thumbnails) ---------- */
SM.previewTemplate = function(cv, t, n, W, H, shots){
  W = W || 1290; H = H || 2796;
  var b = SM.buildTemplate(t, n, W, H), s = cv.height / H;
  var ctx = cv.getContext('2d'); ctx.clearRect(0, 0, cv.width, cv.height);
  SM.renderScene(ctx, {n: n, W: W, H: H, bg: b.bg, els: b.els, shots: shots || []}, {x0: 0, w: n * W}, s);
};

/* ---------- fonts + external resources ---------- */
SM.fontsReady = function(){
  if(!document.fonts || !document.fonts.load) return Promise.resolve();
  var jobs = [];
  SM.FONTS.forEach(function(f){ jobs.push(document.fonts.load('700 40px "' + f + '"'), document.fonts.load('400 40px "' + f + '"'), document.fonts.load('800 40px "' + f + '"')); });
  return Promise.race([Promise.all(jobs), new Promise(function(r){ setTimeout(r, 2500); })]);
};
function loadImg(src){ return new Promise(function(res){ var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = src; }); }
SM.loadImg = loadImg;

/* Optional repo resources: add files to assets/frames and assets/backgrounds, then list them in the JSON files. */
SM.CUSTOM_BGS = [];
SM.GRAPHICS = [];
SM.IMGSRC = {};   /* id -> url for images that live in the repo (not embedded in saved projects) */
SM.loadExternal = function(){
  var a = fetch('assets/frames/frames.json').then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }).then(function(list){
    SM.CUSTOM_FRAMES = []; return Promise.all((Array.isArray(list) ? list : []).map(function(f){
      return loadImg('assets/frames/' + f.src).then(function(im){ if(!im) return; SM.IMGS['frame:' + f.id] = im; f.w = im.width; f.h = im.height; SM.CUSTOM_FRAMES.push(f); });
    }));
  });
  var b = fetch('assets/backgrounds/backgrounds.json').then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }).then(function(list){
    SM.CUSTOM_BGS = Array.isArray(list) ? list : [];
  });
  var g = fetch('assets/graphics/graphics.json').then(function(r){ return r.ok ? r.json() : []; }).catch(function(){ return []; }).then(function(list){
    SM.GRAPHICS = Array.isArray(list) ? list : [];
  });
  var m = fetch('assets/search.json').then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(j){
    SM.META = {}; ((j && j.items) || []).forEach(function(i){ SM.META[i.id] = i; });
  });
  return Promise.all([a, b, g, m]).then(function(){
    function hue(hex){ hex = String(hex || '').replace('#', ''); if(hex.length !== 6) return 'neutral'; var r = parseInt(hex.substr(0, 2), 16) / 255, g2 = parseInt(hex.substr(2, 2), 16) / 255, b2 = parseInt(hex.substr(4, 2), 16) / 255, mx = Math.max(r, g2, b2), mn = Math.min(r, g2, b2), l = (mx + mn) / 2, d = mx - mn; if(d < .02) return 'neutral'; var s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); if(s < .14 || l > .93 || l < .07) return 'neutral'; var h = mx === r ? ((g2 - b2) / d) % 6 : mx === g2 ? (b2 - r) / d + 2 : (r - g2) / d + 4; h = (h * 60 + 360) % 360; return h < 15 ? 'red' : h < 45 ? 'orange' : h < 70 ? 'yellow' : h < 165 ? 'green' : h < 200 ? 'teal' : h < 255 ? 'blue' : h < 295 ? 'purple' : h < 345 ? 'pink' : 'red'; }
    function dress(list, type, dgroup){ list.forEach(function(x){ var m2 = SM.META[x.id] || {}; x.type = m2.type || type; x.group = m2.group || dgroup; x.tags = m2.tags || [String(x.name || x.id).toLowerCase()]; x.hue = hue((m2.colors || [])[0]); x.style = m2.style || ''; x.hay = (String(x.name || x.id) + ' ' + x.group + ' ' + x.type + ' ' + x.hue + ' ' + x.style + ' ' + x.tags.join(' ')).toLowerCase(); }); }
    dress(SM.CUSTOM_BGS, 'background', 'Gradient'); dress(SM.GRAPHICS, 'sticker', 'Shapes');
  });
};
/* load a repo image once and register it under an id */
SM.loadRepoImage = function(id, url){
  if(SM.IMGS[id]) return Promise.resolve(SM.IMGS[id]);
  return loadImg(url).then(function(im){ if(im){ im._src = url; SM.IMGS[id] = im; SM.IMGSRC[id] = url; } return im; });
};

/* ---------- average colour (for the Best mode) ---------- */
SM.avgColor = function(im){
  var cv = makeCanvas(24, 24), c = cv.getContext('2d'); c.drawImage(im, 0, 0, 24, 24);
  var d = c.getImageData(0, 0, 24, 24).data, r = 0, g = 0, b = 0, k = 0;
  for(var i = 0; i < d.length; i += 4){ r += d[i]; g += d[i + 1]; b += d[i + 2]; k++; }
  return [r / k, g / k, b / k];
};
function hsl(rgb){ var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0; if(mx !== mn){ var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
function hex2rgb(h){ h = h.replace('#', ''); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
/* pick the template whose palette contrasts and suits the screenshot best */
SM.bestTemplate = function(rgb, list){
  var sh = hsl(rgb), best = null, score = -1e9;
  (list && list.length ? list : SM.TEMPLATES).forEach(function(t){
    var p = SM.PALS[t.pal], ph = hsl(hex2rgb(p.bg[0])), dh = Math.abs(sh[0] - ph[0]); if(dh > 180) dh = 360 - dh;
    var sc = -Math.abs(sh[2] - ph[2]) * 0.6 + Math.abs(sh[2] - ph[2]) * 0.0 - dh / 360 * 0.8 + (t.bgB !== 'none' ? 0.15 : 0) + (sh[2] > .6 ? (ph[2] < .5 ? .5 : 0) : (ph[2] > .5 ? .5 : 0));
    if(sc > score){ score = sc; best = t; }
  });
  return best;
};

/* ---------- tiny zip writer (store, no compression) ---------- */
var CRC = (function(){ var t = []; for(var n = 0; n < 256; n++){ var c = n; for(var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8){ var c = 0xFFFFFFFF; for(var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; }
SM.zip = function(files){ /* files: [{name, data:Uint8Array}] */
  var enc = new TextEncoder(), parts = [], central = [], off = 0;
  files.forEach(function(f){
    var nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    var lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, nm, f.data);
    var ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
    central.push(ch.buffer, nm); off += 30 + nm.length + sz;
  });
  var csz = 0; central.forEach(function(b){ csz += b.byteLength || b.length; });
  var end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
  return new Blob(parts.concat(central, [end.buffer]), {type: 'application/zip'});
};
})();
