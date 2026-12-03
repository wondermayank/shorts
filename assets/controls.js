/* Custom White & Blue Neumorphic Dropdowns & Color Pickers (replaces browser-default controls) */
(function(){
var activeMenu = null, activeTrigger = null;

function closeAll(){
  if(activeMenu){ activeMenu.classList.remove('open'); activeMenu = null; }
  if(activeTrigger){ activeTrigger.classList.remove('open'); activeTrigger = null; }
}
document.addEventListener('click', function(e){
  if(activeMenu && !activeMenu.contains(e.target) && (!activeTrigger || !activeTrigger.contains(e.target))) closeAll();
});
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeAll(); });
window.addEventListener('resize', closeAll);
window.addEventListener('scroll', closeAll, true);

function placeFloat(pop, anchor, minW){
  var r = anchor.getBoundingClientRect();
  pop.style.minWidth = Math.max(minW || 0, r.width) + 'px';
  pop.classList.add('open');
  var pw = pop.offsetWidth, ph = pop.offsetHeight;
  var left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left));
  var top = (r.bottom + 6 + ph <= window.innerHeight - 8) ? r.bottom + 6 : Math.max(8, r.top - ph - 6);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
}

/* ---------- Custom Select ---------- */
function enhanceSelect(sel){
  if(!sel || sel._smSel || sel.multiple) return;
  sel._smSel = true;
  sel.classList.add('sm-native-hidden');

  var wrap = document.createElement('div');
  wrap.className = 'sm-sel';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sm-sel-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  if(sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
  wrap.appendChild(btn);
  sel.parentNode.insertBefore(wrap, sel.nextSibling);

  var menu = document.createElement('div');
  menu.className = 'sm-sel-menu';
  menu.setAttribute('role', 'listbox');
  document.body.appendChild(menu);

  function syncLabel(){
    var opt = sel.options[sel.selectedIndex];
    btn.textContent = opt ? opt.textContent : '';
  }

  function buildMenu(){
    menu.innerHTML = '';
    Array.prototype.forEach.call(sel.children, function(ch){
      if(ch.tagName === 'OPTGROUP'){
        var gl = document.createElement('div');
        gl.className = 'sm-sel-grp';
        gl.textContent = ch.label;
        menu.appendChild(gl);
        Array.prototype.forEach.call(ch.children, addOpt);
      } else if(ch.tagName === 'OPTION'){
        addOpt(ch);
      }
    });
    syncLabel();
  }

  function addOpt(o){
    if(o.disabled && !o.value) return;
    var ob = document.createElement('button');
    ob.type = 'button';
    ob.className = 'sm-sel-opt' + (o.value === sel.value ? ' on' : '');
    ob.textContent = o.textContent;
    ob.dataset.v = o.value;
    ob.addEventListener('click', function(){
      sel.value = o.value;
      syncLabel();
      closeAll();
      sel.dispatchEvent(new Event('change', {bubbles: true}));
      sel.dispatchEvent(new Event('input', {bubbles: true}));
    });
    menu.appendChild(ob);
  }

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    var wasOpen = menu.classList.contains('open');
    closeAll();
    if(wasOpen) return;
    buildMenu();
    wrap.classList.add('open');
    placeFloat(menu, btn, 190);
    activeMenu = menu;
    activeTrigger = wrap;
    var cur = menu.querySelector('.sm-sel-opt.on');
    if(cur) cur.scrollIntoView({block: 'nearest'});
  });

  sel.addEventListener('change', syncLabel);
  var mo = new MutationObserver(function(){ syncLabel(); });
  mo.observe(sel, {childList: true, subtree: true, attributes: true});
  syncLabel();
}

/* ---------- Custom Color Picker ---------- */
var SWATCHES = [
  '#2563EB', '#3B82F6', '#60A5FA', '#0EA5E9', '#06B6D4', '#10B981',
  '#0F2347', '#1E293B', '#334155', '#64748B', '#E2E8F0', '#FFFFFF',
  '#7C3AED', '#EC4899', '#F43F5E', '#F97316', '#F59E0B', '#FACC15'
];

function enhanceColor(inp){
  if(!inp || inp._smCol) return;
  inp._smCol = true;
  inp.classList.add('sm-native-hidden');

  var wrap = document.createElement('div');
  wrap.className = 'sm-col';
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'sm-col-btn';
  if(inp.getAttribute('aria-label')) btn.setAttribute('aria-label', inp.getAttribute('aria-label'));
  var dot = document.createElement('span');
  dot.className = 'sm-col-dot';
  var lbl = document.createElement('span');
  lbl.className = 'sm-col-lbl';
  btn.appendChild(dot);
  btn.appendChild(lbl);
  wrap.appendChild(btn);
  inp.parentNode.insertBefore(wrap, inp.nextSibling);

  var pop = document.createElement('div');
  pop.className = 'sm-col-pop';
  pop.innerHTML = '<div class="sm-col-grid"></div><div class="sm-col-row"><input type="text" class="sm-col-hex" maxlength="7" aria-label="Hex colour"><button type="button" class="sm-col-nat">Custom</button></div>';
  document.body.appendChild(pop);

  var grid = pop.querySelector('.sm-col-grid');
  var hexIn = pop.querySelector('.sm-col-hex');
  var natBtn = pop.querySelector('.sm-col-nat');

  function setVal(v, emit){
    if(!/^#[0-9a-fA-F]{6}$/.test(v)) return;
    inp.value = v.toLowerCase();
    sync();
    if(emit){
      inp.dispatchEvent(new Event('input', {bubbles: true}));
      inp.dispatchEvent(new Event('change', {bubbles: true}));
    }
  }

  function sync(){
    var v = (inp.value || '#2563eb').toUpperCase();
    dot.style.background = v;
    lbl.textContent = v;
    hexIn.value = v;
    Array.prototype.forEach.call(grid.children, function(sw){
      sw.classList.toggle('on', sw.dataset.c.toUpperCase() === v);
    });
  }

  SWATCHES.forEach(function(c){
    var sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'sm-col-sw';
    sw.dataset.c = c;
    sw.style.background = c;
    sw.setAttribute('aria-label', c);
    sw.addEventListener('click', function(){ setVal(c, true); closeAll(); });
    grid.appendChild(sw);
  });

  hexIn.addEventListener('input', function(){
    var v = hexIn.value.trim();
    if(v[0] !== '#') v = '#' + v;
    if(/^#[0-9a-fA-F]{6}$/.test(v)) setVal(v, true);
  });
  natBtn.addEventListener('click', function(){ closeAll(); inp.click(); });
  inp.addEventListener('input', sync);
  inp.addEventListener('change', sync);

  btn.addEventListener('click', function(e){
    e.stopPropagation();
    var wasOpen = pop.classList.contains('open');
    closeAll();
    if(wasOpen) return;
    sync();
    wrap.classList.add('open');
    placeFloat(pop, btn, 236);
    activeMenu = pop;
    activeTrigger = wrap;
  });

  sync();
}

function scan(root){
  if(!root || !root.querySelectorAll) return;
  Array.prototype.forEach.call(root.querySelectorAll('select'), enhanceSelect);
  Array.prototype.forEach.call(root.querySelectorAll('input[type="color"]'), enhanceColor);
}

function init(){
  scan(document.body);
  var bodyObserver = new MutationObserver(function(muts){
    muts.forEach(function(m){
      Array.prototype.forEach.call(m.addedNodes, function(n){
        if(n.nodeType !== 1) return;
        if(n.tagName === 'SELECT') enhanceSelect(n);
        else if(n.tagName === 'INPUT' && n.type === 'color') enhanceColor(n);
        else scan(n);
      });
    });
  });
  bodyObserver.observe(document.body, {childList: true, subtree: true});
}

if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
window.SMControls = {scan: scan};
})();
