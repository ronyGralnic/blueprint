/* Blueprint home: gallery with free-text search and domain/region filters. Data: window.DESK_INDEX (items/data.js). */
(function(){
  "use strict";
  var D = window.Desk, state = {q:"", f:null};
  D.goat("blueprint");

  function card(it){
    var tags = [it.domain, it.country].concat(it.tags||[]).filter(Boolean).slice(0,4);
    return '<a class="item-card" href="items/'+D.esc(it.id)+'/index.html">'+
      '<img src="'+D.esc(it.og)+'" alt="" loading="lazy" width="1200" height="630">'+
      '<div class="b"><span class="kicker" dir="ltr" style="text-align:right">'+D.esc(it.issue)+' · '+D.esc(it.sheet||"SD")+'</span>'+
      '<h3>'+D.esc(it.title)+'</h3><p>'+D.esc(it.summary)+'</p>'+
      (it.keyMetric?'<p><b dir="ltr" class="mono" style="color:var(--accent)">'+D.esc(it.keyMetric.value)+'</b> · '+D.esc(it.keyMetric.label)+'</p>':'')+
      '<div class="meta">'+tags.map(function(t){return '<span class="chip">'+D.esc(t)+'</span>';}).join("")+'</div></div></a>';
  }
  function match(it){
    if(state.f && it.domain!==state.f && it.region!==state.f) return false;
    if(!state.q) return true;
    var hay = [it.title,it.subtitle,it.summary,it.domain,it.region,it.country].concat(it.tags||[]).join(" ").toLowerCase();
    return state.q.toLowerCase().split(/\s+/).every(function(w){ return hay.indexOf(w)>=0; });
  }
  function render(idx){
    var items = (idx.items||[]).slice().sort(function(a,b){ return a.id<b.id?1:-1; });
    var list = items.filter(match);
    D.$("#gallery").innerHTML = list.length ? list.map(card).join("") : '<div class="empty card">אין פריטים שמתאימים לסינון.</div>';
  }
  function chips(idx){
    var vals = [];
    (idx.items||[]).forEach(function(it){ [it.domain,it.region].forEach(function(v){ if(v && vals.indexOf(v)<0) vals.push(v); }); });
    var box = D.$("#chips");
    box.innerHTML = '<button class="chip" type="button" aria-pressed="true" data-f="">הכול</button>'+
      vals.map(function(v){ return '<button class="chip" type="button" aria-pressed="false" data-f="'+D.esc(v)+'">'+D.esc(v)+'</button>'; }).join("");
    box.addEventListener("click", function(e){
      var b = e.target.closest("button"); if(!b) return;
      state.f = b.dataset.f || null;
      D.$$("button",box).forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); });
      render(idx);
    });
  }
  var BV = window.BV;
  if(BV){
    D.$$(".slot-ic").forEach(function(el){ el.outerHTML = BV.icon(el.dataset.ic); });
    var spec = {id:"home",w:760,h:330,alt:"סיפור מהחדשות הופך לשאלת ראיון, למערכת, ולמישהו שמציג אותה",
      nodes:[{id:"news",icon:"log",x:680,y:90,s:56,tone:"muted",label:"סיפור מהחדשות"},
             {id:"q",icon:"chat",x:520,y:200,s:56,tone:"sun",label:"שאלת ראיון"},
             {id:"n",icon:"calc",x:380,y:90,s:50,tone:"ingest",label:"מספרים"},
             {id:"sys",icon:"cpu",x:240,y:200,s:62,tone:"accent",label:"המערכת",pulse:true},
             {id:"db",icon:"db",x:110,y:90,s:46,tone:"store",label:"נתונים"},
             {id:"you",icon:"user",x:90,y:270,s:46,tone:"client",label:"אתם, מול הלוח"}],
      links:[{from:"news",to:"q",kind:"flow",bend:20},{from:"q",to:"n",kind:"flow",bend:20},{from:"n",to:"sys",kind:"flow",bend:20},{from:"sys",to:"db",kind:"flow",bend:20},{from:"sys",to:"you",kind:"dash",bend:-20}]};
    var art = D.$("#home-art"); if(art){ art.innerHTML = BV.scene(spec,"hero-scene"); BV.mountScene(art.querySelector("svg"), spec); }
    BV.reveal(document);
  } else D.$$(".rv").forEach(function(el){ el.classList.add("in"); });
  D.load("DESK_INDEX","items/index.json").then(function(idx){
    chips(idx); render(idx);
    D.$("#q").addEventListener("input", function(e){ state.q = e.target.value.trim(); render(idx); });
  }).catch(function(err){
    D.$("#gallery").innerHTML = '<div class="empty card">לא הצלחתי לטעון את רשימת הפריטים.</div>';
    console.error(err);
  });
})();
