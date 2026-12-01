/* Blueprint item page v2. Visual-first, beginner-first. Reads window.DESK_ITEM (items/<ID>/data.js).
   Stations: hero, story, 01 prompt, 02 requirements, 03 numbers, 04 API, 05 data, 06 architecture,
   07 deep dives, 08 ×10, 09 trade-offs, 10 stress scenarios, 11 rebuild, takeaways, docs. */
(function(){
  "use strict";
  var D = window.Desk, BV = window.BV, $ = D.$, $$ = D.$$, esc = D.esc, I = BV.icon;
  var IT, R;
  D.goat("blueprint");

  var STATIONS = [["story","הסיפור","eye"],["prompt","השאלה","chat"],["reqs","דרישות","check"],["calc","מספרים","calc"],["api","API","swap"],["data","נתונים","db"],
    ["arch","שרטוט","map"],["dives","צלילה","lock"],["x10","פי 10","gauge"],["trades","פשרות","scale"],["qa","תרחישים","bolt"],["rebuild","לשחזר","compass"]];

  function head(id, num, title, sub){
    return '<header class="st-head rv"><span class="st-num" dir="ltr">'+num+'</span><div><h2 id="'+id+'-h">'+esc(title)+'</h2>'+(sub?'<p class="st-sub">'+R(sub)+'</p>':'')+'</div></header>';
  }
  function teach(key){
    var t = IT.teach && IT.teach[key]; if(!t) return "";
    return '<aside class="teach rv" aria-label="מדריך לשלב">'+
      '<div class="tc"><span class="tl">'+I("compass")+'מה עושים כאן</span><p>'+R(t.what)+'</p></div>'+
      '<div class="tc"><span class="tl">'+I("question")+'למה עכשיו</span><p>'+R(t.why)+'</p></div>'+
      '<div class="tc how"><span class="tl">'+I("user")+'איך עושים לבד</span><p>'+R(t.how)+'</p></div></aside>';
  }
  function section(id, inner){ return '<section class="st" id="'+id+'" aria-labelledby="'+id+'-h">'+inner+'</section>'; }

  /* ---------------- roadmap (sticky progress) ---------------- */
  function roadmap(){
    return '<nav class="roadmap" aria-label="מסלול ה-System Design"><div class="rm-bar"><i id="rm-fill"></i></div><ol class="rm-list">'+
      STATIONS.map(function(s,i){ return '<li><a href="#'+s[0]+'" data-st="'+s[0]+'">'+I(s[2])+'<span>'+s[1]+'</span></a></li>'; }).join("")+'</ol></nav>';
  }
  function bindRoadmap(){
    var links = $$(".rm-list a"), list = $(".rm-list");
    function upd(){
      var y = window.innerHeight*0.35, cur = 0;
      STATIONS.forEach(function(s,i){ var el = document.getElementById(s[0]); if(el && el.getBoundingClientRect().top < y) cur = i; });
      links.forEach(function(a,i){ a.classList.toggle("on", i===cur); a.classList.toggle("done", i<cur); });
      var doc = document.documentElement, p = window.scrollY/(doc.scrollHeight - window.innerHeight);
      $("#rm-fill").style.width = Math.max(0,Math.min(100,p*100))+"%";
      var a = links[cur]; if(a && list.scrollWidth > list.clientWidth){
        var want = a.offsetLeft - list.clientWidth/2 + a.offsetWidth/2;
        if(Math.abs(list.scrollLeft - want) > 40) list.scrollTo({left:want, behavior:BV.reduce?"auto":"smooth"});
      }
    }
    window.addEventListener("scroll", upd, {passive:true}); upd();
  }

  /* ---------------- hero ---------------- */
  function hero(){
    var h = IT.hero, s = IT.source;
    return '<header class="hero2"><div class="h-text"><div class="h-meta"><span class="chip">'+I("compass")+'System Design</span><span class="chip" dir="ltr">'+esc(IT.sheet)+'</span><span class="chip">The Economist · '+esc(s.dateLabel)+'</span></div>'+
      '<h1>'+esc(IT.title)+'</h1><div class="h-lines">'+h.lines.map(function(l,i){ return '<p style="--i:'+i+'">'+R(l)+'</p>'; }).join("")+'</div>'+
      '<p class="h-q" style="--i:'+h.lines.length+'">'+R(h.question)+'</p>'+
      '<a class="btn h-go" href="#story" style="--i:'+(h.lines.length+1)+'">יוצאים לדרך '+I("play")+'</a></div>'+
      '<div class="h-art">'+BV.scene(BV.sceneSpec(h.scene,"hero"),"hero-scene")+'</div></header>';
  }

  /* ---------------- story ---------------- */
  function story(){
    var m = IT.minute;
    var scenes = m.scenes.map(function(sc,i){
      var v = sc.viz, viz = BV.minute[v.type] ? BV.minute[v.type](v, "ms"+i) : "";
      return '<article class="scene-row rv'+(i%2?' flip':'')+'"><div class="sr-text"><span class="sr-n" dir="ltr">'+String(i+1).padStart(2,"0")+'</span><h3>'+esc(sc.title)+'</h3><p>'+R(sc.text)+'</p></div><div class="sr-viz">'+viz+'</div></article>';
    }).join("");
    return section("story", head("story","00","הסיפור בשש סצנות", m.intro)+'<div class="scenes">'+scenes+'</div>'+
      '<figure class="bigquote rv"><blockquote lang="en" dir="ltr">“'+esc(m.quote.text)+'”</blockquote><figcaption><b>'+esc(m.quote.he)+'</b> '+R(m.quote.cite)+'</figcaption></figure>'+
      '<div class="pivot rv">'+I("bolt")+'<p>'+R(m.pivot)+'</p></div>');
  }

  /* ---------------- 01 prompt ---------------- */
  function prompt(){
    var p = IT.prompt;
    return section("prompt", head("prompt","01","השאלה")+teach("prompt")+
      '<div class="interview rv"><div class="who">'+I("user")+'<span>המראיין</span></div><p class="bubble">'+R(p.text)+'</p></div>'+
      '<div class="prompt-scene rv">'+BV.scene(BV.sceneSpec(p.scene,"prompt"))+'</div>'+
      '<div class="goals rv">'+p.goals.map(function(g){ return '<div class="goal">'+I(g.icon)+'<b>'+esc(g.t)+'</b><span>'+R(g.d)+'</span></div>'; }).join('<span class="vs">מול</span>')+'</div>'+
      '<p class="tension rv">'+I("warn")+'<span>'+R(p.tension)+'</span></p>'+
      '<h3 class="sub-h rv">הנחות עבודה, ולמה הנחנו אותן</h3><div class="assume">'+p.assumptions.map(function(a){
        return '<details class="acard rv"><summary>'+I(a.icon)+'<span><b>'+esc(a.t)+'</b><small>'+R(a.d)+'</small></span><em>למה?</em></summary><p>'+R(a.why)+'</p></details>';
      }).join("")+'</div>');
  }

  /* ---------------- 02 requirements ---------------- */
  var MTONE = {source:"var(--c-source)", ingest:"var(--c-ingest)", store:"var(--c-store)", accent:"var(--accent)", edge:"var(--c-edge)", client:"var(--c-client)"};
  function allReqs(){ return IT.reqs.functional.concat(IT.reqs.nonfunctional); }
  function reqs(){
    var r = IT.reqs;
    function cards(list, kind){
      return list.map(function(x,i){
        var g = x.viz && BV.gauge[x.viz] ? BV.gauge[x.viz](x) : "";
        return '<div class="rq rq-'+kind+' rv" style="--d:'+(i*0.06)+'s"><div class="rq-top">'+I(x.icon)+(x.id?'<span class="rq-id" dir="ltr">'+esc(x.id)+'</span>':'')+'</div><b>'+R(x.t)+'</b><p>'+R(x.d)+'</p>'+g+'</div>';
      }).join("");
    }
    return section("reqs", head("reqs","02","הבהרת דרישות")+teach("reqs")+
      '<div class="analogy rv">'+r.analogy.map(function(a){ return '<div class="an">'+I(a.icon)+'<b>'+esc(a.t)+'</b><span>'+esc(a.s)+'</span><small>'+esc(a.ex)+'</small></div>'; }).join("")+'</div>'+
      '<h3 class="lane-h rv">'+I("chat")+'מה המערכת עושה <small>פונקציונלי · FR</small></h3><div class="rq-grid">'+cards(r.functional,"f")+'</div>'+
      '<h3 class="lane-h rv">'+I("gauge")+'כמה טוב היא עושה את זה <small>לא־פונקציונלי · NFR · תמיד עם מספר</small></h3><div class="rq-grid nf">'+cards(r.nonfunctional,"nf")+'</div>'+
      '<h3 class="lane-h rv">'+I("x")+'מה בכוונה לא בונים</h3><div class="outs rv">'+r.out.map(function(o){ return '<span class="out">'+I(o.icon)+'<b>'+esc(o.t)+'</b><small>'+esc(o.d)+'</small></span>'; }).join("")+'</div>'+
      (r.map ? '<h3 class="lane-h rv">'+I("map")+'מפת הדרישות <small>כל ה-FR וה-NFR בתמונה אחת</small></h3>'+(r.mapIntro?'<p class="rqm-intro rv">'+R(r.mapIntro)+'</p>':'')+
        '<div class="rmap rv" id="rmap"><div class="rqm-stage" id="rqm-stage"></div>'+
        '<div class="rqm-pan" id="rqm-pan" aria-live="polite"></div>'+
        '<div class="rqm-list">'+[["f","מה עושים",r.functional],["nf","כמה טוב",r.nonfunctional]].map(function(col){
          return '<div class="rqm-col rm-'+col[0]+'"><b>'+col[1]+'</b>'+col[2].map(function(x){ return '<button type="button" class="rqm-b" data-r="'+x.id+'"><span dir="ltr">'+x.id+'</span>'+esc(x.s||x.t)+'</button>'; }).join("")+'</div>'; }).join("")+'</div></div>' : ''));
  }
  function mapSvg(layout){
    var M = IT.reqs.map, Lc = M[layout], pos = Lc.pos, by = {}, node = {};
    M.nodes.forEach(function(n){ node[n.id] = n; });
    allReqs().forEach(function(x){ (by[x.at] = by[x.at] || []).push(x); });
    var s = '<svg class="rmap-svg '+layout+'" viewBox="0 0 '+Lc.w+' '+Lc.h+'" direction="ltr" style="direction:ltr" role="img" aria-label="מפת הדרישות: כל דרישה מחוברת לרכיב שאחראי עליה">';
    M.links.forEach(function(l,i){
      var pts = [pos[l[0]]].concat((Lc.via||{})[l[0]+">"+l[1]]||[]).concat([pos[l[1]]]);
      s += '<path class="rqm-link" id="rml-'+i+'" data-a="'+l[0]+'" data-b="'+l[1]+'" d="M'+pts.map(function(p){ return p[0]+" "+p[1]; }).join(" L")+'"/><g class="rqm-parts" data-l="'+i+'"></g>';
    });
    M.nodes.forEach(function(n){
      var p = pos[n.id], list = by[n.id]||[], guard = list.some(function(x){ return /^NFR/.test(x.id); });
      s += '<g class="rn" data-n="'+n.id+'" transform="translate('+p[0]+' '+p[1]+')" style="color:'+(MTONE[n.tone]||MTONE.accent)+'">'+
        (guard?'<circle class="rn-guard" r="37"/>':'')+'<circle class="rn-disc" r="28"/>'+BV.iconSvg(n.icon,-15,-15,30)+
        '<text class="rn-l" data-n="'+n.id+'" y="50" text-anchor="middle" direction="rtl">'+esc(n.label)+'</text></g>';
    });
    M.nodes.forEach(function(n){
      var p = pos[n.id], list = by[n.id]||[], side = layout==="mobile" ? "left" : ((Lc.side||{})[n.id] || "above");
      list.forEach(function(x,k){
        var cy = side==="above" ? p[1]-52-k*28 : p[1]+(k-(list.length-1)/2)*28;
        s += '<g class="tag '+(/^NFR/.test(x.id)?'t-nf':'t-f')+'" data-r="'+x.id+'" data-side="'+side+'" data-x="'+p[0]+'" data-y="'+cy+'" data-k="'+k+'" tabindex="0" role="button" aria-label="'+esc(x.id+": "+x.t)+'">'+
          (side==="above"&&k===0?'<path class="tg-lead" d="M'+p[0]+' '+(p[1]-30)+' V'+(cy+12)+'"/>':'')+(side!=="above"?'<path class="tg-lead" d=""/>':'')+
          '<rect height="24" rx="12" y="'+(cy-12)+'"/><text class="tg-id" y="'+(cy+4)+'">'+x.id+'</text><text class="tg-s" data-r="'+x.id+'" y="'+(cy+4.5)+'">'+esc(x.s||x.t)+'</text></g>';
      });
    });
    return s + '</svg>';
  }
  function bindReqs(){
    BV.mountGauges($("#reqs"), allReqs());
    var host = $("#rmap"); if(!host) return;
    var stage = $("#rqm-stage"), pan = $("#rqm-pan"), all = allReqs(), node = {}, cur = -1, picked = false, layout = null;
    IT.reqs.map.nodes.forEach(function(n){ node[n.id] = n; });
    var mq = window.matchMedia("(max-width: 700px)");
    function draw(){
      var want = mq.matches ? "mobile" : "desktop"; if(want===layout) return; layout = want;
      stage.innerHTML = mapSvg(layout);
      var svg = stage.querySelector("svg");
      // size every tag to its text, then anchor it to its side of the component
      $$(".tag", svg).forEach(function(g){
        var a = g.querySelector(".tg-id"), b = g.querySelector(".tg-s"), wa = a.getComputedTextLength(), wb = b.getComputedTextLength(), w = wa + wb + 26;
        var x = +g.dataset.x, side = g.dataset.side, x0 = side==="above" ? x - w/2 : side==="right" ? x + 44 : x - 44 - w;
        g.querySelector("rect").setAttribute("x", x0); g.querySelector("rect").setAttribute("width", w);
        a.setAttribute("x", x0+10); b.setAttribute("x", x0+w-10); b.setAttribute("text-anchor","end");
        if(side!=="above"){
          var y = +g.dataset.y, at = all[indexOf(g.dataset.r)].at, p = IT.reqs.map[layout].pos[at];
          g.querySelector(".tg-lead").setAttribute("d","M"+(side==="right" ? x+30 : x-30)+" "+p[1]+" L"+(side==="right" ? x0 : x0+w)+" "+y);
        }
      });
      // particles along every link
      var links = $$(".rqm-link", svg).map(function(p,i){
        var g = svg.querySelector('.rqm-parts[data-l="'+i+'"]'), len = p.getTotalLength(), ds = [];
        for(var k=0;k<3;k++){ var c = document.createElementNS("http://www.w3.org/2000/svg","circle"); c.setAttribute("r","3.2"); c.setAttribute("class","rqm-dot"); g.appendChild(c); ds.push(c); }
        return {p:p, len:len, ds:ds};
      });
      BV.loop(svg, function(t){
        links.forEach(function(L){ L.ds.forEach(function(c,k){ var u = ((t*0.22)+k/3)%1, q = L.p.getPointAtLength(u*L.len); c.setAttribute("cx",q.x); c.setAttribute("cy",q.y); c.style.opacity = (u<0.1?u*10:u>0.9?(1-u)*10:1).toFixed(2); }); });
        if(!picked && !BV.reduce && !host.dataset.freeze){ var i = Math.floor(t/5) % all.length; if(i!==cur) pick(i, false); }
      });
      $$(".tag", svg).forEach(function(g){
        function go(){ picked = true; pick(indexOf(g.dataset.r), true); }
        g.addEventListener("click", go); g.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } });
      });
      if(cur>=0){ var c = cur; cur = -1; pick(c, false); } else pick(0, false);
    }
    function indexOf(id){ for(var i=0;i<all.length;i++) if(all[i].id===id) return i; return 0; }
    function pick(i, user){
      if(i===cur) return; cur = i;
      var x = all[i], n = node[x.at], svg = stage.querySelector("svg");
      host.classList.add("sel");
      $$(".tag", svg).forEach(function(g){ g.classList.toggle("on", g.dataset.r===x.id); });
      $$(".rn", svg).forEach(function(g){ g.classList.toggle("on", g.dataset.n===x.at); });
      $$(".rqm-b", host).forEach(function(b){ b.classList.toggle("on", b.dataset.r===x.id); b.setAttribute("aria-pressed", b.dataset.r===x.id ? "true" : "false"); });
      pan.innerHTML = '<div class="rp-h '+(/^NFR/.test(x.id)?'nf':'f')+'"><span class="rq-id" dir="ltr">'+x.id+'</span><b>'+R(x.t)+'</b><span class="rp-at">'+I(n.icon)+'<span>אחראי: '+esc(n.label)+'</span></span></div>'+
        '<p>'+R(x.d)+'</p>'+(BV.gauge[x.viz] ? BV.gauge[x.viz](x) : "");
      BV.mountGauges(pan, all);
    }
    $$(".rqm-b", host).forEach(function(b){ b.addEventListener("click", function(){ picked = true; pick(indexOf(b.dataset.r), true); }); });
    draw();
    if(mq.addEventListener) mq.addEventListener("change", draw);
  }

  /* ---------------- 03 numbers ---------------- */
  var CV = {}, CIN = {}, COUT = {};
  function sliderPos(inp, v){ return inp.scale==="log" ? Math.round(1000*Math.log(v/inp.min)/Math.log(inp.max/inp.min)) : v; }
  function sliderVal(inp, pos){
    if(inp.scale!=="log") return +pos;
    var v = inp.min*Math.pow(inp.max/inp.min, pos/1000), mag = Math.pow(10, Math.floor(Math.log10(v))-1);
    return Math.round(v/mag)*mag;
  }
  function fmtOut(v, f){
    if(f==="bytes") return D.bytes(v);
    if(f==="bps"){ var u=["bps","Kbps","Mbps","Gbps","Tbps"],i=0; while(v>=1000&&i<u.length-1){v/=1000;i++;} return D.fmt(v, v>=100?0:1)+" "+u[i]; }
    if(f==="compact") return D.compact(v);
    return D.fmt(v);
  }
  var BADGE = {report:"מהדיווח", assume:"הנחה שלנו", calc:"חישוב"};
  function badge(k){ return '<span class="badge '+k+'">'+BADGE[k]+'</span>'; }
  function slider(inp){
    var isLog = inp.scale==="log";
    return '<div class="slider2"><div class="row"><label for="in-'+inp.id+'">'+R(inp.label)+'</label><output id="out-'+inp.id+'" dir="ltr"></output></div>'+
      '<input type="range" id="in-'+inp.id+'" data-id="'+inp.id+'" min="'+(isLog?0:inp.min)+'" max="'+(isLog?1000:inp.max)+'" step="'+(isLog?1:inp.step)+'" value="'+sliderPos(inp,inp.value)+'">'+
      '<div class="src">'+badge(inp.src.kind)+R(inp.src.text)+'</div></div>';
  }
  function outCard(o){
    return '<div class="oc2" id="oc-'+o.id+'"><span class="l">'+R(o.label)+'</span><b class="v" id="ov-'+o.id+'" dir="ltr"></b><span class="how">'+R(o.how)+'</span></div>';
  }
  function calc(){
    var c = IT.calc; c.inputs.forEach(function(x){ CIN[x.id]=x; CV[x.id]=x.value; }); c.outputs.forEach(function(x){ COUT[x.id]=x; });
    var used = {}; c.questions.forEach(function(q){ q.inputs.forEach(function(i){ used[i]=1; }); });
    var qs = c.questions.map(function(q,i){
      var vis = q.stream ? '<div class="stream" data-out="'+q.stream+'"></div><div class="stream-l"><span>'+I(q.icon)+'</span><span><b id="sv-'+q.id+'" dir="ltr"></b> <small>בשנייה</small></span></div>'
        : '<div class="ecomp" id="ecomp"></div>';
      return '<article class="qcard rv"><div class="qn" dir="ltr">'+(i+1)+'</div><div class="qbody"><h3>'+I(q.icon)+esc(q.title)+'</h3><p class="lead">'+R(q.lead)+'</p>'+
        '<div class="qgrid"><div class="qin">'+q.inputs.map(function(id){ return slider(CIN[id]); }).join("")+'</div><div class="qvis">'+vis+'</div></div>'+
        '<div class="qouts">'+q.outputs.map(function(id){ return outCard(COUT[id]); }).join("")+'</div>'+
        '<p class="verdict">'+I("sparkle")+'<span>'+R(q.verdict)+'</span></p></div></article>';
    }).join("");
    var adv = c.inputs.filter(function(x){ return !used[x.id]; });
    return section("calc", head("calc","03","מספרים: חישוב גס")+teach("calc")+
      '<div class="legend2 rv"><b>כל מספר מסומן במקור שלו:</b>'+c.legend.map(function(l){ return '<span>'+badge(l.kind)+esc(l.d)+'</span>'; }).join("")+'</div>'+
      '<div class="qcards">'+qs+'</div>'+
      '<details class="advanced rv"><summary>'+I("calc")+'כל שאר ההנחות ('+adv.length+') <small>אפשר לשחק, אבל לא חובה</small></summary><div class="adv-grid">'+adv.map(slider).join("")+'</div></details>'+
      '<div class="aha rv"><h3>'+I("sparkle")+'ההפתעה של החישוב</h3><div class="aha-row"><span>'+esc(c.aha.la)+'</span><div class="aha-bar a"><i id="aha-a"></i></div><b id="aha-va" dir="ltr"></b></div>'+
      '<div class="aha-row"><span>'+esc(c.aha.lb)+'</span><div class="aha-bar b"><i id="aha-b"></i></div><b id="aha-vb" dir="ltr"></b></div>'+
      '<p class="aha-x">פי <b id="aha-x" dir="ltr"></b>. '+R(c.aha.text)+'</p></div>'+
      '<button class="btn ghost" type="button" id="calc-reset">חזרה לברירת המחדל</button>');
  }
  function evalOut(expr){ var k = Object.keys(CV); return Function.apply(null, k.concat(["return ("+expr+");"])).apply(null, k.map(function(x){return CV[x];})); }
  function updCalc(){
    Object.keys(CIN).forEach(function(id){ var o = $("#out-"+id); if(o) o.textContent = (CIN[id].fmt==="compact"?D.compact(CV[id]):D.fmt(CV[id]))+(CIN[id].unit?" "+CIN[id].unit:""); });
    var vals = {};
    Object.keys(COUT).forEach(function(id){ var o = COUT[id], v = evalOut(o.expr); vals[id]=v; var el = $("#ov-"+id); if(el) el.textContent = fmtOut(v,o.fmt)+(o.unit?" "+o.unit:""); });
    IT.calc.questions.forEach(function(q){ if(q.stream){ var s = $('.stream[data-out="'+q.stream+'"]'); if(s) s._rate = vals[q.stream]; var l = $("#sv-"+q.id); if(l) l.textContent = fmtOut(vals[q.stream],COUT[q.stream].fmt); } });
    var ec = $("#ecomp"); if(ec){
      var sun = 1000, mx = Math.max(sun, vals.energy, vals.pool);
      ec.innerHTML = [["fleet","הצי ביום",vals.energy,"good"],["pool","המלאי בתחנות",vals.pool,"accent"],["sun","שעה אחת של שמש מלאה",sun,"sun"]].map(function(r){
        return '<div class="er er-'+r[3]+'"><span>'+r[1]+'</span><div class="t"><i style="width:'+Math.max(0.6,100*r[2]/mx).toFixed(2)+'%"></i></div><b dir="ltr">'+D.fmt(r[2])+' GWh</b></div>'; }).join("");
    }
    var a = vals[IT.calc.aha.a], b = vals[IT.calc.aha.b], mxl = Math.log10(Math.max(a,b,10));
    $("#aha-a").style.width = (100*Math.log10(Math.max(1,a))/mxl).toFixed(1)+"%"; $("#aha-b").style.width = (100*Math.log10(Math.max(1,b))/mxl).toFixed(1)+"%";
    $("#aha-va").textContent = D.compact(a)+"/s"; $("#aha-vb").textContent = D.compact(b)+"/s"; $("#aha-x").textContent = D.compact(Math.round(b/Math.max(a,0.001)));
  }
  function bindCalc(){
    $$(".stream").forEach(function(el){ BV.stream(el); });
    $$("#calc input[type=range]").forEach(function(el){
      el.addEventListener("input", function(){ var inp = CIN[el.dataset.id]; CV[inp.id] = sliderVal(inp, el.value); updCalc(); });
    });
    $("#calc-reset").addEventListener("click", function(){ Object.keys(CIN).forEach(function(id){ CV[id]=CIN[id].value; $("#in-"+id).value = sliderPos(CIN[id],CIN[id].value); }); updCalc(); });
    updCalc();
  }

  /* ---------------- 04 API ---------------- */
  function api(){
    var a = IT.api;
    var verbs = a.verbs.map(function(v){ return '<div class="verb m-'+v.m+'-b"><span class="m m-'+v.m+'" dir="ltr">'+v.m+'</span>'+I(v.icon)+'<b>'+esc(v.v)+'</b><small>"'+esc(v.ex)+'"</small></div>'; }).join("");
    var jsteps = a.journey.map(function(j,i){ return '<button type="button" class="chip jbtn" data-i="'+i+'" aria-pressed="'+(i===0)+'"><b dir="ltr">'+(i+1)+'</b> '+(i===0?"חיפוש":i===1?"הזמנה":"החלפה")+'</button>'; }).join("");
    var internal = a.internal.map(function(e){ return '<div class="ep2"><span class="m m-'+e.m+'" dir="ltr">'+e.m+'</span><code dir="ltr">'+esc(e.p)+'</code><p>'+R(e.d)+'</p></div>'; }).join("");
    return section("api", head("api","04","API: איך החלקים מדברים")+teach("api")+
      '<p class="lead2 rv">'+R(a.primer)+'</p><div class="verbs rv">'+verbs+'</div>'+
      '<div class="codes rv">'+a.codes.map(function(c){ return '<span><b dir="ltr">'+c.c+'</b>'+esc(c.t)+'</span>'; }).join("")+'</div>'+
      '<h3 class="sub-h rv">'+I("route")+'המסע של נהג אחד, בשלוש בקשות</h3>'+
      '<div class="journey rv"><div class="jctl" role="group" aria-label="שלבי המסע">'+jsteps+'<button type="button" class="chip" id="j-play">'+I("play")+'הפעלה</button></div>'+
      '<div class="jstage"><div class="phone"><div class="ph-top"></div><div class="ph-screen"><span class="ph-app">'+I("truck")+'SwapGo</span><p id="ph-msg"></p><div class="ph-card" id="ph-res"></div></div></div>'+
      '<div class="wire"><span class="pkt" id="pkt"></span><span class="pkt back" id="pkt2"></span></div>'+
      '<div class="srv">'+I("server")+'<span>השרת</span></div></div>'+
      '<div class="devtools" dir="ltr"><div class="dt-h">Network</div><div class="dt-row"><span class="m" id="dt-m"></span><code id="dt-p"></code><span class="dt-c" id="dt-c"></span></div></div>'+
      '<p class="jnote" id="j-note"></p></div>'+
      '<div class="retry rv"><h3>'+I("warn")+esc(a.retry.title)+'</h3><p>'+R(a.retry.lead)+'</p>'+
      '<div class="rt-ctl" role="group"><button type="button" class="chip" data-k="0" aria-pressed="true">בלי מפתח</button><button type="button" class="chip" data-k="1" aria-pressed="false">עם Idempotency-Key</button><button type="button" class="btn" id="rt-go">'+I("phone")+'שלח פעמיים</button></div>'+
      '<div class="rt-stage"><div class="rt-phone">'+I("phone")+'</div><div class="rt-wire"><i></i><i></i></div><div class="rt-srv">'+I("server")+'</div><div class="rt-out" id="rt-out"></div></div>'+
      '<p class="rt-txt" id="rt-txt"></p></div>'+
      '<details class="internal rv"><summary>'+I("server")+'ה-API הפנימי: איך הרכיבים מדברים זה עם זה ('+a.internal.length+')</summary><div class="eps">'+internal+'</div></details>');
  }
  function bindApi(){
    var a = IT.api, cur = 0, timer = null;
    function show(i){
      cur = i; var j = a.journey[i];
      $$(".jbtn").forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.i===i ? "true" : "false"); });
      $("#ph-msg").textContent = j.screen; $("#ph-res").textContent = ""; $("#ph-res").classList.remove("show");
      $("#dt-m").className = "m m-"+j.m; $("#dt-m").textContent = j.m; $("#dt-p").textContent = j.p; $("#dt-c").textContent = "…"; $("#dt-c").className = "dt-c";
      $("#j-note").innerHTML = R(j.note);
      var p1 = $("#pkt"), p2 = $("#pkt2"); [p1,p2].forEach(function(p){ p.classList.remove("go"); void p.offsetWidth; });
      p1.className = "pkt m-"+j.m+"-bg"; p1.textContent = j.m; p1.classList.add("go");
      setTimeout(function(){ p2.classList.add("go"); }, BV.reduce?0:900);
      setTimeout(function(){ $("#ph-res").textContent = j.res; $("#ph-res").classList.add("show"); $("#dt-c").textContent = j.code; $("#dt-c").classList.add(j.code==="201"?"c201":"c200"); }, BV.reduce?0:1700);
    }
    $$(".jbtn").forEach(function(b){ b.addEventListener("click", function(){ clearInterval(timer); show(+b.dataset.i); }); });
    $("#j-play").addEventListener("click", function(){ clearInterval(timer); var i = 0; show(0); timer = setInterval(function(){ i++; if(i>=a.journey.length){ clearInterval(timer); return; } show(i); }, 3200); });
    show(0);
    var key = 0, out = $("#rt-out");
    $$(".rt-ctl .chip").forEach(function(b){ b.addEventListener("click", function(){ key = +b.dataset.k; $$(".rt-ctl .chip").forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); }); out.innerHTML=""; $("#rt-txt").innerHTML=""; }); });
    $("#rt-go").addEventListener("click", function(){
      var st = $(".rt-stage"); st.classList.remove("go"); void st.offsetWidth; st.classList.add("go"); out.innerHTML = "";
      var made = key ? ["rv_5521","rv_5521"] : ["rv_5521","rv_5522"];
      made.forEach(function(r,i){ setTimeout(function(){
        if(key && i===1){ out.insertAdjacentHTML("beforeend",'<span class="rres same">'+I("check")+'אותה הזמנה <b dir="ltr">'+r+'</b></span>'); }
        else out.insertAdjacentHTML("beforeend",'<span class="rres'+(key?'':' bad')+'">'+I("lock")+'הזמנה <b dir="ltr">'+r+'</b> · סוללה <b dir="ltr">bt_0'+(7+i)+'</b></span>');
        if(i===1) $("#rt-txt").innerHTML = R(key ? a.retry["with"] : a.retry.without);
      }, BV.reduce?0:(700+i*700)); });
    });
  }

  /* ---------------- 05 data ---------------- */
  function data(){
    var d = IT.data;
    var stores = d.stores.map(function(s){
      var viz = s.viz==="locks"
        ? '<div class="sv-locks"><span class="hand a">'+I("truck")+'</span><span class="drawer">'+I("lock")+'<b dir="ltr">bt_07</b></span><span class="hand b">'+I("truck")+'</span><small>A נועלת. B ממתינה או מדלגת.</small></div>'
        : '<div class="sv-tape"><div class="belt">'+Array(14).join('<i></i>')+'</div><div class="press">'+I("funnel")+'</div><small>מדידות נכנסות בסוף, נדחסות, ונשמרות לפי זמן.</small></div>';
      return '<article class="store rv store-'+s.id+'"><header>'+I(s.icon)+'<div><h3 dir="ltr">'+esc(s.name)+'</h3><span>'+esc(s.kind)+' · '+esc(s.metaphor)+'</span></div></header>'+viz+
        '<ul class="pros">'+s.good.map(function(g){ return '<li>'+I("check")+'<span>'+R(g)+'</span></li>'; }).join("")+s.bad.map(function(g){ return '<li class="con">'+I("x")+'<span>'+R(g)+'</span></li>'; }).join("")+'</ul>'+
        '<p class="use"><b>מה נשמר כאן:</b> '+R(s.use)+'</p></article>';
    }).join("");
    var tables = d.tables.map(function(t){
      var cols = t.fields.length;
      return '<article class="drawer2 rv dr-'+t.store+'" data-t="'+t.name+'"><header>'+I(t.icon)+'<code dir="ltr">'+esc(t.name)+'</code><span class="sb">'+(t.store==="pg"?"Postgres":"TSDB")+'</span></header><p class="say">'+esc(t.say)+'</p>'+
        '<ul class="fields">'+t.fields.map(function(f){ return '<li'+(f[2]?' class="pk"':'')+'><code dir="ltr">'+esc(f[0])+'</code><span>'+R(f[1])+'</span>'+(f[2]?'<em>מפתח</em>':'')+'</li>'; }).join("")+'</ul>'+
        '<div class="rows" dir="ltr">'+t.rows.map(function(r,i){ return '<div class="rrow" style="--d:'+(0.3+i*0.35)+'s">'+r.map(function(v){ return '<span>'+esc(v)+'</span>'; }).join("")+'</div>'; }).join("")+'</div></article>';
    }).join("");
    return section("data", head("data","05","נתונים: איפה כל דבר נשמר")+teach("data")+
      '<div class="stores">'+stores+'</div><h3 class="sub-h rv">'+I("db")+'הטבלאות: מגירה לכל סוג מידע</h3><div class="drawers">'+tables+'</div>'+
      '<div class="links2 rv">'+d.links.map(function(l){ return '<span><code dir="ltr">'+l[0]+'</code>'+I("swap")+'<code dir="ltr">'+l[1]+'</code><small>'+esc(l[2])+'</small></span>'; }).join("")+'</div>');
  }
  function bindData(){
    var row = $('.drawer2[data-t="batteries"] .rrow'), states = ["ready","held","in_truck","charging"], k = 0;
    if(row && !BV.reduce) setInterval(function(){ if(!document.body.contains(row)) return; k = (k+1)%states.length; var s = row.children[2]; s.textContent = states[k]; s.className = "st-"+states[k]; row.classList.remove("blink"); void row.offsetWidth; row.classList.add("blink"); }, 2200);
    var tape = $(".sv-tape .belt"); if(tape) BV.loop(tape, function(t){ tape.style.setProperty("--x", ((t*30)%28).toFixed(1)+"px"); });
  }

  /* ---------------- 06 architecture ---------------- */
  var A = {step:-1, vb:null, anim:null, mobile:false, all:false, fail:null};
  var KIND_LABEL = {source:"מקור",edge:"קצה",ingest:"קליטה",store:"אחסון",compute:"עיבוד",client:"לקוח"};
  function svgArch(){
    var a = IT.arch, vb = a.viewBox;
    var s = '<svg class="arch-svg" viewBox="0 0 '+vb[0]+' '+vb[1]+'" role="img" aria-labelledby="arch-title" direction="rtl">'+
      '<title id="arch-title">'+esc(a.title)+'</title><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/></marker>'+
      '<marker id="arr-hl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" style="fill:var(--accent)"/></marker></defs>';
    a.edges.forEach(function(e,i){
      var d = e.pts.map(function(p,k){return (k?"L":"M")+p[0]+" "+p[1];}).join(" ");
      s += '<g class="edge off'+(e.dash?' dash':'')+'" data-step="'+e.step+'" data-i="'+i+'"><path d="'+d+'" marker-end="url(#arr)"/>'+(e.label?'<text x="'+e.lp[0]+'" y="'+e.lp[1]+'" text-anchor="middle">'+esc(e.label)+'</text>':'')+'<g class="ed"></g></g>';
    });
    a.nodes.forEach(function(n){
      var w = n.w||150, h = n.h||56, cx = n.x+w/2, ICO = {farms:"sun",grid:"grid",gw:"gate",log:"log",stream:"bolt",tsdb:"tape",forecast:"chart",signals:"sensor",stations:"station",invdb:"db",reserve:"lock",apigw:"gate",app:"phone",optimizer:"cpu",lake:"leaf"};
      s += '<g class="node off" data-step="'+n.step+'" data-id="'+n.id+'" style="color:var(--c-'+n.kind+')"><rect x="'+n.x+'" y="'+n.y+'" width="'+w+'" height="'+h+'" rx="10" style="stroke:var(--c-'+n.kind+')"/>'+
        BV.iconSvg(ICO[n.id]||"sparkle", n.x+w-30, n.y+h/2-11, 22)+
        '<text x="'+(cx-10)+'" y="'+(n.y+h/2-2)+'" text-anchor="middle">'+esc(n.label)+'</text><text class="s" x="'+(cx-10)+'" y="'+(n.y+h/2+16)+'" text-anchor="middle">'+esc(n.sub||"")+'</text>'+
        '<g class="fx"><circle cx="'+cx+'" cy="'+(n.y+h/2)+'" r="40"/></g></g>';
    });
    return s+'</svg>';
  }
  function arch(){
    var a = IT.arch, kinds = [];
    a.nodes.forEach(function(n){ if(kinds.indexOf(n.kind)<0) kinds.push(n.kind); });
    var steps = a.steps.map(function(st,i){
      return '<div class="arch-step" data-i="'+i+'"><span class="n" dir="ltr">STEP '+String(i+1).padStart(2,"0")+'</span><h3>'+R(st.title)+'</h3><p>'+R(st.text)+'</p>'+
        '<p class="why"><b>למה כאן: </b>'+R(st.why)+'</p>'+
        '<button type="button" class="chip failbtn" data-i="'+i+'" aria-pressed="false">'+I("warn")+'מה נשבר בלי זה?</button><p class="without" hidden>'+R(st.without)+'</p>'+
        '<p class="say">'+I("chat")+'<span><b>במשפט אחד בראיון: </b>'+R(st.say)+'</span></p></div>';
    }).join("");
    var g = a.game;
    var chips = g.order.slice().sort(function(x,y){ return (x.charCodeAt(1)*7%13)-(y.charCodeAt(1)*7%13) || (x<y?-1:1); }).map(function(id){
      var n = a.nodes.filter(function(x){return x.id===id;})[0]; return '<button type="button" class="gchip" data-id="'+id+'" style="--c:var(--c-'+n.kind+')">'+esc(n.label)+'</button>'; }).join("");
    return section("arch", head("arch","06","שרטוט, רכיב אחרי רכיב")+teach("arch")+
      '<p class="lead2 rv">'+R(a.intro)+'</p><div class="arch"><div class="arch-steps">'+steps+'</div>'+
      '<div class="arch-stage"><div class="arch-svg-wrap">'+svgArch()+'<div class="fail-banner" id="fail-banner" hidden></div></div>'+
      '<div class="arch-ctrl"><span class="lbl" id="arch-lbl" aria-live="polite"></span><button class="chip" type="button" id="arch-prev">→ קודם</button><button class="chip" type="button" id="arch-next">הבא ←</button><button class="chip" type="button" id="arch-all">הכול</button></div>'+
      '<div class="legend">'+kinds.map(function(k){return '<span><i style="border-color:var(--c-'+k+')"></i>'+KIND_LABEL[k]+'</span>';}).join("")+'</div></div></div>'+
      '<div class="game rv"><h3>'+I("play")+esc(g.title)+'</h3><p>'+R(g.lead)+'</p><div class="gpool">'+chips+'</div><ol class="gline" id="gline"></ol><p class="gmsg" id="gmsg" aria-live="polite"></p><button type="button" class="chip" id="g-reset">מההתחלה</button></div>');
  }
  function stepNodes(i){
    var a = IT.arch, ids = (a.steps[i].nodes||[]).slice();
    a.edges.forEach(function(e){ if(e.step===i){ if(ids.indexOf(e.from)<0) ids.push(e.from); if(ids.indexOf(e.to)<0) ids.push(e.to); } });
    return ids;
  }
  function targetVB(i, all){
    var a = IT.arch, full = [0,0,a.viewBox[0],a.viewBox[1]];
    if(all || !A.mobile) return full;
    var ids = stepNodes(i), x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    a.nodes.forEach(function(n){ if(ids.indexOf(n.id)>=0){ x0=Math.min(x0,n.x); y0=Math.min(y0,n.y); x1=Math.max(x1,n.x+(n.w||150)); y1=Math.max(y1,n.y+(n.h||56)); } });
    var pad=22; x0-=pad; y0-=pad; x1+=pad; y1+=pad;
    var ratio=a.viewBox[0]/a.viewBox[1], w=x1-x0, h=y1-y0;
    if(w<380){ x0-=(380-w)/2; w=380; }
    if(w/h>ratio){ var nh=w/ratio; y0-=(nh-h)/2; h=nh; } else { var nw=h*ratio; x0-=(nw-w)/2; w=nw; }
    if(w>a.viewBox[0]) return full;
    x0=Math.max(0,Math.min(x0,a.viewBox[0]-w)); y0=Math.max(0,Math.min(y0,a.viewBox[1]-h));
    return [x0,y0,w,h];
  }
  function animVB(to){
    var svg = $(".arch-svg"), from = A.vb || to.slice(); A.vb = from;
    if(A.anim) cancelAnimationFrame(A.anim);
    var t0 = performance.now(), dur = BV.reduce?0:450;
    (function tick(t){ var k = dur?Math.min(1,(t-t0)/dur):1, e = k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
      var cur = from.map(function(v,j){ return v+(to[j]-v)*e; }); svg.setAttribute("viewBox", cur.join(" ")); A.vb = cur;
      if(k<1) A.anim = requestAnimationFrame(tick); })(t0);
  }
  function setFail(i){
    A.fail = i; var svg = $(".arch-svg"), ban = $("#fail-banner");
    svg.classList.remove("f-blind","f-flood","f-drop","f-stale","f-double");
    $$(".arch-svg .node").forEach(function(g){ g.classList.remove("broken"); });
    $$(".failbtn").forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.i===i ? "true":"false"); var w = b.nextElementSibling; w.hidden = +b.dataset.i!==i; });
    if(i==null){ ban.hidden = true; return; }
    var st = IT.arch.steps[i]; svg.classList.add("f-"+st.fail);
    (st.nodes||[]).forEach(function(id){ var g = $('.arch-svg .node[data-id="'+id+'"]'); if(g) g.classList.add("broken"); });
    ban.hidden = false; ban.innerHTML = I("warn")+'<span>'+R(st.without)+'</span>';
  }
  function setStep(i, all){
    var a = IT.arch, n = a.steps.length; i = Math.max(0, Math.min(n-1, i));
    if(A.step !== i && A.fail != null) setFail(null);
    A.step = i; A.all = !!all;
    var shown = all ? n-1 : i, cur = stepNodes(i);
    $$(".arch-svg .node").forEach(function(g){ var s=+g.dataset.step; g.classList.toggle("off", s>shown);
      g.classList.toggle("hl", !all && (a.steps[i].nodes||[]).indexOf(g.dataset.id)>=0);
      g.classList.toggle("dim", !all && !A.mobile && s<=shown && cur.indexOf(g.dataset.id)<0 && i<n-1); });
    $$(".arch-svg .edge").forEach(function(g){ var s=+g.dataset.step, hl = !all && s===i; g.classList.toggle("off", s>shown); g.classList.toggle("hl", hl);
      g.querySelector("path").setAttribute("marker-end", hl?"url(#arr-hl)":"url(#arr)"); });
    $$(".arch-step").forEach(function(el){ el.classList.toggle("on", +el.dataset.i===i); });
    $("#arch-lbl").textContent = all ? "כל המערכת" : "שלב "+(i+1)+" מתוך "+n;
    $("#arch-all").setAttribute("aria-pressed", all?"true":"false");
    animVB(targetVB(i, all || i===n-1));
  }
  function bindArch(){
    var mq = window.matchMedia("(max-width: 900px)"); A.mobile = mq.matches;
    var onMQ = function(){ A.mobile = mq.matches; if(A.step>=0) setStep(A.step, A.all); };
    if(mq.addEventListener) mq.addEventListener("change", onMQ); else mq.addListener(onMQ);
    if("IntersectionObserver" in window){
      var io = new IntersectionObserver(function(es){ es.forEach(function(e){ var i = +e.target.dataset.i; if(e.isIntersecting && !(A.fail!=null && Math.abs(i-A.fail)<=1)) setStep(i,false); }); }, {rootMargin: A.mobile?"-55% 0px -35% 0px":"-45% 0px -45% 0px"});
      $$(".arch-step").forEach(function(s){ io.observe(s); });
    }
    $("#arch-prev").addEventListener("click", function(){ setStep((A.all?IT.arch.steps.length-1:A.step)-1,false); });
    $("#arch-next").addEventListener("click", function(){ setStep(A.step+1,false); });
    $("#arch-all").addEventListener("click", function(){ setStep(A.all?A.step:IT.arch.steps.length-1, !A.all); });
    $$(".failbtn").forEach(function(b){ b.addEventListener("click", function(){ var i = +b.dataset.i, on = b.getAttribute("aria-pressed")!=="true"; if(A.step!==i) setStep(i,false); setFail(on?i:null); }); });
    // data particles along visible edges
    var svg = $(".arch-svg"), edges = $$(".arch-svg .edge").map(function(g){
      var p = g.querySelector("path"), len = p.getTotalLength(), dots = [];
      for(var k=0;k<3;k++){ var c = document.createElementNS("http://www.w3.org/2000/svg","circle"); c.setAttribute("r","3.2"); g.querySelector(".ed").appendChild(c); dots.push(c); }
      return {g:g, p:p, len:len, dots:dots};
    });
    BV.loop(svg, function(t){
      edges.forEach(function(E){
        var off = E.g.classList.contains("off"), hl = E.g.classList.contains("hl"), drop = svg.classList.contains("f-drop") || svg.classList.contains("f-flood");
        E.dots.forEach(function(c,k){
          if(off){ c.style.opacity = 0; return; }
          var sp = hl ? 0.55 : 0.22, u = (t*sp*(160/Math.max(60,E.len))*2 + k/3) % 1, pt = E.p.getPointAtLength(u*E.len);
          c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y + (drop && hl ? u*u*30 : 0));
          c.style.opacity = hl ? (drop ? (1-u).toFixed(2) : 1) : 0.35;
        });
      });
    });
    setStep(0,false);
    // build game
    var order = IT.arch.game.order, pos = 0, line = $("#gline"), msg = $("#gmsg");
    $$(".gchip").forEach(function(b){ b.addEventListener("click", function(){
      if(b.disabled) return;
      if(b.dataset.id === order[pos]){ b.disabled = true; b.classList.add("ok"); line.insertAdjacentHTML("beforeend",'<li style="--c:'+b.style.getPropertyValue("--c")+'">'+esc(b.textContent)+'</li>'); pos++;
        msg.textContent = pos===order.length ? "מושלם. זה כל המסלול של הנתונים, מהשמש ועד הנהג." : "נכון! מה בא אחרי "+b.textContent+"?";
        if(pos===order.length) $(".game").classList.add("won");
      } else { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); msg.textContent = "עוד לא. חשבו: לאן הנתונים זורמים מהרכיב האחרון שבחרתם?"; }
    }); });
    $("#g-reset").addEventListener("click", function(){ pos = 0; line.innerHTML = ""; msg.textContent = ""; $(".game").classList.remove("won"); $$(".gchip").forEach(function(b){ b.disabled=false; b.classList.remove("ok"); }); });
  }

  /* ---------------- 07 deep dives ---------------- */
  function codeBlock(c, id){
    return '<div class="codewalk" id="'+id+'"><div class="cw-h">'+I("calc")+esc(c.title)+'<small>לחצו על שורה כדי לראות מה היא עושה</small></div><div class="cw"><ol class="cw-code" dir="ltr">'+
      c.lines.map(function(l,i){ return '<li data-i="'+i+'" tabindex="'+(l.c?0:-1)+'"'+(l.c?'':' class="blank"')+'><code>'+esc(l.c||" ")+'</code></li>'; }).join("")+'</ol><div class="cw-exp" aria-live="polite"><span class="cw-ln" dir="ltr"></span><p></p></div></div></div>';
  }
  function bindCode(id, c){
    var box = $("#"+id);
    function sel(i){ if(!c.lines[i] || !c.lines[i].c) return; $$("li",box).forEach(function(li){ li.classList.toggle("on", +li.dataset.i===i); });
      box.querySelector(".cw-ln").textContent = "line "+(i+1); box.querySelector(".cw-exp p").innerHTML = R(c.lines[i].e); }
    box.addEventListener("click", function(e){ var li = e.target.closest("li"); if(li) sel(+li.dataset.i); });
    box.addEventListener("keydown", function(e){ var li = e.target.closest("li"); if(li && (e.key==="Enter"||e.key===" ")){ e.preventDefault(); sel(+li.dataset.i); } });
    box._sel = sel; sel(0);
  }
  function diveA(d){
    var s = d.sim;
    return '<article class="dive2 rv" id="dive-'+d.id+'"><span class="tag" dir="ltr">'+esc(d.tag)+'</span><h3>'+R(d.title)+'</h3><p class="lead2">'+R(d.problem)+'</p>'+
      '<div class="sim"><div class="sim-ctl" role="group">'+s.modes.map(function(m,i){ return '<button type="button" class="chip sm" data-m="'+i+'" aria-pressed="'+(i===0)+'">'+esc(m.label)+'</button>'; }).join("")+
      '<span class="sp"></span><button type="button" class="chip" id="sim-reset">↺ מההתחלה</button><button type="button" class="btn" id="sim-next">צעד הבא '+I("play")+'</button></div>'+
      '<div class="sim-stage"><div class="lanes">'+s.lanes.map(function(l){ return '<div class="lane" data-l="'+l.id+'">'+I(l.icon)+'<b>'+esc(l.label)+'</b><div class="lane-line"></div></div>'; }).join("")+
      '<div class="msgs" id="sim-msgs"></div></div><div class="bats" id="sim-bats"></div></div>'+
      '<p class="sim-say" id="sim-say" aria-live="polite"></p></div>'+codeBlock(d.code,"cw-"+d.id)+
      '<div class="extras">'+d.extras.map(function(x){ return '<div class="ex rv">'+I(x.icon)+'<b>'+esc(x.t)+'</b><p>'+R(x.d)+'</p></div>'; }).join("")+'</div></article>';
  }
  function bindDiveA(d){
    var s = d.sim, mode = 0, k = 0, msgs = $("#sim-msgs"), lanes = s.lanes.map(function(l){ return l.id; });
    bindCode("cw-"+d.id, d.code);
    function bats(state){ $("#sim-bats").innerHTML = s.batteries.map(function(b){ var st = state[b.id]||b.state;
      return '<div class="sbat st-'+st+'">'+I("battery")+'<code dir="ltr">'+b.id+'</code><span>'+({ready:"מוכנה",charging:"בטעינה",held:"שמורה",double:"שמורה פעמיים!"}[st])+'</span><i style="--soc:'+b.soc+'%"></i></div>'; }).join(""); }
    var state = {};
    function reset(){ k = 0; state = {}; msgs.innerHTML = ""; bats(state); $("#sim-say").innerHTML = "לחצו \"צעד הבא\" כדי להתחיל."; $("#sim-say").className = "sim-say"; $("#sim-next").disabled = false; }
    function next(){
      var m = s.modes[mode], st = m.steps[k]; if(!st) return;
      var a = lanes.indexOf(st.from), b = lanes.indexOf(st.to), left = Math.min(a,b), w = Math.abs(a-b);
      msgs.insertAdjacentHTML("beforeend",'<div class="msg'+(a>b?' rev':'')+(st.lock?' lock':'')+'" style="--from:'+left+';--span:'+w+';--row:'+k+'"><span>'+esc(st.msg)+'</span></div>');
      if(st.bat) Object.keys(st.bat).forEach(function(x){ state[x] = st.bat[x]; }); bats(state);
      $("#sim-say").innerHTML = R(st.say);
      var cw = $("#cw-"+d.id); if(st.line!=null && mode===0 && cw._sel) cw._sel(st.line);
      k++;
      if(k>=m.steps.length){ $("#sim-next").disabled = true; $("#sim-say").innerHTML = '<b>'+(m.end==="good"?"✓ ":"✗ ")+'</b>'+R(m.endText); $("#sim-say").className = "sim-say end-"+m.end; }
    }
    $$(".sim .sm").forEach(function(b){ b.addEventListener("click", function(){ mode = +b.dataset.m; $$(".sim .sm").forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); }); reset(); }); });
    $("#sim-next").addEventListener("click", next); $("#sim-reset").addEventListener("click", reset);
    reset();
  }
  function diveB(d){
    var ds = IT.daystrip;
    return '<article class="dive2 rv" id="dive-'+d.id+'"><span class="tag" dir="ltr">'+esc(d.tag)+'</span><h3>'+R(d.title)+'</h3><p class="lead2">'+R(d.problem)+'</p>'+
      '<div class="daystrip2" id="daystrip"><div class="filters ds-modes" role="group" aria-label="אסטרטגיית טעינה">'+ds.modes.map(function(m,i){ return '<button class="chip" type="button" data-mode="'+i+'" aria-pressed="'+(i===0)+'">'+esc(m.label)+'</button>'; }).join("")+'</div>'+
      '<div class="legend ds-legend"><span><i style="border-color:var(--good);background:var(--good)"></i>'+esc(ds.lgAbsorbed)+'</span><span><i style="border-color:var(--bad);background:var(--bad);opacity:.4"></i>'+esc(ds.lgWasted)+'</span><span><i style="border-color:var(--warn);background:var(--warn)"></i>'+esc(ds.lgGrid)+'</span><span><i style="border-color:var(--c-source)"></i>'+esc(ds.solarLabel)+'</span></div>'+
      '<svg id="ds-svg" viewBox="0 0 720 230" direction="ltr" style="direction:ltr" role="img" aria-labelledby="ds-t ds-cap"><title id="ds-t">'+esc(ds.title)+'</title><g id="ds-g"></g><line id="ds-hour" class="ds-hour"/></svg>'+
      '<div class="scrub"><label for="ds-h">'+I("clock")+'שעה ביום</label><input type="range" id="ds-h" min="0" max="23" step="1" value="12"><output id="ds-hv" dir="ltr"></output></div>'+
      '<div class="inv"><span class="inv-l">'+esc(ds.readyLabel)+'</span><div class="inv-b" id="inv-b"></div></div>'+
      '<p class="cap" id="ds-cap" aria-live="polite"></p></div>'+
      '<ol class="flow4">'+d.steps.map(function(s,i){ return '<li class="rv" style="--d:'+(i*0.1)+'s">'+I(s.icon)+'<b>'+esc(s.t)+'</b><p>'+R(s.d)+'</p></li>'; }).join("")+'</ol>'+
      codeBlock(d.code,"cw-"+d.id)+'</article>';
  }
  var DS = {mode:0, hour:12};
  function drawDay(){
    var ds = IT.daystrip, m = ds.modes[DS.mode], svg = $("#ds-svg"); if(!svg) return;
    var W = Math.max(320, Math.round(svg.parentNode.clientWidth||720)), PW = W-60, H = W<560?250:230;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);
    var X = function(h){ return 40+h*(PW/24); }, B = H-40, Y = function(v){ return B - v*((B-16)/ds.maxGW); };
    var s = "", stepH = W<560?6:3;
    for(var h=0;h<=24;h+=stepH) s += '<line x1="'+X(h)+'" y1="'+B+'" x2="'+X(h)+'" y2="'+(B+4)+'" style="stroke:var(--muted)"/><text x="'+X(h)+'" y="'+(B+18)+'" text-anchor="middle" style="fill:var(--muted);font:11px var(--f-mono)">'+String(h).padStart(2,"0")+':00</text>';
    s += '<line x1="40" y1="'+B+'" x2="'+(W-20)+'" y2="'+B+'" style="stroke:var(--line)"/>';
    var solar = ds.solar, cap = ds.gridCap, load = m.load, line = "", absorbed = 0, wasted = 0;
    for(var i=0;i<24;i++) line += (i?"L":"M")+X(i+.5)+" "+Y(solar[i]);
    for(var j=0;j<24;j++){
      var sur = Math.max(0, solar[j]-cap), take = Math.min(sur, load[j]); absorbed += take; wasted += sur-take;
      var x0 = X(j), w = PW/24-2;
      if(sur>0){ s += '<rect class="dsr" x="'+(x0+1)+'" y="'+Y(cap+sur)+'" width="'+w+'" height="'+(Y(cap)-Y(cap+sur))+'" style="fill:var(--bad);opacity:.22"/>';
        if(take>0) s += '<rect class="dsr" x="'+(x0+1)+'" y="'+Y(cap+take)+'" width="'+w+'" height="'+(Y(cap)-Y(cap+take))+'" style="fill:var(--good);opacity:.8"/>'; }
      if(load[j]>0 && sur<load[j]){ var extra = load[j]-Math.min(sur,load[j]); s += '<rect class="dsr" x="'+(x0+1)+'" y="'+Y(extra)+'" width="'+w+'" height="'+(Y(0)-Y(extra))+'" style="fill:var(--warn);opacity:.75"/>'; }
    }
    s += '<path class="ds-line" d="'+line+'" style="fill:none;stroke:var(--c-source);stroke-width:2.4"/>';
    s += '<line x1="40" y1="'+Y(cap)+'" x2="'+(W-20)+'" y2="'+Y(cap)+'" style="stroke:var(--ink);stroke-dasharray:5 4;stroke-width:1.2"/><text x="44" y="'+(Y(cap)-6)+'" style="fill:var(--ink);font:500 12px var(--f-body)">'+esc(ds.capLabel)+'</text>';
    $("#ds-g").innerHTML = s;
    var hx = X(DS.hour+.5), hl = $("#ds-hour"); hl.setAttribute("x1",hx); hl.setAttribute("x2",hx); hl.setAttribute("y1",10); hl.setAttribute("y2",B);
    var total = absorbed+wasted, pct = total?Math.round(100*absorbed/total):0;
    $("#ds-cap").innerHTML = R(m.caption.replace("{pct}",pct).replace("{abs}",D.fmt(absorbed,1)).replace("{waste}",D.fmt(wasted,1)));
    var ready = (m.ready||[])[DS.hour]||0, capN = ds.stationCap||16, out = "";
    for(var b=0;b<capN;b++) out += '<i class="'+(b<ready?(ready<6?'low':'ok'):'')+'">'+I("battery")+'</i>';
    $("#inv-b").innerHTML = out;
    $("#ds-hv").textContent = String(DS.hour).padStart(2,"0")+":00 · "+ready+"/"+capN;
  }
  function bindDiveB(d){
    bindCode("cw-"+d.id, d.code);
    $$("#daystrip .ds-modes button").forEach(function(b){ b.addEventListener("click", function(){ DS.mode = +b.dataset.mode; $$("#daystrip .ds-modes button").forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); }); drawDay(); }); });
    $("#ds-h").addEventListener("input", function(e){ DS.hour = +e.target.value; drawDay(); });
    var lastW = window.innerWidth; window.addEventListener("resize", function(){ if(window.innerWidth!==lastW){ lastW = window.innerWidth; drawDay(); } });
    drawDay();
  }
  function dives(){ return section("dives", head("dives","07","צלילה לשני רכיבים קריטיים")+teach("dives")+'<div class="dives2">'+diveA(IT.dives[0])+diveB(IT.dives[1])+'</div>'); }

  /* ---------------- 08 ×10 ---------------- */
  function x10(){
    var x = IT.x10, c = x.concept;
    var tanks = x.components.map(function(k,i){
      return '<div class="tank" data-i="'+i+'"><div class="tk"><div class="liq" id="tl-'+i+'"></div><div class="spill"></div><span class="pct" id="tp-'+i+'" dir="ltr"></span></div>'+I(k.icon)+'<b>'+esc(k.short)+'</b><small id="ta-'+i+'"></small></div>';
    }).join("");
    return section("x10", head("x10","08","מה קורה בפי 10")+teach("x10")+
      '<p class="lead2 rv">'+R(x.intro)+'</p>'+
      '<div class="growth rv"><svg viewBox="0 0 320 170" direction="ltr" style="direction:ltr" aria-hidden="true"><path class="ax" d="M30 150H310M30 150V12"/><path class="g-lin" d="M30 150 L300 60"/><path class="g-sup" d="M30 150 Q200 150 270 14"/><line class="cap" x1="30" y1="40" x2="310" y2="40"/>'+
        '<text x="306" y="34" text-anchor="end" class="tcap">תקרה</text><text x="300" y="166" text-anchor="end">עומס →</text></svg>'+
        '<div class="g-legend"><p><i class="lin"></i><b>'+esc(c.lin)+'.</b> '+esc(c.lin_d)+'</p><p><i class="sup"></i><b>'+esc(c.sup)+'.</b> '+esc(c.sup_d)+'</p></div></div>'+
      '<div class="x10b rv"><div class="x10-top"><label for="x10-in">'+esc(x.label)+'</label><div class="big" id="x10-big" dir="ltr"></div><input type="range" id="x10-in" min="1" max="10" step="0.1" value="1"></div>'+
      '<div class="tanks">'+tanks+'</div><div class="x10-v" id="x10-v" aria-live="polite"></div></div><p class="note2">'+R(x.note)+'</p>');
  }
  function updX10(k){
    var x = IT.x10, first = null, fa = 1e9, near = null, na = 1e9;
    $("#x10-big").textContent = "×"+k.toFixed(1);
    x.components.forEach(function(c,i){
      var u = c.base*Math.pow(k,c.exp), at = Math.pow(100/c.base,1/c.exp), t = $('.tank[data-i="'+i+'"]');
      $("#tl-"+i).style.height = Math.min(100,u)+"%"; $("#tp-"+i).textContent = Math.round(u)+"%";
      t.classList.toggle("warn", u>=70&&u<100); t.classList.toggle("broken", u>=100);
      $("#ta-"+i).textContent = at<=10 ? "נשבר ב-×"+at.toFixed(1) : "מחזיק";
      if(u>=100 && at<fa){ first=i; fa=at; } if(u<100 && at<na){ near=i; na=at; }
    });
    $$(".tank").forEach(function(t){ t.classList.toggle("first", +t.dataset.i===first); });
    var v = $("#x10-v");
    if(first!==null){ var c = x.components[first];
      v.className = "x10-v bad"; v.innerHTML = '<div>'+I("warn")+'<b>נשבר ראשון: '+esc(c.short)+'</b></div><p><b>מה קרה: </b>'+R(c.breaks)+'</p><p class="fix"><b>'+I("shield")+'הפתרון: </b>'+R(c.fix)+'</p>';
    } else { v.className = "x10-v"; v.innerHTML = '<div>'+I("check")+'<b>הכול מחזיק</b></div><p>'+R(x.okText)+(near!==null?' הראשון שיישבר: <b>'+esc(x.components[near].short)+'</b>, בערך ב-<bdi>×'+na.toFixed(1)+'</bdi>. גררו את המחוון.':'')+'</p>'; }
  }
  function bindX10(){ var el = $("#x10-in"); el.addEventListener("input", function(){ updX10(+el.value); }); updX10(1); }

  /* ---------------- 09 trade-offs ---------------- */
  function scaleSvg(pos){
    var tilt = (pos-50)/50*22;
    return '<svg class="scl" viewBox="0 0 200 110" direction="ltr" style="direction:ltr" aria-hidden="true"><path class="post" d="M100 100V30M75 104h50"/><g class="beam" style="transform-origin:100px 30px;transform:rotate('+tilt.toFixed(1)+'deg)"><path d="M30 30H170"/><path class="pan" d="M30 30l-14 26h28zM170 30l-14 26h28z"/><circle cx="100" cy="30" r="4"/></g></svg>';
  }
  function trades(){
    return section("trades", head("trades","09","פשרות: מה ויתרנו ולמה")+teach("trades")+'<div class="trades2">'+IT.trades.map(function(t,i){
      return '<article class="tr rv" data-pos="'+t.pos+'"><div class="tr-vis"><span class="end r">'+esc(t.a)+'</span>'+scaleSvg(100-t.pos)+'<span class="end l">'+esc(t.b)+'</span></div>'+
        '<div class="tr-txt"><b class="choice">'+I("check")+'<span>'+R(t.choice)+'</span></b><p>'+R(t.why)+'</p><button type="button" class="chip flip" aria-pressed="false">'+I("swap")+'ואם היינו בוחרים הפוך?</button><p class="flipped" hidden>'+R(t.flip)+'</p></div></article>';
    }).join("")+'</div>');
  }
  function bindTrades(){
    $$(".tr").forEach(function(tr){
      var b = tr.querySelector(".flip"), beam = tr.querySelector(".beam"), pos = +tr.dataset.pos;
      b.addEventListener("click", function(){ var on = b.getAttribute("aria-pressed")!=="true"; b.setAttribute("aria-pressed", on?"true":"false");
        tr.querySelector(".flipped").hidden = !on; tr.classList.toggle("flipped-on", on); beam.style.transform = "rotate("+(((on?pos:100-pos)-50)/50*22).toFixed(1)+"deg)"; });
    });
  }

  /* ---------------- 10 the system under pressure (scenarios) ---------------- */
  function qa(){
    var nodes = (IT.reqs.map && IT.reqs.map.nodes) || [];
    return section("qa", head("qa","10","המערכת תחת לחץ","חמישה דברים שישתבשו ביום אמיתי. בכל אחד, צפו איזה רכיב מגיב ומה הוא עושה.")+teach("qa")+
      '<div class="stress rv"><div class="sx-tabs" role="tablist" aria-label="תרחישים">'+IT.qa.map(function(q,i){
        return '<button type="button" role="tab" class="sx-t" data-i="'+i+'" aria-selected="'+(i===0)+'">'+I(q.icon)+'<span>'+esc(q.title)+'</span></button>'; }).join("")+'</div>'+
      '<div class="sx-body"><div class="sx-trig" id="sx-trig"></div>'+
      '<div class="sx-strip" id="sx-strip" aria-hidden="true">'+nodes.map(function(n){ return '<span class="sx-c" data-n="'+n.id+'" style="color:'+(MTONE[n.tone]||MTONE.accent)+'">'+I(n.icon)+'<span>'+esc(n.label)+'</span></span>'; }).join("")+'</div>'+
      '<div class="sx-ctl"><button type="button" class="btn" id="sx-run">'+I("play")+'<span>נחשו מה יקרה, ואז הפעילו</span></button></div>'+
      '<ol class="sx-steps" id="sx-steps" aria-live="polite"></ol><div class="sx-pr" id="sx-pr" hidden></div></div></div>');
  }
  function bindQa(){
    var node = {}; ((IT.reqs.map && IT.reqs.map.nodes)||[]).forEach(function(n){ node[n.id] = n; });
    var trig = $("#sx-trig"), steps = $("#sx-steps"), pr = $("#sx-pr"), run = $("#sx-run"), chips = $$(".sx-c"), timers = [], cur = 0;
    function clear(){ timers.forEach(clearTimeout); timers = []; }
    function light(who){ chips.forEach(function(c){ if(c.classList.contains("hot")) c.classList.add("was"); c.classList.toggle("hot", c.dataset.n===who); }); }
    function show(i){
      clear(); cur = i; var q = IT.qa[i];
      $$(".sx-t").forEach(function(b){ b.setAttribute("aria-selected", +b.dataset.i===i ? "true" : "false"); });
      trig.innerHTML = '<span class="sx-bolt">'+I(q.icon)+'</span><div><small>תרחיש '+(i+1)+' מתוך '+IT.qa.length+'</small><b>'+R(q.trigger)+'</b></div>';
      steps.innerHTML = ""; pr.hidden = true; pr.innerHTML = ""; chips.forEach(function(c){ c.classList.remove("hot","was"); });
      run.hidden = false; run.querySelector("span").textContent = "נחשו מה יקרה, ואז הפעילו";
    }
    function play(){
      clear(); var q = IT.qa[cur], gap = BV.reduce ? 0 : 1200;
      steps.innerHTML = ""; pr.hidden = true; chips.forEach(function(c){ c.classList.remove("hot","was"); }); run.hidden = true;
      q.steps.forEach(function(st,k){
        timers.push(setTimeout(function(){
          var n = node[st.who] || {icon:"cpu", label:st.who};
          var li = document.createElement("li"); li.className = "sx-s";
          li.innerHTML = '<span class="sx-n" dir="ltr">'+(k+1)+'</span><span class="sx-who">'+I(n.icon)+'<span>'+esc(n.label)+'</span></span><p>'+R(st.t)+'</p>';
          steps.appendChild(li); light(st.who);
        }, k*gap));
      });
      timers.push(setTimeout(function(){
        pr.innerHTML = '<span class="sx-pi">'+I("compass")+'</span><div><small>העיקרון</small><p>'+R(q.principle)+'</p></div>'+
          (cur<IT.qa.length-1 ? '<button type="button" class="chip" id="sx-next">לתרחיש הבא ←</button>' : '<button type="button" class="chip" id="sx-again">להריץ שוב</button>');
        pr.hidden = false;
        var nx = $("#sx-next"); if(nx) nx.addEventListener("click", function(){ show(cur+1); });
        var ag = $("#sx-again"); if(ag) ag.addEventListener("click", play);
      }, q.steps.length*gap + (BV.reduce?0:300)));
    }
    run.addEventListener("click", play);
    $$(".sx-t").forEach(function(b){ b.addEventListener("click", function(){ show(+b.dataset.i); }); });
    show(0);
  }

  /* ---------------- 11 rebuild + takeaways + docs ---------------- */
  function rebuild(){
    var r = IT.rebuild;
    return section("rebuild", head("rebuild","11","לשחזר לבד")+teach("rebuild")+
      '<div class="cheat-ctl rv"><button type="button" class="chip" id="cheat-hide" aria-pressed="false">'+I("eye")+'כסו את התשובות</button><small>לחצו על כרטיס כדי לחשוף אותו</small></div>'+
      '<div class="cheat rv" id="cheat">'+r.cheat.map(function(c){ return '<button type="button" class="ch"><span dir="ltr">'+c.n+'</span><b>'+esc(c.t)+'</b><p>'+R(c.a)+'</p></button>'; }).join("")+'</div>'+
      '<h3 class="sub-h rv">'+I("check")+'בדקו את עצמכם</h3>'+BV.quiz(r.quiz));
  }
  function bindRebuild(){
    var c = $("#cheat"), b = $("#cheat-hide");
    b.addEventListener("click", function(){ var on = b.getAttribute("aria-pressed")!=="true"; b.setAttribute("aria-pressed", on?"true":"false"); c.classList.toggle("hidden-a", on); $$(".ch",c).forEach(function(x){ x.classList.remove("peek"); }); });
    c.addEventListener("click", function(e){ var ch = e.target.closest(".ch"); if(ch && c.classList.contains("hidden-a")) ch.classList.toggle("peek"); });
    BV.mountQuiz($("#rebuild"));
  }
  function takes(){
    var KIND = {tech:"טכנולוגי",human:"אנושי",pro:"מקצועי"};
    return section("takes", '<header class="st-head rv"><span class="st-num">★</span><div><h2 id="takes-h">מה לקחתי מזה</h2></div></header><div class="takes2">'+IT.takes.map(function(t,i){
      return '<div class="tk2 rv" style="--d:'+(i*0.08)+'s">'+I(t.icon)+'<span class="kind">'+KIND[t.kind]+'</span><p>'+R(t.text)+'</p></div>'; }).join("")+'</div>');
  }
  function docs(){
    var s = IT.source;
    return '<section class="st docs2" id="docs" aria-labelledby="docs-h"><header class="st-head rv"><span class="st-num">⤓</span><div><h2 id="docs-h">Design Doc להורדה</h2><p class="st-sub">המסמך המקצועי של כל התכנון, מוכן להצגה בראיון: שער, תוכן עניינים, דרישות ממוספרות, שרטוטים, מילון מונחים.</p></div></header>'+
      '<div class="docgrid rv">'+[["he","עברית"],["en","English"]].map(function(l){
        return '<div class="doccard">'+I("log")+'<b>'+l[1]+'</b><div><a class="btn" href="docs/design-doc-'+l[0]+'.pdf" download>PDF</a><a class="btn ghost" href="docs/design-doc-'+l[0]+'.docx" download>DOCX</a></div></div>'; }).join("")+'</div>'+
      '<p class="source">מבוסס על דיווח ב-The Economist, <bdi>'+esc(s.dateLabel)+'</bdi> ('+esc(s.section)+', "<span dir="ltr" lang="en">'+esc(s.headline)+'</span>"). '+R(s.note||"")+'</p></section>';
  }

  /* ---------------- boot ---------------- */
  D.load("DESK_ITEM","item.json").then(function(item){
    IT = item; R = function(t){ return D.rich(t, IT.terms); };
    D.initTerms(IT.terms);
    var main = $("#main");
    main.innerHTML = hero()+roadmap()+story()+prompt()+reqs()+calc()+api()+data()+arch()+dives()+x10()+trades()+qa()+rebuild()+takes()+docs();
    D.autoDir(main);
    $$(".scene", main).forEach(function(svg){
      var host = svg.closest("[data-sid]"), id = host ? host.dataset.sid : (svg.classList.contains("hero-scene") ? "hero" : "prompt");
      var name = host ? host.dataset.scene : (id==="hero" ? IT.hero.scene : IT.prompt.scene);
      BV.mountScene(svg, BV.sceneSpec(name, id));
    });
    BV.reveal(main);
    bindRoadmap(); bindReqs(); bindCalc(); bindApi(); bindData(); bindArch(); bindDiveA(IT.dives[0]); bindDiveB(IT.dives[1]); bindX10(); bindTrades(); bindQa(); bindRebuild();
    if(location.hash){ var t = document.getElementById(location.hash.slice(1)); if(t) t.scrollIntoView(); }
  }).catch(function(err){
    $("#main").innerHTML = '<p class="card" style="margin-top:40px">לא הצלחתי לטעון את הפריט. אם פתחתם מהדיסק, ודאו שקיים data.js בתיקיית הפריט.</p>';
    console.error(err);
  });
})();
