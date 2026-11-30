/* Family Build Nights: page behavior and animated story visuals (d3 v7). */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header shadow */
  var bar = document.getElementById('top-bar');
  var onScroll = function(){ bar.classList.toggle('scrolled', window.scrollY > 12); };
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  /* Reveal on scroll */
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -8% 0px', threshold:.08});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add('in'); }); }

  /* Hero loop */
  var hv = document.getElementById('heroVid');
  var save = navigator.connection && navigator.connection.saveData;
  if (hv && !reduce && !save) {
    hv.preload = 'auto';
    var tryPlay = function(){ var p = hv.play(); if (p && p.catch) p.catch(function(){}); };
    tryPlay();
    if ('IntersectionObserver' in window) new IntersectionObserver(function(es){ es.forEach(function(e){ e.isIntersecting ? tryPlay() : hv.pause(); }); }).observe(hv);
  }

  /* Film player */
  var lb = document.getElementById('lb'), v = document.getElementById('lbv'), cap = document.getElementById('lbcap');
  function openFilm(src, title){
    if (!lb.showModal) { window.location.href = src; return; }
    v.src = src; cap.textContent = title || ''; lb.showModal();
    var q = v.play(); if (q && q.catch) q.catch(function(){});
  }
  function closeFilm(){ v.pause(); v.removeAttribute('src'); v.load(); if (lb.open) lb.close(); }
  document.querySelectorAll('[data-src],[data-open]').forEach(function(b){
    b.addEventListener('click', function(){ openFilm(b.getAttribute('data-src') || b.getAttribute('data-open'), b.getAttribute('data-title')); });
  });
  document.getElementById('lbx').addEventListener('click', closeFilm);
  lb.addEventListener('click', function(e){ if (e.target === lb || e.target.classList.contains('stage')) closeFilm(); });
  lb.addEventListener('close', function(){ v.pause(); });

  if (!window.d3) return;
  var d3 = window.d3;

  /* Helpers */
  function whenVisible(el, start, stop){
    if (!('IntersectionObserver' in window)) { start(); return; }
    var on = false;
    new IntersectionObserver(function(es){ es.forEach(function(e){
      if (e.isIntersecting && !on) { on = true; start(); }
      else if (!e.isIntersecting && on && stop) { on = false; stop(); }
    }); }, {threshold:.25}).observe(el);
  }
  function duck(g, s){
    var d = g.append('g').attr('class','duck');
    d.append('ellipse').attr('cx',0).attr('cy',4*s).attr('rx',13*s).attr('ry',9*s).style('fill','var(--accent)');
    d.append('circle').attr('cx',8*s).attr('cy',-7*s).attr('r',7*s).style('fill','var(--accent)');
    d.append('path').attr('d','M'+(14*s)+','+(-8*s)+' l'+(7*s)+','+(2*s)+' l'+(-7*s)+','+(3*s)+'z').style('fill','#E8821E');
    d.append('circle').attr('cx',10*s).attr('cy',-9*s).attr('r',1.4*s).style('fill','#141412');
    d.append('path').attr('d','M'+(-13*s)+','+(1*s)+' q'+(-5*s)+','+(-6*s)+' '+(-2*s)+','+(-9*s)).style('fill','none').style('stroke','var(--accent)').style('stroke-width',3*s).style('stroke-linecap','round');
    return d;
  }

  /* 1. Journey: from a bag of ducks to every family */
  (function(){
    var host = document.getElementById('journey'); if (!host) return;
    var steps = [
      {t:'A bag of rubber ducks', s:'Party favors at home'},
      {t:"Mitchell's idea", s:'A game about hidden ducks'},
      {t:'Built together', s:'Dad, Mitchell and AI'},
      {t:'A real game', s:'Thirteen worlds, live and free'},
      {t:'Every family', s:'Free lessons and build nights', next:true}
    ];
    var built = false;
    function build(){
      host.innerHTML = '';
      var W = host.clientWidth, wide = W >= 760;
      var H = wide ? 300 : steps.length * 116 + 20;
      var svg = d3.select(host).append('svg').attr('viewBox','0 0 '+W+' '+H).attr('aria-hidden','true');
      var pts = steps.map(function(d,i){
        if (wide) { var x = 90 + i * (W - 180) / (steps.length - 1); return [x, i % 2 ? 110 : 150]; }
        return [34, 40 + i * 116];
      });
      var line = d3.line().curve(wide ? d3.curveCatmullRom.alpha(.5) : d3.curveLinear);
      var path = svg.append('path').attr('d', line(pts)).style('fill','none').style('stroke','var(--line)').style('stroke-width',2);
      var prog = svg.append('path').attr('d', line(pts)).style('fill','none').style('stroke','var(--ink)').style('stroke-width',2);
      var L = prog.node().getTotalLength();
      prog.attr('stroke-dasharray', L + ' ' + L).attr('stroke-dashoffset', L);
      var nodes = svg.selectAll('g.n').data(steps).join('g').attr('class','n').attr('transform', function(d,i){ return 'translate('+pts[i]+')'; });
      nodes.append('circle').attr('class','halo').attr('r',18).style('fill','var(--accent)').style('opacity',0);
      nodes.append('circle').attr('class','dot').attr('r',7).style('fill','var(--paper)').style('stroke','var(--ink)').style('stroke-width',2);
      var lab = nodes.append('g').attr('class','lab').style('opacity',0).attr('transform', function(d,i){
        if (!wide) return 'translate(28,-6)';
        return 'translate(0,'+(i % 2 ? -46 : 50)+')';
      });
      var anc = function(d,i){ return !wide ? 'start' : i === 0 ? 'start' : i === steps.length - 1 ? 'end' : 'middle'; };
      lab.attr('transform', function(d,i){ if (!wide) return 'translate(28,-6)'; var dx = i === 0 ? -20 : i === steps.length - 1 ? 20 : 0; return 'translate('+dx+','+(i % 2 ? -46 : 50)+')'; });
      lab.append('text').attr('class','serif').attr('text-anchor', anc).attr('dy', function(d,i){ return wide && i % 2 ? '-0.9em' : '0.35em'; })
        .style('font-size', wide ? '23px' : '24px').style('fill','var(--ink)').text(function(d){ return d.t; });
      lab.append('text').attr('text-anchor', anc).attr('dy', function(d,i){ return wide && i % 2 ? '0.6em' : '1.9em'; })
        .style('font-size','13px').style('fill', function(d){ return d.next ? 'var(--teal)' : 'var(--muted)'; }).style('font-weight', function(d){ return d.next ? 600 : 400; })
        .text(function(d){ return d.next ? 'Next: ' + d.s : d.s; });
      var dk = svg.append('g').attr('transform','translate('+pts[0]+')');
      var duckG = duck(dk.append('g').attr('transform','translate(0,-22)'), wide ? 1 : .9);
      var lengths = pts.map(function(p){ // approximate path length at each node
        var best = 0, bd = 1e9; for (var l = 0; l <= L; l += 2) { var q = prog.node().getPointAtLength(l), dd = (q.x-p[0])*(q.x-p[0]) + (q.y-p[1])*(q.y-p[1]); if (dd < bd) { bd = dd; best = l; } } return best;
      });
      function light(i){
        var n = d3.select(nodes.nodes()[i]);
        n.select('.dot').transition().duration(300).style('fill', steps[i].next ? 'var(--accent)' : 'var(--ink)');
        n.select('.lab').transition().duration(500).style('opacity',1);
        if (steps[i].next && !reduce) {
          (function pulse(){ n.select('.halo').style('opacity',.5).attr('r',8).transition().duration(1600).ease(d3.easeCubicOut).attr('r',26).style('opacity',0).on('end', pulse); })();
        }
      }
      if (reduce) {
        prog.attr('stroke-dashoffset',0); steps.forEach(function(d,i){ light(i); });
        var e = pts[pts.length-1]; dk.attr('transform','translate('+e+')'); return;
      }
      whenVisible(host, function(){
        if (built) return; built = true;
        var dur = 4200, lit = 0;
        light(0); lit = 1;
        d3.transition().duration(dur).ease(d3.easeCubicInOut).tween('go', function(){
          return function(t){
            var l = t * L; prog.attr('stroke-dashoffset', L - l);
            var p = prog.node().getPointAtLength(l); dk.attr('transform','translate('+p.x+','+p.y+')');
            duckG.attr('transform','translate(0,-22) rotate('+(Math.sin(t*40)*6)+')');
            while (lit < steps.length && l >= lengths[lit] - 1) { light(lit); lit++; }
          };
        });
      });
    }
    build();
    var lastW = host.clientWidth;
    window.addEventListener('resize', function(){ if (Math.abs(host.clientWidth - lastW) > 40) { lastW = host.clientWidth; built = false; build(); } });
  })();

  /* 2. SQL straw: a query pulls rows up to the dashboard */
  (function(){
    var host = document.getElementById('straw'); if (!host) return;
    var W = 560, H = 460;
    var svg = d3.select(host).append('svg').attr('viewBox','0 0 '+W+' '+H).attr('aria-hidden','true');
    // dashboard card
    var dash = svg.append('g').attr('transform','translate(300,20)');
    dash.append('rect').attr('width',240).attr('height',130).attr('rx',8).style('fill','var(--card)').style('stroke','var(--line)');
    dash.append('text').attr('x',20).attr('y',32).style('font-size','12px').style('letter-spacing','.14em').style('font-weight',600).style('fill','var(--muted)').text("MITCHELL'S DASHBOARD");
    dash.append('text').attr('x',20).attr('y',58).style('font-size','14px').style('fill','var(--muted)').text('Players');
    var num = dash.append('text').attr('class','serif').attr('x',20).attr('y',114).style('font-size','58px').style('fill','var(--ink)').text('0');
    var bars = dash.append('g').attr('transform','translate(120,70)');
    d3.range(8).forEach(function(i){ bars.append('rect').attr('x', i*13).attr('y',44).attr('width',9).attr('height',0).attr('rx',2).style('fill','var(--accent)'); });
    // table
    var tb = svg.append('g').attr('transform','translate(20,250)');
    tb.append('text').attr('x',0).attr('y',-14).style('font-size','12px').style('letter-spacing','.14em').style('font-weight',600).style('fill','var(--muted)').text('PLAYERS TABLE');
    var cols = [70, 110, 70, 60], rowsN = 8, rh = 22;
    var rows = tb.selectAll('g.r').data(d3.range(rowsN + 1)).join('g').attr('class','r').attr('transform', function(d){ return 'translate(0,'+(d*rh)+')'; });
    rows.append('rect').attr('width', d3.sum(cols)).attr('height', rh).style('fill', function(d){ return d === 0 ? 'var(--paper-2)' : 'var(--card)'; }).style('stroke','var(--line-2)');
    var x0 = 0;
    cols.forEach(function(cw, ci){
      rows.append('rect').attr('x', x0 + 8).attr('y', rh/2 - 3).attr('height', 6).attr('rx', 3)
        .attr('width', function(d){ return d === 0 ? cw * .55 : cw * (.35 + ((d * 7 + ci * 3) % 5) / 10); })
        .style('fill', function(d){ return d === 0 ? 'var(--muted)' : 'var(--line)'; });
      x0 += cw;
    });
    var tableW = d3.sum(cols);
    // straw
    var strawPath = 'M' + (tableW - 30) + ',245 C ' + (tableW - 30) + ',190 400,220 400,150';
    var straw = svg.append('path').attr('d', strawPath).style('fill','none').style('stroke','var(--teal)').style('stroke-width',16).style('stroke-linecap','round').style('opacity',.22);
    svg.append('path').attr('d', strawPath).style('fill','none').style('stroke','var(--teal)').style('stroke-width',2).style('stroke-dasharray','2 8').style('opacity',.6);
    var sp = straw.node(), SL = sp.getTotalLength();
    // code
    var code = svg.append('text').attr('x',20).attr('y',200).style('font-family','ui-monospace,SFMono-Regular,Menlo,Consolas,monospace').style('font-size','15px').style('fill','var(--ink)');
    var q = 'SELECT COUNT(*) FROM players';
    svg.append('text').attr('x',20).attr('y',176).style('font-size','12px').style('letter-spacing','.14em').style('font-weight',600).style('fill','var(--teal)').text('THE STRAW (A SQL QUERY)');
    var parts = svg.append('g');
    var running = false, timer = null;
    function finalState(){ code.text(q); num.text(8); bars.selectAll('rect').attr('y',0).attr('height',44); }
    if (reduce) { finalState(); return; }
    function run(){
      running = true;
      code.text(''); num.text(0); bars.selectAll('rect').attr('y',44).attr('height',0); rows.select('rect').style('fill', function(d){ return d === 0 ? 'var(--paper-2)' : 'var(--card)'; });
      var i = 0;
      (function type(){ if (!running) return; code.text(q.slice(0, ++i) + (i < q.length ? '▌' : '')); if (i < q.length) setTimeout(type, 45); else sip(); })();
      function sip(){
        var count = 0;
        d3.range(rowsN).forEach(function(k){
          setTimeout(function(){
            if (!running) return;
            var row = d3.select(rows.nodes()[k + 1]).select('rect');
            row.transition().duration(200).style('fill','color-mix(in srgb, var(--accent) 35%, var(--card))').transition().delay(400).duration(600).style('fill','var(--card)');
            var c = parts.append('circle').attr('r',5).style('fill','var(--accent)');
            c.transition().duration(900).ease(d3.easeCubicIn).tween('up', function(){ return function(t){ var p = sp.getPointAtLength(t * SL); c.attr('cx',p.x).attr('cy',p.y); }; })
              .on('end', function(){ c.remove(); count++; num.text(count); d3.select(bars.selectAll('rect').nodes()[count-1]).transition().duration(300).attr('y',0).attr('height',44); if (count === rowsN) timer = setTimeout(function(){ if (running) run(); }, 4200); });
          }, k * 320);
        });
      }
    }
    whenVisible(host, run, function(){ running = false; clearTimeout(timer); finalState(); });
  })();

  /* 3. Build loop */
  (function(){
    var host = document.getElementById('loop'); if (!host) return;
    var steps = [
      {t:'Dream', s:'Draw a new duck on paper.'},
      {t:'Plan', s:'"When you tap my duck, it does a flip."'},
      {t:'Build', s:'Ask the AI helper, step by step.'},
      {t:'Test', s:'Try it. What broke?'},
      {t:'Fix', s:'Fix it, then go around again.'}
    ];
    var S = 520, cx = S/2, cy = S/2, R = 190;
    host.style.maxWidth = '560px'; host.style.margin = '0 auto';
    var svg = d3.select(host).append('svg').attr('viewBox','0 0 '+S+' '+S).attr('aria-hidden','true');
    svg.append('circle').attr('cx',cx).attr('cy',cy).attr('r',R).style('fill','none').style('stroke','var(--line)').style('stroke-width',1.5);
    var arc = svg.append('path').style('fill','none').style('stroke','var(--accent)').style('stroke-width',3).style('stroke-linecap','round');
    var ang = function(i){ return -Math.PI/2 + i * 2 * Math.PI / steps.length; };
    var pos = function(a){ return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
    var nodes = svg.selectAll('g.n').data(steps).join('g').attr('class','n').attr('transform', function(d,i){ return 'translate('+pos(ang(i))+')'; });
    nodes.append('circle').attr('r',38).style('fill','var(--card)').style('stroke','var(--line)').style('stroke-width',1.5);
    nodes.append('text').attr('class','serif').attr('text-anchor','middle').attr('dy','0.35em').style('font-size','21px').style('fill','var(--ink)').text(function(d){ return d.t; });
    var mover = svg.append('circle').attr('r',7).style('fill','var(--ink)');
    var center = svg.append('g').attr('transform','translate('+cx+','+cy+')');
    center.append('text').attr('text-anchor','middle').attr('y',-58).style('font-size','12px').style('letter-spacing','.16em').style('font-weight',600).style('fill','var(--muted)').text('KID DRIVES · GROWN-UP CO-PILOTS');
    var big = center.append('text').attr('class','serif').attr('text-anchor','middle').attr('y',-4).style('font-size','52px').style('fill','var(--ink)');
    var small = center.append('foreignObject').attr('x',-130).attr('y',16).attr('width',260).attr('height',80);
    var sdiv = small.append('xhtml:div').style('text-align','center').style('font-size','16px').style('line-height','1.35').style('color','var(--muted)').style('font-family','var(--sans)');
    var arcGen = d3.arc().innerRadius(R).outerRadius(R);
    function setStep(i){
      nodes.select('circle').transition().duration(400).style('fill', function(d,k){ return k === i ? 'var(--accent)' : 'var(--card)'; }).style('stroke', function(d,k){ return k === i ? 'var(--accent)' : 'var(--line)'; });
      nodes.select('text').style('fill', function(d,k){ return k === i ? '#141412' : 'var(--ink)'; });
      big.text(steps[i].t); sdiv.text(steps[i].s);
      center.style('opacity',0).transition().duration(500).style('opacity',1);
    }
    var cur = 0, timer = null, on = false;
    function step(){
      if (!on) return;
      var from = cur, to = (cur + 1) % steps.length;
      var a0 = ang(from) + Math.PI/2, a1 = a0 + 2*Math.PI/steps.length;
      d3.transition().duration(1000).ease(d3.easeCubicInOut).tween('m', function(){
        return function(t){
          var a = a0 + (a1 - a0) * t;
          var p = pos(a - Math.PI/2); mover.attr('cx',p[0]).attr('cy',p[1]);
          arc.attr('d', arcGen({startAngle:a0, endAngle:a})).attr('transform','translate('+cx+','+cy+')');
        };
      }).on('end', function(){ cur = to; setStep(cur); arc.attr('d', null); timer = setTimeout(step, 1900); });
    }
    var p0 = pos(ang(0)); mover.attr('cx',p0[0]).attr('cy',p0[1]);
    setStep(0);
    if (reduce) { center.style('opacity',1); return; }
    whenVisible(host, function(){ on = true; timer = setTimeout(step, 1200); }, function(){ on = false; clearTimeout(timer); });
  })();

  /* 4. Ripple: one family, then many */
  (function(){
    var host = document.getElementById('ripple'); if (!host) return;
    var S = 540, c = S/2;
    var svg = d3.select(host).append('svg').attr('viewBox','0 0 '+S+' '+S).attr('aria-hidden','true');
    var rings = [{r:95, n:6, t:'Build nights'}, {r:170, n:11, t:'Families at home'}, {r:240, n:16, t:'More families, next'}];
    var rip = svg.append('g');
    rings.forEach(function(rg){ svg.append('circle').attr('cx',c).attr('cy',c).attr('r',rg.r).style('fill','none').style('stroke','var(--line-2)').style('stroke-dasharray','2 6'); });
    function pair(g, x, y, a, s){
      var dx = Math.cos(a + 1.2) * 9 * s, dy = Math.sin(a + 1.2) * 9 * s;
      var p = g.append('g').attr('transform','translate('+x+','+y+')');
      p.append('line').attr('x1',-dx).attr('y1',-dy).attr('x2',dx).attr('y2',dy).style('stroke','var(--muted)').style('stroke-width',1.2);
      p.append('circle').attr('cx',-dx).attr('cy',-dy).attr('r',6*s).style('fill','var(--ink)');
      p.append('circle').attr('cx',dx).attr('cy',dy).attr('r',4.2*s).style('fill','var(--accent)');
      return p;
    }
    var groups = rings.map(function(rg, ri){
      var g = svg.append('g');
      d3.range(rg.n).forEach(function(k){
        var a = (k / rg.n) * 2 * Math.PI + ri * .45 + Math.sin(k * 3.1) * .08;
        var rr = rg.r + Math.sin(k * 7.3 + ri) * 9;
        pair(g, c + rr * Math.cos(a), c + rr * Math.sin(a), a, 1);
      });
      g.append('text').attr('x', c).attr('y', c - rg.r - 14).attr('text-anchor','middle').style('font-size','12px').style('letter-spacing','.12em').style('font-weight',600).style('fill','var(--muted)').text(rg.t.toUpperCase());
      return g;
    });
    var home = svg.append('g');
    pair(home, c, c, -0.6, 1.9);
    home.append('text').attr('x',c).attr('y',c+46).attr('text-anchor','middle').attr('class','serif').style('font-size','20px').style('fill','var(--ink)').text('Our kitchen table');
    // legend
    var lg = svg.append('g').attr('transform','translate(8,'+(S-10)+')');
    lg.append('circle').attr('cx',6).attr('cy',-5).attr('r',6).style('fill','var(--ink)');
    lg.append('text').attr('x',18).attr('y',0).style('font-size','13px').style('fill','var(--muted)').text('grown-up');
    lg.append('circle').attr('cx',96).attr('cy',-5).attr('r',4.2).style('fill','var(--accent)');
    lg.append('text').attr('x',106).attr('y',0).style('font-size','13px').style('fill','var(--muted)').text('kid');
    if (reduce) return;
    groups.forEach(function(g){ g.style('opacity',0); });
    var on = false, t1 = null;
    function wave(){
      if (!on) return;
      rip.append('circle').attr('cx',c).attr('cy',c).attr('r',20).style('fill','none').style('stroke','var(--accent)').style('stroke-width',2).style('opacity',.8)
        .transition().duration(3200).ease(d3.easeCubicOut).attr('r',260).style('opacity',0).remove();
      t1 = setTimeout(wave, 1600);
    }
    var shown = false;
    whenVisible(host, function(){
      on = true; wave();
      if (!shown) { shown = true; groups.forEach(function(g, i){ g.transition().delay(500 + i * 900).duration(900).style('opacity',1); }); }
    }, function(){ on = false; clearTimeout(t1); });
  })();
})();
