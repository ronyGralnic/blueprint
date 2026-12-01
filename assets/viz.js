/* Blueprint visual library. Icons, scroll reveals, counters, an animation loop that runs only on-screen,
   data-driven scenes (nodes + flowing links) and small explanatory visuals. Exposes window.BV.
   Every animation respects prefers-reduced-motion (shows the end state, no loops). */
(function(){
  "use strict";
  var D = window.Desk, esc = D.esc;
  var BV = window.BV = {};
  var REDUCE = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  BV.reduce = REDUCE;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------------- icons (original pictograms, 24×24, stroke = currentColor) ---------------- */
  var P = {
    sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    panel:'<path d="M4 15 7 5h13l-3 10z"/><path d="M5.5 10h13M11 5l-2 10M15.5 5l-2 10M10 19h5M12.5 15v4"/>',
    wind:'<path d="M12 21V11"/><circle cx="12" cy="9.5" r="1.4"/><path d="M12 8.1 11 2.5c2.5.3 3.3 2.9 1 5.6M13.3 10.2l5.3 2c-.4 2.4-3.2 3-5.5.8M10.7 10.2l-4.4 3.6c-1.9-1.6-1-4.3 2.4-5"/>',
    grid:'<path d="M12 2.5 7 21.5M12 2.5l5 19M8.6 15h6.8M9.6 10.5h4.8M5 6.5h14M7 6.5l-2 2M17 6.5l2 2"/>',
    coal:'<path d="M3.5 20.5V11l5 3V11l5 3V7.5h3V4h2.5v16.5z"/><path d="M15 4.5c0-1.2 1-2 2-2"/>',
    oil:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    thermo:'<path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7"/>',
    building:'<path d="M5 21V4h9v17M14 9h5v12M3 21h18M8 7.5h3M8 11h3M8 14.5h3M16.5 12.5h1M16.5 16h1"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
    flag:'<path d="M5 21V3.5M5 4h12l-2.5 4L17 12H5"/>',
    truck:'<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.5v3h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    car:'<path d="M4 16v-3l2-5h12l2 5v3zM4 16v2h3v-2M17 16v2h3v-2M6.5 13h.01M17.5 13h.01"/>',
    battery:'<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3M6.5 10v4M9.5 10v4"/>',
    station:'<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 7h5v4H7zM15 9h2.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5"/>',
    bolt:'<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    server:'<rect x="4" y="3.5" width="16" height="7" rx="1.5"/><rect x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M8 7h.01M8 17h.01M12 7h5M12 17h5"/>',
    db:'<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
    tape:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M8 14.5h8"/>',
    phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    cpu:'<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3.5v3.5M14 3.5v3.5M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5M10 10h4v4h-4z"/>',
    chart:'<path d="M3.5 20.5h17M5.5 17l4.5-5.5 3.5 3L19 7.5"/><path d="M15.5 7.5H19V11"/>',
    clock:'<circle cx="12" cy="12" r="8.8"/><path d="M12 7v5l3.3 2"/>',
    timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M19 6l1.5-1.5"/>',
    lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    warn:'<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    check:'<path d="m4.5 12.5 5 5L19.5 7"/>',
    x:'<path d="M6 6l12 12M18 6 6 18"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    swap:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    route:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16"/>',
    map:'<path d="M3 6.5 9 4l6 2.5 6-2.5v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>',
    sensor:'<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    gauge:'<path d="M3.5 16a8.5 8.5 0 1 1 17 0"/><path d="m12 16 4-5M7 16h.01M17 16h.01"/>',
    funnel:'<path d="M3.5 4.5h17l-6.5 8v6l-4 2v-8z"/>',
    "wifi-off":'<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.4M19 13a10 10 0 0 0-3.2-2.1M2 9.5A15 15 0 0 1 7 6.6M22 9.5A15 15 0 0 0 11 5.5M12 20h.01"/>',
    leaf:'<path d="M5 19c0-8 5-13.5 15-14 .5 10-5 15-13 15"/><path d="M5 19c3-4 6-6.5 9.5-8"/>',
    money:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
    plug:'<path d="M9 2.5v5M15 2.5v5M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0zM12 16v5.5"/>',
    chat:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-6.5 8-6.5s7.2 2 8 6.5"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    scale:'<path d="M12 3.5v17M7 20.5h10M4.5 7h15M4.5 7 2 13a2.8 2.8 0 0 0 5 0zM19.5 7 17 13a2.8 2.8 0 0 0 5 0z"/>',
    log:'<path d="M4 4.5h16M4 9.5h16M4 14.5h16M4 19.5h10"/>',
    gate:'<path d="M3 20.5h18M5 20.5V8l7-4.5L19 8v12.5M9 20.5v-6h6v6"/>',
    calc:'<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6.5h8M8 11h.01M12 11h.01M16 11h.01M8 14.5h.01M12 14.5h.01M16 14.5h.01M8 18h.01M12 18h4"/>',
    play:'<path d="M7 4.5v15l12-7.5z"/>',
    shield:'<path d="M12 2.5 4.5 5.5v6c0 5 3.3 8.5 7.5 10 4.2-1.5 7.5-5 7.5-10v-6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    city:'<path d="M3 21V10h5v11M8 21V4h7v17M15 21v-8h6v8M2 21h20M11 8h1M11 11.5h1M11 15h1"/>',
    question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7M12 16.8h.01"/>',
    sparkle:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
  };
  BV.icon = function(name, cls){
    return '<svg class="ic '+(cls||"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[name]||P.sparkle)+'</svg>';
  };
  BV.iconSvg = function(name, x, y, s, cls){
    return '<g class="'+(cls||"")+'" transform="translate('+x+' '+y+') scale('+(s/24)+')"><g fill="none" stroke="currentColor" stroke-width="'+(1.8*24/s*0.9).toFixed(2)+'" stroke-linecap="round" stroke-linejoin="round">'+(P[name]||P.sparkle)+'</g></g>';
  };

  /* ---------------- reveal on scroll + counters ---------------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); if(e.target._onIn) e.target._onIn(); io.unobserve(e.target); } });
  }, {rootMargin:"0px 0px -12% 0px", threshold:0.12}) : null;
  BV.reveal = function(root){
    D.$$(".rv", root).forEach(function(el){ if(REDUCE || !io){ el.classList.add("in"); if(el._onIn) el._onIn(); } else io.observe(el); });
    D.$$("[data-count]", root).forEach(function(el){
      var host = el.closest(".rv") || el;
      var run = function(){ BV.countUp(el); };
      if(host.classList.contains("in")) run(); else { var prev = host._onIn; host._onIn = function(){ if(prev) prev(); run(); }; }
    });
  };
  BV.countUp = function(el){
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec||0), pre = el.dataset.pre||"", suf = el.dataset.suf||"";
    var fmt = function(v){ return pre + Number(v).toLocaleString("en-US",{minimumFractionDigits:dec,maximumFractionDigits:dec}) + suf; };
    if(REDUCE){ el.textContent = fmt(to); return; }
    var t0 = performance.now(), dur = 1300;
    (function tick(t){ var k = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-k,3); el.textContent = fmt(to*e); if(k<1) requestAnimationFrame(tick); })(t0);
  };

  /* ---------------- animation loop: runs only while the element is on screen ---------------- */
  var loops = [];
  var vio = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ var L = e.target._loop; if(L) L.visible = e.isIntersecting; });
  }) : null;
  BV.loop = function(el, fn){
    var L = {el:el, fn:fn, visible:!vio, t:0};
    el._loop = L; loops.push(L); if(vio) vio.observe(el);
    if(REDUCE) fn(2.2, 0); // a single still frame
    return L;
  };
  if(!REDUCE){
    var last = performance.now();
    (function frame(now){
      var dt = Math.min(0.05,(now-last)/1000); last = now;
      for(var i=0;i<loops.length;i++){ var L = loops[i]; if(L.visible && document.body.contains(L.el)){ L.t += dt; L.fn(L.t, dt); } }
      requestAnimationFrame(frame);
    })(last);
  }

  /* ---------------- scenes: nodes + animated links ----------------
     spec: {w,h, nodes:[{id,icon,label,x,y,s,tone,pulse,meter:[from,to],drive:[x1,x2],badge}],
            links:[{from,to,kind:"flow"|"lost"|"dash"|"question", bend, label, n, speed}], zones:[{x,y,w,h,label,tone}], ground:y } */
  var TONE = {sun:"var(--c-source)", bad:"var(--bad)", good:"var(--good)", accent:"var(--accent)", muted:"var(--muted)", edge:"var(--c-edge)", store:"var(--c-store)", ingest:"var(--c-ingest)", client:"var(--c-client)"};
  function nodeById(spec, id){ for(var i=0;i<spec.nodes.length;i++) if(spec.nodes[i].id===id) return spec.nodes[i]; }
  function linkPath(a, b, bend){
    var ax=a.x, ay=a.y, bx=b.x, by=b.y, mx=(ax+bx)/2, my=(ay+by)/2 - (bend||0);
    return "M"+ax+" "+ay+" Q"+mx+" "+my+" "+bx+" "+by;
  }
  BV.scene = function(spec, cls){
    var s = '<svg class="scene '+(cls||"")+'" viewBox="0 0 '+spec.w+' '+spec.h+'" role="img" aria-label="'+esc(spec.alt||"")+'" direction="ltr" style="direction:ltr">';
    if(spec.ground) s += '<path class="sc-ground" d="M0 '+spec.ground+' H'+spec.w+'"/><path class="sc-road" d="M0 '+(spec.ground+18)+' H'+spec.w+'"/>';
    (spec.zones||[]).forEach(function(z){
      s += '<g class="sc-zone"><rect x="'+z.x+'" y="'+z.y+'" width="'+z.w+'" height="'+z.h+'" rx="12" style="stroke:'+(TONE[z.tone]||TONE.muted)+'"/>'+
        (z.label?'<text x="'+(z.x+z.w/2)+'" y="'+(z.y+z.h-10)+'" text-anchor="middle" style="fill:'+(TONE[z.tone]||TONE.muted)+'">'+esc(z.label)+'</text>':'')+'</g>';
    });
    (spec.links||[]).forEach(function(l,i){
      var a = nodeById(spec,l.from), b = nodeById(spec,l.to); if(!a||!b) return;
      s += '<path class="sc-link sc-'+(l.kind||"flow")+'" id="'+spec.id+'-l'+i+'" d="'+linkPath(a,b,l.bend)+'"/>';
      if(l.label){ var lx=(a.x+b.x)/2, ly=(a.y+b.y)/2-(l.bend||0)/2-8+(l.dy||0); s += '<text class="sc-llabel sc-'+(l.kind||"flow")+'" x="'+lx+'" y="'+ly+'" text-anchor="middle">'+esc(l.label)+'</text>'; }
      s += '<g class="sc-parts" data-l="'+i+'"></g>';
    });
    spec.nodes.forEach(function(n){
      var sz = n.s||46, tone = TONE[n.tone]||TONE.accent;
      s += '<g class="sc-node'+(n.pulse?' pulse':'')+'" data-id="'+n.id+'" transform="translate('+n.x+' '+n.y+')" style="color:'+tone+'">';
      if(!n.bare) s += '<circle class="sc-disc" r="'+(sz*0.72)+'"/>';
      if(n.pulse) s += '<circle class="sc-halo" r="'+(sz*0.72)+'"/>';
      s += BV.iconSvg(n.icon, -sz/2, -sz/2, sz);
      if(n.meter) s += '<g class="sc-meter" transform="translate('+(sz*0.55)+' '+(-sz*0.7)+')"><rect width="26" height="12" rx="3"/><rect class="lvl" x="2" y="2" width="'+(22*n.meter[0]/100)+'" height="8" rx="1.5"/></g>';
      if(n.badge) s += '<text class="sc-badge" y="'+(-sz*0.85)+'" text-anchor="middle">'+esc(n.badge)+'</text>';
      if(n.label) s += '<text class="sc-label" y="'+(sz*0.72+18)+'" text-anchor="middle">'+esc(n.label)+'</text>';
      s += '</g>';
    });
    return s + '</svg>';
  };
  BV.mountScene = function(svg, spec){
    var links = (spec.links||[]).map(function(l,i){
      var path = svg.querySelector("#"+spec.id+"-l"+i); if(!path) return null;
      var len = path.getTotalLength(), g = svg.querySelector('.sc-parts[data-l="'+i+'"]');
      var n = l.n || (l.kind==="lost"?6:l.kind==="question"?0:7), dots = [];
      for(var k=0;k<n;k++){ var c = document.createElementNS(NS,"circle"); c.setAttribute("r", l.kind==="lost"?3:3.4); c.setAttribute("class","sc-dot sc-"+(l.kind||"flow")); g.appendChild(c); dots.push(c); }
      return {l:l, path:path, len:len, dots:dots};
    }).filter(Boolean);
    var drivers = spec.nodes.filter(function(n){ return n.drive || n.meter; }).map(function(n){
      return {n:n, g:svg.querySelector('.sc-node[data-id="'+n.id+'"]'), lvl:svg.querySelector('.sc-node[data-id="'+n.id+'"] .lvl')};
    });
    BV.loop(svg, function(t){
      links.forEach(function(L){
        var sp = L.l.speed || (L.l.kind==="lost"?0.22:0.3);
        L.dots.forEach(function(c,k){
          var u = ((t*sp) + k/L.dots.length) % 1, p = L.path.getPointAtLength(u*L.len);
          c.setAttribute("cx", p.x); c.setAttribute("cy", p.y);
          c.style.opacity = L.l.kind==="lost" ? (1-u).toFixed(2) : (u<0.08? u/0.08 : u>0.92 ? (1-u)/0.08 : 1).toFixed(2);
        });
      });
      drivers.forEach(function(d){
        var n = d.n, u = (t*0.07) % 1;
        if(n.drive){ var x = n.drive[0] + (n.drive[1]-n.drive[0])*u; d.g.setAttribute("transform","translate("+x+" "+n.y+")"); }
        if(n.meter && d.lvl){ var v = n.meter[0] + (n.meter[1]-n.meter[0])*u; d.lvl.setAttribute("width", (22*v/100).toFixed(1)); d.lvl.style.fill = v<30 ? "var(--bad)" : v<60 ? "var(--warn)" : "var(--good)"; }
      });
    });
  };

  /* built-in scene presets (data, not code paths: items may also pass a full spec) */
  BV.SCENES = {
    surplus:{w:760,h:350,ground:292,alt:"שמש ורוח מייצרות חשמל, הרשת לא קולטת את כולו והעודף הולך לאיבוד, בזמן שמשאית בכביש מחכה לסוללה",
      nodes:[{id:"sun",icon:"sun",x:690,y:62,s:70,tone:"sun",pulse:true,bare:true},
             {id:"panel",icon:"panel",x:640,y:200,s:58,tone:"sun",label:"פאנלים סולאריים"},
             {id:"wind",icon:"wind",x:520,y:100,s:50,tone:"ingest",label:"טורבינות רוח"},
             {id:"grid",icon:"grid",x:390,y:180,s:62,tone:"accent",label:"רשת החשמל: מלאה"},
             {id:"city",icon:"city",x:220,y:96,s:54,tone:"muted",label:"ערים ומפעלים"},
             {id:"lost",icon:"x",x:470,y:262,s:30,tone:"bad",label:"הולך לאיבוד",bare:true},
             {id:"station",icon:"station",x:110,y:216,s:56,tone:"edge",label:"תחנת החלפה"},
             {id:"truck",icon:"truck",x:560,y:318,s:46,tone:"client",drive:[720,150],meter:[95,15],bare:true}],
      links:[{from:"sun",to:"panel",kind:"flow",bend:14,n:5},{from:"panel",to:"grid",kind:"flow",bend:30,n:9},{from:"wind",to:"grid",kind:"flow",bend:-10,n:5},{from:"grid",to:"city",kind:"flow",bend:24,n:5},
             {from:"panel",to:"lost",kind:"lost",bend:-24,n:8},{from:"lost",to:"station",kind:"question",bend:60,label:"?"}]},
    bottleneck:{w:520,h:240,alt:"הרשת מעבירה רק חלק מהייצור; השאר הולך לאיבוד ובמקביל נבנות תחנות פחם",
      nodes:[{id:"sun",icon:"panel",x:70,y:100,s:46,tone:"sun",label:"ייצור בצהריים"},
             {id:"grid",icon:"grid",x:260,y:100,s:46,tone:"accent",label:"קו מתח מלא"},
             {id:"use",icon:"city",x:450,y:100,s:44,tone:"muted",label:"צריכה"},
             {id:"lost",icon:"x",x:260,y:205,s:22,tone:"bad",label:"מכבים פאנלים",bare:true},
             {id:"coal",icon:"coal",x:450,y:205,s:34,tone:"muted",label:"פחם \"ליתר ביטחון\""}],
      links:[{from:"sun",to:"grid",kind:"flow",n:10,speed:0.45},{from:"grid",to:"use",kind:"flow",n:4},{from:"sun",to:"lost",kind:"lost",bend:-30,n:7}]},
    prompt:{w:760,h:230,alt:"עודף חשמל נכנס למערכת, שמתזמנת טעינה בתחנות ומבטיחה סוללה לכל משאית שהזמינה",
      nodes:[{id:"sun",icon:"sun",x:680,y:90,s:48,tone:"sun",label:"עודף חשמל"},
             {id:"sys",icon:"cpu",x:450,y:90,s:56,tone:"accent",label:"המערכת שלנו",pulse:true},
             {id:"st",icon:"station",x:250,y:90,s:46,tone:"edge",label:"תחנות החלפה"},
             {id:"truck",icon:"truck",x:80,y:90,s:44,tone:"client",label:"משאית שהזמינה",meter:[20,100]},
             {id:"phone",icon:"phone",x:600,y:196,s:30,tone:"client",label:"הזמנה מהאפליקציה",bare:true}],
      links:[{from:"sun",to:"sys",kind:"flow",n:6},{from:"sys",to:"st",kind:"flow",label:"מתי לטעון",n:5},{from:"st",to:"truck",kind:"flow",label:"סוללה מלאה",n:4},{from:"phone",to:"sys",kind:"dash",n:3,bend:-30}]}
  };
  BV.sceneSpec = function(nameOrSpec, id){
    var s = typeof nameOrSpec === "string" ? JSON.parse(JSON.stringify(BV.SCENES[nameOrSpec])) : JSON.parse(JSON.stringify(nameOrSpec));
    s.id = id; return s;
  };

  /* ---------------- minute visuals ---------------- */
  var MV = BV.minute = {};
  MV.delta = function(v){
    var h1 = 150, h2 = Math.round(150*v.to/v.from);
    return '<div class="mv mv-delta"><div class="big" data-count="'+Math.abs(v.to-v.from).toFixed(1)+'" data-dec="1" data-pre="−" data-suf="%">0%</div>'+
      '<div class="cols"><div class="col"><div class="bar was" style="--h:'+h1+'px"></div><span>'+esc(v.labelFrom)+'</span></div>'+
      '<div class="col"><div class="bar now" style="--h:'+h2+'px"><i style="--gap:'+(h1-h2)+'px"></i></div><span>'+esc(v.labelTo)+'</span></div></div>'+
      '<p class="mv-note">'+esc(v.note)+'</p></div>';
  };
  MV.bubbles = function(v){
    return '<div class="mv mv-bub"><svg viewBox="0 0 360 200" direction="ltr" style="direction:ltr" aria-hidden="true">'+
      '<circle class="cn" cx="230" cy="100" r="88"/><path class="slice" d="M230 100 L318 100 A88 88 0 0 0 317.6 83.0 Z"/>'+
      '<circle class="uk" cx="70" cy="100" r="16"/><path class="eqline" d="M92 100 H130"/>'+
      '<text x="230" y="104" text-anchor="middle" class="t1">'+esc(v.big)+'</text><text x="230" y="124" text-anchor="middle" class="t2">'+esc(v.bigNote)+'</text>'+
      '<text x="70" y="140" text-anchor="middle" class="t2">'+esc(v.small)+'</text></svg><p class="mv-eq">'+esc(v.eq)+'</p></div>';
  };
  MV.sort = function(v){
    return '<div class="mv mv-sort"><div class="bins">'+v.bins.map(function(b,i){
      return '<div class="bin b'+i+'"><b>'+esc(b)+'</b><div class="slot">'+v.items.filter(function(x){return x.bin===i;}).map(function(x,k){
        return '<span class="chipv" style="--d:'+(k*0.18+i*0.5)+'s">'+BV.icon(x.icon)+esc(x.label)+'</span>';
      }).join("")+'</div></div>';
    }).join("")+'</div></div>';
  };
  MV.bars = function(v){
    var max = Math.max.apply(null, v.items.map(function(x){return x.value;}));
    return '<div class="mv mv-bars">'+v.items.map(function(x,i){
      return '<div class="hb'+(x.hl?' hl':'')+(x.approx?' approx':'')+'"><div class="lab">'+BV.icon(x.icon)+'<span>'+esc(x.label)+'</span></div>'+
        '<div class="track"><div class="fill" style="--w:'+(100*x.value/max).toFixed(1)+'%;--d:'+(i*0.15)+'s"></div>'+
        '<b dir="ltr">'+(x.approx?'~':'')+'<span data-count="'+x.value+'">0</span>'+esc(v.unit||"")+'</b></div>'+
        (x.note?'<small>'+esc(x.note)+'</small>':'')+'</div>';
    }).join("")+'</div>';
  };
  MV.waffle = function(v){
    return '<div class="mv mv-waffle">'+v.items.map(function(x){
      var cells = ""; for(var i=0;i<12;i++){ cells += '<i class="'+(i < Math.round(x.frac*12) ? 'on' : '')+'" style="--d:'+(i*0.06)+'s">'+BV.icon(x.icon)+'</i>'; }
      return '<div class="wf"><div class="cells">'+cells+'</div><div class="cap"><b>'+esc(x.txt)+'</b>'+esc(x.label)+'</div></div>';
    }).join("")+'</div>';
  };
  MV.scene = function(v, id){ return '<div class="mv mv-scene" data-scene="'+v.scene+'" data-sid="'+id+'">'+BV.scene(BV.sceneSpec(v.scene,id))+'</div>'; };

  /* ---------------- requirement gauges: one animated mini-visual per requirement ----------------
     BV.gauge[type](req) → markup (static, readable without JS motion); BV.mountGauges(root) animates
     each one, only while it is on screen. Caption text comes from the item (req.cap). */
  var GC = {good:"var(--good)", bad:"var(--bad)", acc:"var(--accent)", store:"var(--c-store)", src:"var(--c-source)", ing:"var(--c-ingest)",
            edge:"var(--c-edge)", cli:"var(--c-client)", mut:"var(--muted)", warn:"var(--warn)"};
  var gzSeq = 0;
  function gi(name, x, y, s, color, cls){ return '<g class="'+(cls||"")+'" style="color:'+color+'">'+BV.iconSvg(name, x, y, s)+'</g>'; }
  function cyc(t, p){ return (t % p) / p; }
  function clamp(u){ return u<0?0:u>1?1:u; }
  function ease(u){ u = clamp(u); return u<0.5 ? 2*u*u : 1-Math.pow(-2*u+2,2)/2; }
  function fmtN(n){ return Math.round(n).toLocaleString("en-US"); }
  function tx(x, y, s, cls, anchor){ return '<text class="'+(cls||"gz-t")+'" x="'+x+'" y="'+y+'" text-anchor="'+(anchor||"middle")+'">'+s+'</text>'; }
  var GZ = {};

  GZ.collect = {stat:'נקלטו <b class="gz-n" dir="ltr">0</b> מדידות',
    draw:function(id){ return '<path class="gz-track" d="M34 17 L196 48 M34 48 L196 48 M34 79 L196 48"/>'+gi("sensor",6,6,22,GC.src)+gi("panel",6,37,22,GC.src)+gi("wind",6,68,22,GC.ing)+
      '<circle class="gz-hub" cx="214" cy="48" r="20"/>'+gi("tape",201,35,26,GC.store)+'<g class="dots"></g>'; },
    run:function(svg, host){
      var g = svg.querySelector(".dots"), ds = [], n = host.querySelector(".gz-n");
      for(var k=0;k<12;k++){ var c = document.createElementNS(NS,"circle"); c.setAttribute("r","3"); c.style.fill = k%3===2 ? GC.ing : GC.src; g.appendChild(c); ds.push(c); }
      return function(t){
        ds.forEach(function(c,k){ var s = k%3, u = ((t*0.5)+k/12)%1, y0 = 17+s*31;
          c.setAttribute("cx",(34+u*162).toFixed(1)); c.setAttribute("cy",(y0+(48-y0)*u).toFixed(1)); c.style.opacity = (u<0.1?u*10:u>0.9?(1-u)*10:1).toFixed(2); });
        n.textContent = fmtN(t*41200);
      };
    }};

  function fc(x){ var ph = ((x-10)%120)/120, v = ph<0.75 ? Math.sin(Math.PI*ph/0.75) : 0; return 80 - 54*v*(x>120?0.85:1); }
  GZ.forecast = {stat:'עכשיו ← <b>24 שעות קדימה</b>',
    draw:function(id){
      var past = "", fut = "", up = [], lo = [];
      for(var x=10;x<=120;x+=3) past += (x===10?"M":" L")+x+" "+fc(x).toFixed(1);
      for(x=120;x<=230;x+=3){ var y = fc(x), w = (x-120)/110*16; fut += (x===120?"M":" L")+x+" "+y.toFixed(1); up.push(x+","+(y-w).toFixed(1)); lo.unshift(x+","+Math.min(82,y+w).toFixed(1)); }
      return '<defs><clipPath id="gzc'+id+'"><rect class="clip" x="120" y="0" width="0" height="96"/></clipPath></defs>'+
        '<path class="gz-base" d="M8 82 H232"/><path class="gz-now" d="M120 14 V84"/>'+tx(120,10,"עכשיו","gz-t sm")+
        '<path class="gz-past" d="'+past+'"/><g clip-path="url(#gzc'+id+')"><polygon class="gz-band" points="'+up.concat(lo).join(" ")+'"/><path class="gz-fut" d="'+fut+'"/></g>'+
        '<circle class="gz-head" r="4" cx="120" cy="'+fc(120)+'"/>'+gi("sun",50,6,16,GC.src)+gi("question",190,6,16,GC.acc);
    },
    run:function(svg){
      var clip = svg.querySelector(".clip"), head = svg.querySelector(".gz-head");
      return function(t){ var r = BV.reduce ? 1 : ease(cyc(t,5)/0.7), x = 120 + r*110;
        clip.setAttribute("width", (r*112).toFixed(1)); head.setAttribute("cx", x.toFixed(1)); head.setAttribute("cy", fc(x).toFixed(1)); };
    }};

  var PLAN = [.1,.1,.05,.05,0,0,0,.1,.3,.6,.9,1,1,.95,.85,.6,.3,.1,0,0,0,0,.05,.1];
  GZ.plan = {stat:'תוכנית גרסה <b class="gz-n" dir="ltr">12</b> · נבנית מחדש כל 5 דקות',
    draw:function(){
      var s = '<path class="gz-sun" d="M66 80 C 90 80, 100 20, 129 20 C 158 20, 168 80, 192 80 Z"/>'+gi("sun",121,0,16,GC.src);
      PLAN.forEach(function(v,h){ s += '<rect class="gz-slot" x="'+(12+h*9)+'" y="24" width="7" height="56" rx="1.5"/><rect class="gz-fill" data-v="'+v+'" x="'+(12+h*9)+'" y="80" width="7" height="0" rx="1.5"/>'; });
      return s + '<path class="gz-base" d="M8 82 H232"/><path class="gz-sweep" d="M12 22 V82"/>'+tx(15,93,"00:00","gz-t sm mono")+tx(120,93,"12:00","gz-t sm mono")+tx(225,93,"24:00","gz-t sm mono");
    },
    run:function(svg, host){
      var fs = [].slice.call(svg.querySelectorAll(".gz-fill")), sw = svg.querySelector(".gz-sweep"), n = host.querySelector(".gz-n");
      return function(t){ var u = BV.reduce ? 1 : cyc(t,5);
        fs.forEach(function(f,k){ var a = clamp((u*1.5 - k/24)*6), h = (+f.dataset.v)*56*a; f.setAttribute("height",h.toFixed(1)); f.setAttribute("y",(80-h).toFixed(1)); });
        var sx = 12 + clamp(u*1.5)*216; sw.setAttribute("transform","translate("+(sx-12).toFixed(1)+" 0)"); sw.style.opacity = u<0.67 ? 1 : 0;
        n.textContent = 12 + Math.floor(t/5);
      };
    }};

  var READY = [1,0,4];
  GZ.find = {stat:'מומלצת: <b>4 סוללות</b> יהיו מוכנות כשתגיעו',
    draw:function(){
      var s = '<path class="gz-road" d="M6 62 H234"/><path class="gz-lane" d="M6 62 H234"/>';
      [70,140,210].forEach(function(x,k){ s += (k===2?'<circle class="gz-ring" cx="'+x+'" cy="32" r="19"/>':'')+gi("station",x-12,20,24,GC.edge)+
        '<text class="gz-cnt c'+Math.min(READY[k],3)+'" data-k="'+k+'" x="'+x+'" y="88" text-anchor="middle">'+READY[k]+'</text>'+gi("battery",x+8,78,12,GC.mut,"gz-mini"); });
      return s + '<g class="trk" transform="translate(18 62)">'+gi("truck",-13,-24,26,GC.cli)+'</g>';
    },
    run:function(svg){
      var trk = svg.querySelector(".trk"), ring = svg.querySelector(".gz-ring"), cs = [].slice.call(svg.querySelectorAll(".gz-cnt"));
      return function(t){ var u = BV.reduce ? 1 : cyc(t,6);
        cs.forEach(function(c,k){ c.style.opacity = clamp((u - k*0.07)/0.08); });
        ring.style.opacity = u>0.25 ? (0.45+0.55*Math.abs(Math.sin(t*3))).toFixed(2) : 0;
        trk.setAttribute("transform","translate("+(18+192*ease((u-0.3)/0.5)).toFixed(1)+" 62)");
      };
    }};

  GZ.reserve = {stat:'מצב הסוללה: <b class="gz-n">פנויה</b>',
    draw:function(){
      return '<g class="bat" style="color:'+GC.mut+'">'+BV.iconSvg("battery",92,8,52)+'</g><rect class="gz-lvl" x="100" y="27" width="0" height="14" rx="2"/>'+
        gi("lock",146,4,22,GC.acc,"g-lock")+gi("check",146,4,22,GC.good,"g-ok")+
        tx(190,86,"פנויה","gz-st")+tx(155,86,"←","gz-t")+tx(120,86,"שמורה","gz-st")+tx(85,86,"←","gz-t")+tx(50,86,"הוחלפה","gz-st");
    },
    run:function(svg, host){
      var bat = svg.querySelector(".bat"), lk = svg.querySelector(".g-lock"), ok = svg.querySelector(".g-ok"), lvl = svg.querySelector(".gz-lvl"),
          st = [].slice.call(svg.querySelectorAll(".gz-st")), n = host.querySelector(".gz-n"), NM = ["פנויה","שמורה לנהג","הוחלפה"], COL = [GC.mut, GC.acc, GC.good];
      return function(t){ var s = BV.reduce ? 1 : Math.floor(cyc(t,4.5)*3);
        bat.style.color = COL[s]; lk.style.opacity = s===1?1:0; ok.style.opacity = s===2?1:0;
        lvl.setAttribute("width", s===2 ? 4 : 27); lvl.style.fill = s===2 ? GC.bad : GC.good;
        st.forEach(function(e,k){ e.classList.toggle("on", k===s); }); n.textContent = NM[s];
      };
    }};

  GZ.measure = {stat:'שלושה מונים, תמיד ביחד',
    draw:function(){
      return [["bolt",GC.src,18],["leaf",GC.good,48],["clock",GC.cli,78]].map(function(r,k){
        return '<rect class="gz-slot" x="86" y="'+(r[2]-7)+'" width="120" height="14" rx="7"/><rect class="gz-bar b'+k+'" x="206" y="'+(r[2]-7)+'" width="0" height="14" rx="7" style="fill:'+r[1]+'"/>'+
          gi(r[0],212,r[2]-10,20,r[1])+'<text class="gz-t mono v'+k+'" x="82" y="'+(r[2]+4)+'" text-anchor="end">0</text>'; }).join("");
    },
    run:function(svg){
      var b = [0,1,2].map(function(k){ return svg.querySelector(".b"+k); }), v = [0,1,2].map(function(k){ return svg.querySelector(".v"+k); });
      return function(t){ var u = BV.reduce ? 1 : ease(cyc(t,6)/0.8);
        var W = [u*120, u*96, (14-10*u)/14*120];
        b.forEach(function(r,k){ r.setAttribute("width",W[k].toFixed(1)); r.setAttribute("x",(206-W[k]).toFixed(1)); });
        v[0].textContent = Math.round(u*48)+" GWh"; v[1].textContent = Math.round(u*31)+"kt CO₂"; v[2].textContent = "wait "+(14-10*u).toFixed(0)+" min";
      };
    }};

  GZ.nodouble = {stat:'הראשונה נועלת. השנייה: <b dir="ltr">409</b> ← סוללה אחרת',
    draw:function(){
      return '<path class="gz-base" d="M8 74 H232"/><g class="bat" style="color:'+GC.good+'">'+BV.iconSvg("battery",100,30,40)+'</g>'+gi("lock",109,2,22,GC.acc,"g-lock")+
        '<g class="ta" transform="translate(20 60)">'+gi("truck",-14,-14,28,GC.cli)+'</g>'+
        '<g class="tb" transform="translate(220 60)"><g transform="scale(-1 1)">'+gi("truck",-14,-14,28,GC.cli)+'</g></g>'+
        '<text class="gz-409" x="196" y="22" text-anchor="middle">409</text>';
    },
    run:function(svg){
      var a = svg.querySelector(".ta"), b = svg.querySelector(".tb"), lk = svg.querySelector(".g-lock"), bat = svg.querySelector(".bat"), e = svg.querySelector(".gz-409");
      return function(t){ var u = BV.reduce ? 0.6 : cyc(t,4.5);
        var ax = 20 + 58*ease(u/0.35), bx = u<0.5 ? 220 - 58*ease(u/0.4) : 162 + 58*ease((u-0.5)/0.25);
        a.setAttribute("transform","translate("+ax.toFixed(1)+" 60)"); b.setAttribute("transform","translate("+bx.toFixed(1)+" 60)");
        var locked = u>0.35; lk.style.opacity = locked?1:0; bat.style.color = locked ? GC.acc : GC.good; e.style.opacity = (u>0.42 && u<0.9) ? 1 : 0;
      };
    }};

  GZ.offline = {stat:'מצב: <b class="gz-n">מחובר</b> · החלפות בלי ענן: <b class="gz-m" dir="ltr">0</b>',
    draw:function(){
      return gi("server",8,30,32,GC.acc)+'<path class="gz-link" d="M48 46 H188"/>'+gi("x",108,36,20,GC.bad,"g-cut")+'<g class="dots"></g>'+
        gi("station",192,26,36,GC.edge)+'<g class="pops"></g>';
    },
    run:function(svg, host){
      var link = svg.querySelector(".gz-link"), cut = svg.querySelector(".g-cut"), g = svg.querySelector(".dots"), pops = svg.querySelector(".pops"),
          n = host.querySelector(".gz-n"), m = host.querySelector(".gz-m"), ds = [];
      for(var k=0;k<5;k++){ var c = document.createElementNS(NS,"circle"); c.setAttribute("r","3"); c.setAttribute("cy","46"); g.appendChild(c); ds.push(c); }
      pops.innerHTML = [0,1,2].map(function(k){ return '<g class="pp" style="opacity:0">'+gi("battery",196,64,16,GC.good)+'</g>'; }).join("");
      var pp = [].slice.call(pops.querySelectorAll(".pp"));
      return function(t){ var u = BV.reduce ? 0.5 : cyc(t,7), off = u>=0.25 && u<0.75, back = u>=0.75;
        link.classList.toggle("off", off); cut.style.opacity = off?1:0;
        ds.forEach(function(c,k){ var v = ((t*0.6)+k/5)%1; c.setAttribute("cx", (back ? 188-v*140 : 48+v*140).toFixed(1)); c.style.fill = back ? GC.src : GC.acc; c.style.opacity = off ? 0 : 1; });
        var swaps = off ? Math.floor((u-0.25)/0.5*7) : back ? 7 : 0;
        pp.forEach(function(p,k){ var w = off ? (((u-0.25)/0.5*7) - k*0.33) % 1 : 0; p.style.opacity = off ? (1-w).toFixed(2) : 0;
          p.setAttribute("transform","translate("+(w*20).toFixed(1)+" "+(w*8).toFixed(1)+")"); });
        n.textContent = off ? "בלי ענן" : back ? "שולחת יומן" : "מחובר"; m.textContent = swaps;
      };
    }};

  GZ.uptime = {stat:'יום <b class="gz-n" dir="ltr">1</b> מתוך 365',
    draw:function(id, r){
      var down = ((100-(r.value||99.95))/100*8760).toFixed(1), s = '<rect class="gz-yr" x="10" y="38" width="220" height="20" rx="10"/>';
      for(var k=1;k<12;k++) s += '<path class="gz-tick" d="M'+(10+k*220/12).toFixed(1)+' 60 V65"/>';
      return s + '<rect class="gz-down" x="160" y="38" width="3" height="20"/><path class="gz-call" d="M161.5 36 V22"/>'+
        '<text class="gz-big" x="161" y="16" text-anchor="middle">'+down+'h</text>'+tx(120,82,"שנה = 8,760 שעות","gz-t")+'<path class="gz-cursor" d="M10 32 V64"/>';
    },
    run:function(svg, host){
      var cur = svg.querySelector(".gz-cursor"), dn = svg.querySelector(".gz-down"), n = host.querySelector(".gz-n");
      return function(t){ var u = BV.reduce ? 0.7 : cyc(t,8), x = 10 + u*220;
        cur.setAttribute("transform","translate("+(x-10).toFixed(1)+" 0)"); dn.classList.toggle("hit", Math.abs(x-161)<5); n.textContent = Math.min(365, Math.floor(u*365)+1); };
    }};

  var P99 = (function(){ var s = 7, out = [], bins = {};
    function rnd(){ s = (s*16807) % 2147483647; return s/2147483647; }
    for(var k=0;k<99;k++){ var v = 60 + (rnd()+rnd()+rnd())/3*190 + (rnd()<0.15?rnd()*40:0); out.push(Math.min(285,v)); }
    out.push(345);
    return out.map(function(ms){ var b = Math.floor(ms/20); bins[b] = (bins[b]||0)+1; return {ms:ms, x:10+b*11+5.5, y:80-(bins[b]-1)*5.4-3}; });
  })();
  GZ.p99 = {stat:'חיפושים: <b class="gz-n" dir="ltr">0</b>/100 · מעבר לקו: <b class="gz-m" dir="ltr">0</b>',
    draw:function(id, r){
      var thr = 10 + (r.ms||300)/20*11;
      return '<path class="gz-base" d="M8 82 H232"/>'+P99.map(function(p,k){ return '<circle class="gz-req'+(p.ms>(r.ms||300)?' slow':'')+'" cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="2.5"/>'; }).join("")+
        '<path class="gz-thr" d="M'+thr+' 6 V84"/><text class="gz-t mono" x="'+(thr-4)+'" y="12" text-anchor="end">'+(r.ms||300)+'ms</text>'+tx(10,93,"0","gz-t sm mono","start")+tx(230,93,"400ms","gz-t sm mono","end");
    },
    run:function(svg, host, r){
      var cs = [].slice.call(svg.querySelectorAll(".gz-req")), n = host.querySelector(".gz-n"), m = host.querySelector(".gz-m");
      return function(t){ var u = BV.reduce ? 1 : cyc(t,6), shown = Math.min(100, Math.floor(u/0.75*100)), slow = 0;
        cs.forEach(function(c,k){ c.style.opacity = k<shown ? 1 : 0; if(k<shown && P99[k].ms>(r.ms||300)) slow++; });
        n.textContent = shown; m.textContent = slow;
      };
    }};

  GZ.noloss = {stat:'בחוצץ: <b class="gz-n" dir="ltr">0%</b> · אבדו: <b dir="ltr">0</b>',
    draw:function(){
      return gi("sensor",4,34,24,GC.src)+'<path class="gz-track" d="M32 46 H92 M150 46 H200"/><g class="din"></g><g class="dout"></g>'+
        '<rect class="gz-q" x="94" y="22" width="54" height="48" rx="6"/><rect class="gz-ql" x="97" y="67" width="48" height="0" rx="3"/>'+tx(121,86,"חוצץ","gz-t sm")+
        gi("tape",204,32,30,GC.store);
    },
    run:function(svg, host){
      var gi_ = svg.querySelector(".din"), go = svg.querySelector(".dout"), ql = svg.querySelector(".gz-ql"), n = host.querySelector(".gz-n"), ins = [], outs = [], lvl = 0.1;
      function mk(g, c, k){ for(var i=0;i<k;i++){ var e = document.createElementNS(NS,"circle"); e.setAttribute("r","2.8"); e.setAttribute("cy", (40+Math.random()*12).toFixed(1)); e.style.fill = c; g.appendChild(e); (g===gi_?ins:outs).push(e); } }
      mk(gi_, GC.src, 14); mk(go, GC.store, 5);
      return function(t, dt){
        var burst = Math.pow(Math.max(0, Math.sin(t*0.9)), 2), rate = 0.35 + burst;
        if(BV.reduce) lvl = 0.45; else lvl = clamp(lvl + (burst - 0.3)*(dt||0)*0.55);
        ins.forEach(function(e,k){ var u = ((t*(0.5+burst*0.7))+k/ins.length)%1; e.setAttribute("cx",(32+u*60).toFixed(1)); e.style.opacity = k/ins.length < rate ? 1 : 0; });
        outs.forEach(function(e,k){ var u = ((t*0.45)+k/outs.length)%1; e.setAttribute("cx",(150+u*50).toFixed(1)); });
        var h = lvl*44; ql.setAttribute("height",h.toFixed(1)); ql.setAttribute("y",(67-h).toFixed(1)); ql.style.fill = lvl>0.8 ? GC.warn : GC.ing;
        n.textContent = Math.round(lvl*100)+"%";
      };
    }};

  GZ.ontime = {stat:'מוכנה אחרי <b class="gz-n" dir="ltr">—</b> מתוך <b dir="ltr">5:00</b>',
    draw:function(){
      var s = '<circle class="gz-ringbg" cx="50" cy="48" r="32"/><circle class="gz-arc" cx="50" cy="48" r="32" pathLength="100" transform="rotate(-90 50 48)"/>'+
        '<text class="gz-clock mono" x="50" y="53" text-anchor="middle">0:00</text>';
      for(var k=0;k<6;k++) s += '<rect class="gz-slot" x="104" y="'+(10+k*12)+'" width="96" height="8" rx="4"/><rect class="gz-reg" x="104" y="'+(10+k*12)+'" width="0" height="8" rx="4"/>';
      return s + gi("check",206,60,24,GC.good,"g-ok");
    },
    run:function(svg, host){
      var arc = svg.querySelector(".gz-arc"), clk = svg.querySelector(".gz-clock"), regs = [].slice.call(svg.querySelectorAll(".gz-reg")), ok = svg.querySelector(".g-ok"), n = host.querySelector(".gz-n");
      function mmss(s){ s = Math.floor(s); return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2); }
      return function(t){ var u = BV.reduce ? 1 : cyc(t,6), READYAT = 0.74, w = Math.min(u, READYAT), done = u>=READYAT;
        arc.style.strokeDashoffset = (100 - w*100).toFixed(1); arc.classList.toggle("done", done);
        clk.textContent = mmss(w*300);
        regs.forEach(function(r,k){ r.setAttribute("width", (96*clamp((w/READYAT)*6 - k)).toFixed(1)); });
        ok.style.opacity = done?1:0; n.textContent = done ? mmss(READYAT*300) : "…";
      };
    }};

  BV.gauge = {};
  Object.keys(GZ).forEach(function(type){
    BV.gauge[type] = function(req){
      var id = ++gzSeq;
      return '<div class="gz gz-'+type+'" data-gz="'+type+'" data-gid="'+id+'" data-req="'+esc(req.id||"")+'"><svg viewBox="0 0 240 96" direction="ltr" style="direction:ltr" aria-hidden="true">'+GZ[type].draw(id, req)+'</svg>'+
        (GZ[type].stat?'<div class="gz-stat">'+GZ[type].stat+'</div>':'')+(req.cap?'<small>'+esc(req.cap)+'</small>':'')+'</div>';
    };
  });
  BV.mountGauges = function(root, reqs){
    var byId = {}; (reqs||[]).forEach(function(r){ byId[r.id] = r; });
    D.$$(".gz[data-gz]", root).forEach(function(host){
      if(host._gz) return; host._gz = 1;
      var type = host.dataset.gz, svg = host.querySelector("svg"), req = byId[host.dataset.req] || {};
      var fn = GZ[type].run(svg, host, req); if(fn) BV.loop(host, fn);
    });
  };

  /* ---------------- particle stream (estimates): rate → density, log scale ---------------- */
  BV.stream = function(el){
    el.innerHTML = '<svg viewBox="0 0 300 46" preserveAspectRatio="none" direction="ltr" style="direction:ltr" aria-hidden="true"><rect class="pipe" x="0" y="10" width="300" height="26" rx="13"/><g class="ps"></g></svg>';
    var g = el.querySelector(".ps"), dots = [];
    for(var i=0;i<60;i++){ var c = document.createElementNS(NS,"circle"); c.setAttribute("r","2.4"); g.appendChild(c); dots.push({c:c, o:Math.random(), y:14+Math.random()*18}); }
    el._rate = 1;
    BV.loop(el, function(t){
      var n = Math.max(2, Math.min(60, Math.round(Math.log10(Math.max(1,el._rate))*10))), sp = 0.08 + Math.log10(Math.max(1,el._rate))*0.05;
      dots.forEach(function(d,i){
        if(i>=n){ d.c.style.opacity = 0; return; }
        var u = (t*sp + d.o) % 1; d.c.setAttribute("cx", (300 - u*300).toFixed(1)); d.c.setAttribute("cy", d.y.toFixed(1)); d.c.style.opacity = 0.9;
      });
    });
  };

  /* ---------------- quiz ---------------- */
  BV.quiz = function(items){
    return '<div class="quiz">'+items.map(function(q,i){
      return '<div class="qz" data-a="'+q.a+'"><p class="qq"><b dir="ltr">'+(i+1)+'.</b> '+esc(q.q)+'</p><div class="qo">'+q.o.map(function(o,k){
        return '<button type="button" class="qbtn" data-k="'+k+'">'+esc(o)+'</button>'; }).join("")+'</div><p class="qwhy" hidden>'+esc(q.why)+'</p></div>';
    }).join("")+'</div>';
  };
  BV.mountQuiz = function(root){
    D.$$(".qz", root).forEach(function(q){
      q.addEventListener("click", function(e){
        var b = e.target.closest(".qbtn"); if(!b) return;
        var ok = +b.dataset.k === +q.dataset.a;
        D.$$(".qbtn",q).forEach(function(x){ x.classList.remove("right","wrong"); if(+x.dataset.k === +q.dataset.a && ok) x.classList.add("right"); });
        b.classList.add(ok ? "right" : "wrong");
        var w = q.querySelector(".qwhy"); w.hidden = false; w.textContent = (ok ? "נכון. " : "לא בדיוק. ") + w.textContent.replace(/^(נכון\. |לא בדיוק\. )/,"");
      });
    });
  };
})();
