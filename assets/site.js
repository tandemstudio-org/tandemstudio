/* Tandem Studio: header and reveal-on-scroll (same behavior as the Build Nights page). */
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
