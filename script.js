(function(){
  'use strict';

  /* ===================== 1. SETTINGS ===================== */
  // Wedding programme, Kigali time (UTC+2). Edit here if anything changes.
  var EVENTS = [
    { key:'intro',    start:'2026-12-26T09:00:00+02:00', end:'2026-12-26T12:30:00+02:00',
      title:'Introduction & dowry giving', place:'Hall C.P.A.J, Kagarama, Kigali' },
    { key:'wedding',  start:'2026-12-26T14:30:00+02:00', end:'2026-12-26T18:00:00+02:00',
      title:'Religious wedding ceremony (reception follows at Hall C.P.A.J, Kagarama)', place:'ADEPR Remera, below BK Arena, Kigali' }
  ].map(function(e){ e.t0=new Date(e.start).getTime(); e.t1=new Date(e.end).getTime(); return e; });

  var PHOTO_COUNT = 12;
  var FIT = { 7:'contain' };            // photo numbers that should be shown whole, not cropped
  var SLIDE_MS = 4800;                  // time each photo stays on screen

  /* ===================== 2. TEXT (EN / RW) ===================== */
  var I18N = {
    en:{
      invited:'With joy, we invite you', dateLine:'Saturday, 26 December 2026',
      untilDay:'Until the big day', untilWedding:'Until the religious wedding',
      days:'Days', hours:'Hours', minutes:'Minutes', seconds:'Seconds',
      e1t:'Introduction & dowry giving', e2t:'Religious wedding ceremony', e2p:'ADEPR Remera, below BK Arena',
      e3t:'Reception for invited guests', e3p:'Hall C.P.A.J, Kagarama',
      map:'Open map', cal:'Add to my calendar', inv:'See the invitation',
      rsvp:'Reach us to confirm you are coming',
      verse:'For I know the thoughts that I think toward you, saith the Lord, thoughts of peace, and not of evil, to give you an expected end.',
      liveNote:'Today is the day. Welcome, and God bless you.',
      afterNote:'Thank you for celebrating with Yvette and Theophile.'
    },
    rw:{
      invited:'Tubatumiye mu byishimo', dateLine:'Kuwa gatandatu, 26 Ukuboza 2026',
      untilDay:'Hasigaye kugeza ku munsi w’ubukwe', untilWedding:'Hasigaye kugeza ku gusezerana',
      days:'Iminsi', hours:'Amasaha', minutes:'Iminota', seconds:'Amasegonda',
      e1t:'Gusaba no gukwa', e2t:'Gusezerana imbere y’Imana', e2p:'ADEPR Remera, munsi ya BK Arena',
      e3t:'Kwakira abatumiwe', e3p:'Salle ya C.P.A.J, Kagarama',
      map:'Reba kuri map', cal:'Shyira muri kalendari', inv:'Reba ikarita y’ubutumire',
      rsvp:'Twandikire utwemeze ko uzaza',
      verse:'Erega nzi ibyo nibwira nzabagirira, ni amahoro si ibibi, kugirango mbareme umutima wibyo muzabona hanyuma. niko Uwiteka avuga.',
      liveNote:'Uyu munsi ni wo! Murakaza neza, Imana ibahe umugisha.',
      afterNote:'Murakoze kwifatanya na Yvette na Theophile.'
    }
  };
  var lang = (navigator.language||'').toLowerCase().indexOf('rw')===0 ? 'rw' : 'en';

  function applyLang(l){
    lang = l;
    document.documentElement.lang = l==='rw' ? 'rw' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function(el){
      var v = I18N[l][el.getAttribute('data-i18n')];
      if (v) el.textContent = v;
    });
    document.querySelectorAll('.lang button').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.dataset.lang===l));
    });
    render(true);
  }
  document.querySelectorAll('.lang button').forEach(function(b){
    b.addEventListener('click', function(){ applyLang(b.dataset.lang); });
  });

  /* ===================== 3. COUNTDOWN ===================== */
  var el = { d:q('d'), h:q('h'), m:q('m'), s:q('s'), title:q('cdTitle'), note:q('cdNote'), units:document.querySelector('.units') };
  var last = {};
  function q(id){ return document.getElementById(id); }
  function pad(n){ return (n<10?'0':'')+n; }

  function set(node, val){
    var txt = (node===el.d && val<100) ? pad(val) : String(val);
    if (last[node.id]===txt) return;
    last[node.id]=txt; node.textContent = txt;
    if (node!==el.d){ node.classList.remove('tick'); void node.offsetWidth; node.classList.add('tick'); }
  }

  function render(force){
    var now = Date.now();
    var next = null;
    for (var i=0;i<EVENTS.length;i++){ if (EVENTS[i].t0>now){ next=EVENTS[i]; break; } }

    if (next){
      var diff = Math.floor((next.t0-now)/1000);
      set(el.d, Math.floor(diff/86400));
      set(el.h, Math.floor(diff%86400/3600));
      set(el.m, Math.floor(diff%3600/60));
      set(el.s, diff%60);
      el.title.textContent = I18N[lang][next===EVENTS[0] ? 'untilDay' : 'untilWedding'];
      el.units.hidden = false;
      el.note.hidden = true;
      // a "day-of" message once the first ceremony has begun
      if (next!==EVENTS[0]){ el.note.hidden=false; el.note.textContent = I18N[lang].liveNote; }
    } else {
      el.units.hidden = true;
      el.note.hidden = false;
      var over = now > EVENTS[EVENTS.length-1].t1;
      el.title.textContent = '26 · 12 · 2026';
      el.note.textContent = I18N[lang][over ? 'afterNote' : 'liveNote'];
    }
  }
  render(true);
  setInterval(render, 1000);

  /* ===================== 4. SLIDER ===================== */
  var track = q('track'), segs = q('segments'), slider = q('slider');
  var slides = [], segBtns = [];
  var ALTS = ['Yvette and Theophile'];
  for (var n=1;n<=PHOTO_COUNT;n++){
    var num = pad(n), src = 'images/photo-'+num+'.jpg';
    var fig = document.createElement('figure');
    fig.className='slide'; fig.setAttribute('role','group'); fig.setAttribute('aria-label','Photo '+n+' of '+PHOTO_COUNT);
    if (FIT[n]) fig.dataset.fit = FIT[n];
    fig.innerHTML = '<img class="bg" alt="" aria-hidden="true" src="'+src+'"'+(n>2?' loading="lazy"':'')+'>'+
                    '<img class="fg" alt="'+ALTS[0]+', photo '+n+'" src="'+src+'"'+(n>2?' loading="lazy"':'')+'>';
    track.appendChild(fig); slides.push(fig);

    var b = document.createElement('button');
    b.setAttribute('role','tab'); b.setAttribute('aria-label','Show photo '+n);
    b.innerHTML = '<i></i>';
    (function(i){ b.addEventListener('click', function(){ go(i,true); }); })(n-1);
    segs.appendChild(b); segBtns.push(b);
  }

  var idx = 0, startedAt = performance.now(), paused = false, pausedAt = 0, raf = 0;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function go(i, user){
    idx = (i+PHOTO_COUNT)%PHOTO_COUNT;
    track.style.transform = 'translateX(' + (-idx*100) + '%)';
    startedAt = performance.now();
    segBtns.forEach(function(b,k){
      b.classList.toggle('done', k<idx);
      b.classList.toggle('active', k===idx);
      b.setAttribute('aria-selected', String(k===idx));
      if (k!==idx) b.style.removeProperty('--p');
    });
  }
  function frame(t){
    if (!paused && !reduce){
      var p = (t-startedAt)/SLIDE_MS;
      if (p>=1){ go(idx+1); p=0; }
      segBtns[idx].style.setProperty('--p',(p*100).toFixed(1)+'%');
    } else if (reduce){
      segBtns[idx].style.setProperty('--p','100%');
    }
    raf = requestAnimationFrame(frame);
  }
  function pause(){ if(!paused){ paused=true; pausedAt=performance.now(); } }
  function resume(){ if(paused){ paused=false; startedAt += performance.now()-pausedAt; } }

  slider.addEventListener('mouseenter', pause);
  slider.addEventListener('mouseleave', resume);
  slider.addEventListener('focusin', pause);
  slider.addEventListener('focusout', resume);
  document.addEventListener('visibilitychange', function(){ document.hidden ? pause() : resume(); });
  q('prev').addEventListener('click', function(){ go(idx-1,true); });
  q('next').addEventListener('click', function(){ go(idx+1,true); });
  slider.addEventListener('keydown', function(e){
    if (e.key==='ArrowLeft'){ go(idx-1,true); }
    if (e.key==='ArrowRight'){ go(idx+1,true); }
  });

  // swipe
  var sx=null;
  slider.addEventListener('touchstart', function(e){ sx=e.touches[0].clientX; pause(); }, {passive:true});
  slider.addEventListener('touchend', function(e){
    if (sx!==null){
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx)>40) go(idx + (dx<0?1:-1), true);
    }
    sx=null; resume();
  }, {passive:true});

  go(0);
  raf = requestAnimationFrame(frame);

  /* ===================== 5. CALENDAR (.ics) ===================== */
  function icsDate(ms){ return new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''); }
  function esc(s){ return s.replace(/([,;\\])/g,'\\$1'); }
  q('ics').addEventListener('click', function(){
    var lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Yvette and Theophile//Wedding//EN','CALSCALE:GREGORIAN'];
    EVENTS.forEach(function(e){
      lines.push('BEGIN:VEVENT',
        'UID:'+e.key+'-20261226@yvette-theophile-wedding',
        'DTSTAMP:'+icsDate(Date.now()),
        'DTSTART:'+icsDate(e.t0),
        'DTEND:'+icsDate(e.t1),
        'SUMMARY:'+esc('Wedding of Yvette & Theophile: '+e.title),
        'LOCATION:'+esc(e.place),
        'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:Wedding tomorrow','END:VALARM',
        'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    var blob = new Blob([lines.join('\r\n')], {type:'text/calendar'});
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download='yvette-theophile-wedding.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000);
  });

  /* ===================== 6. INVITATION VIEWER ===================== */
  var dlg = q('invDialog');
  q('openInv').addEventListener('click', function(){ dlg.showModal(); });
  q('closeInv').addEventListener('click', function(){ dlg.close(); });
  dlg.addEventListener('click', function(e){ if (e.target===dlg) dlg.close(); });

  applyLang(lang);
})();
