/* Screenshot Maker by wondermayank - motion: animated preview, GIF and video export */
(function(){
var Ed = window.SMEd, SM = window.SM, S = Ed.S, I = window.SM_ICON || {};
function $(s, r){ return (r || document).querySelector(s); }
var ease = function(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
var back = function(t){ var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
var cl = function(v){ return Math.max(0, Math.min(1, v)); };

/* ---------- timeline: returns {x0, anim} for time t (seconds) ---------- */
function plan(o, sc){
  var W = sc.W, n = sc.n, cur = o.slide;
  if(o.style === 'pan'){
    var hold = 1.1, glide = .8, seg = hold + glide, total = hold + (n - 1) * seg;
    return {dur: n > 1 ? total + .4 : 2.5, at: function(t){
      var x = 0; if(n > 1){ var k = Math.floor(Math.max(0, t - hold) / seg), r = (Math.max(0, t - hold) - k * seg) / glide; if(k >= n - 1){ x = n - 1; } else x = k + ease(cl(r)); }
      return {x0: x * W, anim: floatAnim(t, W, null, 0)};
    }};
  }
  var d = o.dur;
  return {dur: d, at: function(t){
    var a = o.style === 'pop' ? popAnim(t, W, cur, sc) : floatAnim(t, W, cur, 0);
    return {x0: cur * W, anim: a};
  }};
}
function floatAnim(t, W, cur, off){
  return function(el, i){
    if(cur != null && Math.floor(el.x / W) !== cur) return {alpha: 1, sc: 1};
    var ph = i * .9, f = el.type === 'device' || el.type === 'image' || el.type === 'badge' || el.type === 'appicon';
    return {alpha: 1, sc: 1, dy: f ? Math.sin(t * 2.2 + ph) * W * .012 : 0, rot: f ? Math.sin(t * 1.6 + ph) * .8 : 0};
  };
}
function popAnim(t, W, cur, sc){
  var inSlide = sc.els.filter(function(e){ return !e.hidden && Math.floor(e.x / W) === cur; });
  /* text first, then devices, then the rest */
  var order = {text: 0, device: 1, badge: 2, image: 3, appicon: 3, shape: 3};
  return function(el, i){
    if(Math.floor(el.x / W) !== cur) return {alpha: 1, sc: 1};
    var idx = inSlide.indexOf(el), rk = (order[el.type] != null ? order[el.type] : 3) + idx * .02, st = rk * .28, u = cl((t - st) / .55), e = back(u);
    var fl = u >= 1 ? Math.sin((t - st) * 2 + i) * W * .008 : 0;
    if(el.type === 'text') return {alpha: cl(u * 1.6), sc: 1, dy: (1 - ease(u)) * W * .06};
    if(el.type === 'device') return {alpha: cl(u * 1.8), sc: .86 + .14 * e, dy: (1 - ease(u)) * W * .16 + fl, rot: 0};
    return {alpha: cl(u * 2), sc: .3 + .7 * e, dy: fl};
  };
}

/* ---------- drawing a frame ---------- */
function frame(sc, o, t, cv, k){
  var p = o.plan.at(t), s2 = Object.assign({}, sc, {anim: p.anim});
  SM.renderScene(cv.getContext('2d'), s2, {x0: p.x0, w: sc.W}, k);
}

/* ---------- GIF encoder (no libraries) ---------- */
function medianCut(px, nCol){
  var boxes = [px];
  function range(b){ var mn = [255, 255, 255], mx = [0, 0, 0]; for(var i = 0; i < b.length; i++){ for(var c = 0; c < 3; c++){ var v = b[i][c]; if(v < mn[c]) mn[c] = v; if(v > mx[c]) mx[c] = v; } } var r = [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]]; var ch = r[0] >= r[1] && r[0] >= r[2] ? 0 : (r[1] >= r[2] ? 1 : 2); return {ch: ch, r: r[ch]}; }
  while(boxes.length < nCol){
    var bi = -1, br = 0; boxes.forEach(function(b, i){ if(b.length > 1){ var q = range(b).r * Math.sqrt(b.length); if(q > br){ br = q; bi = i; } } });
    if(bi < 0) break;
    var b = boxes[bi], ch = range(b).ch; b.sort(function(a, c){ return a[ch] - c[ch]; }); var m = b.length >> 1;
    boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
  }
  return boxes.map(function(b){ var r = 0, g = 0, bl = 0; b.forEach(function(p){ r += p[0]; g += p[1]; bl += p[2]; }); var n = b.length || 1; return [Math.round(r / n), Math.round(g / n), Math.round(bl / n)]; });
}
function lzw(idx, minCode){
  var clear = 1 << minCode, eoi = clear + 1, out = [], cur = 0, nb = 0, size = minCode + 1, dict = new Map(), next = eoi + 1;
  function put(c){ cur |= c << nb; nb += size; while(nb >= 8){ out.push(cur & 255); cur >>= 8; nb -= 8; } }
  put(clear); var prefix = idx[0];
  for(var i = 1; i < idx.length; i++){
    var k = idx[i], key = prefix * 256 + k, v = dict.get(key);
    if(v !== undefined){ prefix = v; continue; }
    put(prefix);
    if(next < 4096){ dict.set(key, next++); if(next - 1 === (1 << size) && size < 12) size++; }
    else { put(clear); dict = new Map(); next = eoi + 1; size = minCode + 1; }
    prefix = k;
  }
  put(prefix); put(eoi); if(nb > 0) out.push(cur & 255);
  return out;
}
var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function GifEnc(w, h, palette, delayMs){
  var out = []; this.out = out; this.w = w; this.h = h; this.pal = palette; this.delay = Math.max(2, Math.round(delayMs / 10));
  var lut = new Int16Array(32768).fill(-1); this.lut = lut;
  function u16(v){ out.push(v & 255, (v >> 8) & 255); }
  'GIF89a'.split('').forEach(function(c){ out.push(c.charCodeAt(0)); }); u16(w); u16(h); out.push(0xF7, 0, 0);
  for(var i = 0; i < 256; i++){ var c = palette[i] || [0, 0, 0]; out.push(c[0], c[1], c[2]); }
  out.push(0x21, 0xFF, 11); 'NETSCAPE2.0'.split('').forEach(function(c){ out.push(c.charCodeAt(0)); }); out.push(3, 1, 0, 0, 0);
}
GifEnc.prototype.add = function(rgba){
  var w = this.w, h = this.h, pal = this.pal, lut = this.lut, idx = new Uint8Array(w * h), n = pal.length;
  for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
    var p = (y * w + x) * 4, d = (BAY[(y & 3) * 4 + (x & 3)] - 7.5) * .7;
    var r = Math.max(0, Math.min(255, rgba[p] + d)), g = Math.max(0, Math.min(255, rgba[p + 1] + d)), b = Math.max(0, Math.min(255, rgba[p + 2] + d));
    var key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), v = lut[key];
    if(v < 0){ var best = 0, bd = 1e9, rr = (r >> 3 << 3) + 4, gg = (g >> 3 << 3) + 4, bb = (b >> 3 << 3) + 4; for(var i = 0; i < n; i++){ var c = pal[i], dr = c[0] - rr, dg = c[1] - gg, db = c[2] - bb, q = dr * dr * .3 + dg * dg * .59 + db * db * .11; if(q < bd){ bd = q; best = i; } } v = lut[key] = best; }
    idx[y * w + x] = v;
  }
  var o = this.out; function u16(v){ o.push(v & 255, (v >> 8) & 255); }
  o.push(0x21, 0xF9, 4, 0, this.delay & 255, (this.delay >> 8) & 255, 0, 0);
  o.push(0x2C); u16(0); u16(0); u16(w); u16(h); o.push(0, 8);
  var data = lzw(idx, 8); for(var i = 0; i < data.length; i += 255){ var ch = data.slice(i, i + 255); o.push(ch.length); for(var j = 0; j < ch.length; j++) o.push(ch[j]); } o.push(0);
};
GifEnc.prototype.finish = function(){ this.out.push(0x3B); return new Blob([new Uint8Array(this.out)], {type: 'image/gif'}); };
SM.GifEnc = GifEnc; SM.medianCut = medianCut;

/* ---------- export ---------- */
var busy = false;
function wait(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function setProg(txt, pc){ var b = $('#mvProg'); if(!b) return; b.hidden = false; $('#mvProgT').textContent = txt; $('#mvBar').style.width = Math.round(pc * 100) + '%'; }
function opts(){
  var w = +$('#mvW').value; return {style: $('#mvStyle').value, fmt: $('#mvFmt').value, w: w, fps: +$('#mvFps').value, dur: +$('#mvDur').value, slide: S.cur};
}
function buildPlan(o, sc){ o.plan = plan(o, sc); return o; }
function sizeFor(sc, o){ var k = o.w / sc.W; return {k: k, w: Math.round(sc.W * k) & ~1, h: Math.round(sc.H * k) & ~1}; }

function exportGif(sc, o){
  var z = sizeFor(sc, o), cv = document.createElement('canvas'); cv.width = z.w; cv.height = z.h; var ctx = cv.getContext('2d', {willReadFrequently: true});
  var n = Math.max(2, Math.round(o.plan.dur * o.fps)), times = []; for(var i = 0; i < n; i++) times.push(i / o.fps);
  /* palette from a few frames */
  var samples = [], pick = [0, .25, .5, .75, .95].map(function(q){ return times[Math.min(n - 1, Math.floor(q * n))]; });
  pick.forEach(function(t){ frame(sc, o, t, cv, z.k); var d = ctx.getImageData(0, 0, z.w, z.h).data; for(var p = 0; p < d.length; p += 4 * 9) samples.push([d[p], d[p + 1], d[p + 2]]); });
  var pal = medianCut(samples, 256), enc = new GifEnc(z.w, z.h, pal, 1000 / o.fps), i = 0;
  return new Promise(function(done){
    (function step(){
      if(i >= n){ done(enc.finish()); return; }
      frame(sc, o, times[i], cv, z.k); enc.add(ctx.getImageData(0, 0, z.w, z.h).data); i++; setProg('Making GIF ' + i + ' of ' + n, i / n);
      setTimeout(step, 0);
    })();
  });
}
function exportVideo(sc, o){
  var z = sizeFor(sc, o), cv = document.createElement('canvas'); cv.width = z.w; cv.height = z.h;
  var types = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'], mime = types.filter(function(t){ return window.MediaRecorder && MediaRecorder.isTypeSupported(t); })[0];
  if(!mime) return Promise.reject(new Error('This browser cannot record video. Use GIF instead.'));
  var ext = /mp4/.test(mime) ? 'mp4' : 'webm', stream = cv.captureStream(o.fps), rec = new MediaRecorder(stream, {mimeType: mime, videoBitsPerSecond: 6e6}), chunks = [];
  rec.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
  return new Promise(function(done, fail){
    rec.onstop = function(){ done({blob: new Blob(chunks, {type: mime.split(';')[0]}), ext: ext}); };
    rec.onerror = function(e){ fail(e.error || new Error('Recording failed')); };
    frame(sc, o, 0, cv, z.k); rec.start(200);
    var t0 = performance.now();
    (function loop(){
      var t = (performance.now() - t0) / 1000;
      if(t >= o.plan.dur){ frame(sc, o, o.plan.dur - .001, cv, z.k); setTimeout(function(){ rec.stop(); }, 250); return; }
      frame(sc, o, t, cv, z.k); setProg('Recording video', t / o.plan.dur); requestAnimationFrame(loop);
    })();
  });
}
function run(kind){
  if(busy) return; busy = true; var go = $('#mvGo'), go2 = $('#mvGo2'); go.disabled = go2.disabled = true;
  Ed.setSel(null); Ed.renderProps(); Ed.requestDraw(); Ed.toast('Preparing...');
  SM.ensureFonts(S.els).then(function(){
    var sc = Ed.scene(), o = buildPlan(opts(), sc); o.fmt = kind || o.fmt; sc.anim = null;
    if(o.fmt === 'gif') return exportGif(sc, o).then(function(b){ Ed.save(b, 'wondermayank-' + o.style + '-' + o.w + 'w.gif'); return 'GIF saved'; });
    return exportVideo(sc, o).then(function(r){ Ed.save(r.blob, 'wondermayank-' + o.style + '-' + o.w + 'w.' + r.ext); return 'Video saved (' + r.ext.toUpperCase() + ')'; });
  }).then(function(m){ Ed.toast(m); }).catch(function(e){ Ed.toast(e.message || 'Could not export'); }).then(function(){ busy = false; go.disabled = go2.disabled = false; $('#mvProg').hidden = true; SM.clearBgCache(); Ed.layoutStage(); });
}

/* ---------- live preview ---------- */
var pv = {raf: 0, t0: 0, cv: null};
function startPreview(){
  stopPreview(); var cv = $('#mvCanvas'), sc = Ed.scene(), o = buildPlan(opts(), sc), k = Math.min(260 / sc.W, 460 / sc.H); cv.width = Math.round(sc.W * k); cv.height = Math.round(sc.H * k);
  SM.ensureFonts(S.els).then(function(){
    pv.t0 = performance.now(); pv.run = true;
    (function loop(){
      if(!pv.run) return; var t = ((performance.now() - pv.t0) / 1000) % (o.plan.dur + .6); frame(sc, o, Math.min(t, o.plan.dur - .001), cv, k); pv.raf = requestAnimationFrame(loop);
    })();
  });
}
function stopPreview(){ pv.run = false; cancelAnimationFrame(pv.raf); }

function modal(){
  if($('#motionModal')) return;
  var m = document.createElement('div'); m.className = 'modal'; m.id = 'motionModal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Motion and recording'); m.setAttribute('aria-hidden', 'true');
  m.innerHTML = '<div class="sheet"><button type="button" class="x" data-close="motionModal" aria-label="Close">' + I.close + '</button><h2>Motion and recording</h2><p>Turn your screenshots into a short animation. Save it as a GIF, or record a video.</p>' +
    '<div class="mvgrid"><div class="mvprev"><canvas id="mvCanvas" aria-label="Animation preview"></canvas></div><div class="form">' +
    '<label class="fld wide"><span>Style</span><select id="mvStyle"><option value="pan">Story pan (all slides, one after another)</option><option value="pop">Pop in (this slide, items appear one by one)</option><option value="float">Float (this slide, gentle movement)</option></select></label>' +
    '<label class="fld" id="mvDurF"><span>Length (seconds)</span><select id="mvDur"><option>2</option><option selected>3</option><option>4</option><option>5</option><option>6</option></select></label>' +
    '<label class="fld"><span>Width</span><select id="mvW"><option value="320">320 px (small)</option><option value="480" selected>480 px</option><option value="720">720 px</option><option value="1080">1080 px (large)</option></select></label>' +
    '<label class="fld"><span>Frames per second</span><select id="mvFps"><option value="10">10 (small file)</option><option value="15" selected>15</option><option value="24">24 (smooth)</option><option value="30">30</option></select></label>' +
    '<label class="fld"><span>Save as</span><select id="mvFmt"><option value="gif">GIF</option><option value="video">Video (MP4 or WebM)</option></select></label>' +
    '</div></div><div class="mvprog" id="mvProg" hidden><span id="mvProgT"></span><i class="bar"><b id="mvBar"></b></i></div>' +
    '<div class="btn-row"><button type="button" class="btn btn-primary" id="mvGo">' + (I.dl || '') + 'Save animation</button><button type="button" class="btn btn-outline" id="mvGo2">' + (I.play || '') + 'Record video</button></div>' +
    '<p class="fine">GIFs are bigger at high width and fps. For social posts, 480 px at 15 fps is a good balance.</p></div>';
  document.body.appendChild(m);
  m.addEventListener('mousedown', function(e){ if(e.target === m) close(); });
  $('[data-close]', m).addEventListener('click', close);
  ['mvStyle', 'mvDur', 'mvW', 'mvFps'].forEach(function(id){ $('#' + id).addEventListener('change', sync); });
  $('#mvGo').addEventListener('click', function(){ run(); }); $('#mvGo2').addEventListener('click', function(){ run('video'); });
}
function sync(){ $('#mvDurF').style.display = $('#mvStyle').value === 'pan' ? 'none' : ''; startPreview(); }
function close(){ stopPreview(); Ed.closeModal('motionModal'); }
function open(){ modal(); $('#mvDurF').style.display = $('#mvStyle').value === 'pan' ? 'none' : ''; Ed.openModal('motionModal'); startPreview(); }
window.SMMotion = {open: open, plan: plan, GifEnc: GifEnc};
var b = $('#btnMotion'); if(b) b.addEventListener('click', open);
})();
