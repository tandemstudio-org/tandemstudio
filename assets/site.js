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
