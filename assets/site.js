/* Tandem Studio: header, reveal-on-scroll and nav (same behavior as the Build Nights page). */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.getElementById('top-bar');
  if (bar) { var onScroll = function(){ bar.classList.toggle('scrolled', window.scrollY > 12); }; onScroll(); window.addEventListener('scroll', onScroll, {passive:true}); }
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px', threshold:.08});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }
})();
/* Hero loop: play when visible, skip for reduced motion or data saver. */
(function(){
  var hv = document.getElementById('heroVid');
  if (!hv) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  if (reduce || save) return;
  hv.preload = 'auto';
  var tryPlay = function(){ var p = hv.play(); if (p && p.catch) p.catch(function(){}); };
  tryPlay();
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ e.isIntersecting ? tryPlay() : hv.pause(); }); }).observe(hv);
})();
/* Nav: underline the section you're reading (on-page links only). */
(function(){
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function(a){ var el = document.getElementById(a.getAttribute('href').slice(1)); if (el) map[el.id] = a; });
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){
    var a = map[e.target.id]; if (!a) return;
    if (e.isIntersecting) { links.forEach(function(l){ l.classList.remove('on'); }); a.classList.add('on'); }
    else a.classList.remove('on');
  }); }, {rootMargin:'-40% 0px -55% 0px'});
  Object.keys(map).forEach(function(id){ io.observe(document.getElementById(id)); });
})();
/* Stepped diagram: light each step in turn, pause on hover or focus. */
(function(){
  var ol = document.querySelector('.steps[data-play]');
  if (!ol || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = ol.querySelectorAll('li'), i = -1, timer = null, paused = false, STEP = 2600;
  var note = document.querySelector('[data-play-note]'); if (note) note.hidden = false;
  ol.classList.add('live'); ol.style.setProperty('--step', STEP + 'ms');
  function next(){ if (paused) return; items.forEach(function(li){ li.classList.remove('on'); }); i = (i + 1) % items.length; void items[i].offsetWidth; items[i].classList.add('on'); }
  function start(){ if (!timer) { next(); timer = setInterval(next, STEP); } }
  function stop(){ clearInterval(timer); timer = null; }
  function pause(){ paused = true; ol.classList.add('paused'); }
  function resume(){ paused = false; ol.classList.remove('paused'); }
  ol.addEventListener('mouseenter', pause); ol.addEventListener('mouseleave', resume);
  ol.addEventListener('focusin', pause); ol.addEventListener('focusout', resume);
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ e.isIntersecting ? start() : stop(); }); }, {threshold:.3}).observe(ol);
  else start();
})();
/* Work galleries: native swipe and scroll-snap, plus mouse drag, dots and arrow keys. */
(function(){
  document.querySelectorAll('.gal').forEach(function(g){
    var t = g.querySelector('.track'), dots = g.querySelectorAll('.dots button');
    var smooth = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    function idx(){ return Math.round(t.scrollLeft / t.clientWidth); }
    function go(i){ i = Math.max(0, Math.min(dots.length - 1, i)); t.scrollTo({left: i * t.clientWidth, behavior: smooth}); }
    function mark(){ var i = idx(); dots.forEach(function(d, j){ d.setAttribute('aria-current', j === i ? 'true' : 'false'); }); }
    t.addEventListener('scroll', function(){ window.requestAnimationFrame(mark); }, {passive:true});
    dots.forEach(function(d, j){ d.addEventListener('click', function(){ go(j); }); });
    t.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    var x0 = 0, s0 = 0, down = false;
    t.addEventListener('pointerdown', function(e){ if (e.pointerType !== 'mouse') return; down = true; x0 = e.clientX; s0 = t.scrollLeft; t.classList.add('drag'); t.setPointerCapture(e.pointerId); });
    t.addEventListener('pointermove', function(e){ if (down) t.scrollLeft = s0 - (e.clientX - x0); });
    function up(e){ if (!down) return; down = false; t.classList.remove('drag'); var dx = e.clientX - x0, i = Math.round(s0 / t.clientWidth); go(Math.abs(dx) > 40 ? i + (dx < 0 ? 1 : -1) : i); }
    t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
  });
})();
