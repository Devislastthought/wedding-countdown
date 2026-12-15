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
      afterNote:'Thank you for celebrating with Yvette and Theophile.',
      shareHead:'Share the countdown', shareWa:'Send on WhatsApp', shareImg:'Post to my Status', shareVid:'Status video, ticking live',
      shareHintTxt:'The Status picture shows today\'s countdown. The link you send on WhatsApp counts down live.',
      shareMsg:'Yvette & Theophile are getting married on Saturday 26 December 2026. Count down the days with us:',
      daysToGo:'days to go', today:'Today is the day', city:'Kigali, Rwanda',
      tMaking:'Making your picture…', tSaved:'Saved. In WhatsApp open Status, then pick it from your gallery.',
      tRec:'Recording', tFail:'Could not make it here. Open the hosted link in Chrome and try again.'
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
      afterNote:'Murakoze kwifatanya na Yvette na Theophile.',
      shareHead:'Sangiza abandi', shareWa:'Ohereza kuri WhatsApp', shareImg:'Shyira kuri Status', shareVid:'Video ya Status, ibara ako kanya',
      shareHintTxt:'Ifoto ya Status yerekana uko bihagaze uyu munsi. Link wohereza kuri WhatsApp yo ibara ako kanya.',
      shareMsg:'Yvette na Theophile barakora ubukwe kuwa gatandatu 26 Ukuboza 2026. Dufatanye kubara iminsi:',
      daysToGo:'iminsi isigaye', today:'Uyu munsi ni wo', city:'Kigali, Rwanda',
      tMaking:'Turimo gutegura ifoto…', tSaved:'Byabitswe. Muri WhatsApp fungura Status, uhitemo iyi foto.',
      tRec:'Turafata amashusho', tFail:'Ntibikunze hano. Fungura link kuri Chrome ugerageze nanone.'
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

  /* ===================== 7. SHARE (WhatsApp + Status) ===================== */
  var toastEl = null, toastTimer;
  function toast(msg, ms){
    if (!toastEl){ toastEl=document.createElement('div'); toastEl.className='toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer);
    if (ms) toastTimer = setTimeout(function(){ toastEl.hidden = true; }, ms);
  }
  var T = function(k){ return I18N[lang][k]; };
  var pageUrl = (location.protocol==='http:'||location.protocol==='https:') ? location.href.split('#')[0] : '';
  function shareText(){ return T('shareMsg') + (pageUrl ? ' ' + pageUrl : ''); }

  // 7a. plain WhatsApp chat share (link counts down live for whoever opens it)
  q('shareWa').addEventListener('click', function(){
    window.open('https://wa.me/?text=' + encodeURIComponent(shareText()), '_blank', 'noopener');
  });

  function loadImg(src){
    return new Promise(function(res, rej){ var i=new Image(); i.onload=function(){res(i);}; i.onerror=rej; i.src=src; });
  }
  function nextEvent(now){ for (var i=0;i<EVENTS.length;i++){ if (EVENTS[i].t0>now) return EVENTS[i]; } return null; }

  // 7b. status card: full-bleed photo at the back, names + live countdown in front.
  // Design is laid out on a 1080 x 1920 grid and scaled to any 9:16 canvas.
  var POOL = [3,1,4,5,10,11,12];           // portrait photos whose faces sit clear of the text areas
  var SEG = 5000;                          // video: ms per photo
  var SERIF = '"Bodoni Moda","Didot",Georgia,serif', SANS = '"Hanken Grotesk",system-ui,sans-serif';

  function rr(ctx,x,y,w,h,r){
    ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }
  function bgPhoto(ctx,W,H,img,zoom,alpha){
    var sc = Math.max(W/img.width, H/img.height)*zoom, dw = img.width*sc, dh = img.height*sc;
    ctx.globalAlpha = alpha; ctx.drawImage(img,(W-dw)/2,(H-dh)*0.4,dw,dh); ctx.globalAlpha = 1;
  }

  function drawCard(ctx, W, H, photos, t, live){
    var u = W/1080, now = Date.now(), n = photos.length;
    ctx.fillStyle = '#16201a'; ctx.fillRect(0,0,W,H);

    // 1) photo, full screen. In the video it cross-fades and slowly zooms.
    var i = Math.floor(t/SEG)%n, local = t%SEG;
    bgPhoto(ctx,W,H,photos[i],1+0.07*(local/SEG),1);
    if (n>1 && local > SEG-700) bgPhoto(ctx,W,H,photos[(i+1)%n],1,(local-(SEG-700))/700);

    // 2) light scrims only where text sits, so the photo stays bright in the middle
    var g = ctx.createLinearGradient(0,0,0,H*0.27);
    g.addColorStop(0,'rgba(12,20,15,.82)'); g.addColorStop(1,'rgba(12,20,15,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H*0.27);
    g = ctx.createLinearGradient(0,H*0.62,0,H);
    g.addColorStop(0,'rgba(12,20,15,0)'); g.addColorStop(1,'rgba(12,20,15,.6)');
    ctx.fillStyle = g; ctx.fillRect(0,H*0.62,W,H*0.38);

    // 3) names, one line at the top
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 22*u;
    var size = 124*u, parts = ['Yvette ', '&', ' Theophile'], wd;
    for (;;){
      ctx.font = 'italic 400 '+size+'px '+SERIF;
      wd = parts.map(function(p){ return ctx.measureText(p).width; });
      if (wd[0]+wd[1]+wd[2] <= W-120*u || size < 40*u) break;
      size -= 2*u;
    }
    var x = (W-(wd[0]+wd[1]+wd[2]))/2, y = 205*u;
    ctx.fillStyle = '#f3eddf'; ctx.fillText(parts[0], x, y);
    ctx.fillStyle = '#c4d1a4'; ctx.fillText(parts[1], x+wd[0], y);
    ctx.fillStyle = '#f3eddf'; ctx.fillText(parts[2], x+wd[0]+wd[1], y);
    ctx.textAlign = 'center';
    ctx.font = '400 '+(44*u)+'px '+SERIF; ctx.fillText(T('dateLine'), W/2, y+78*u);
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';

    // 4) frosted-glass countdown panel
    var cx0 = 70*u, cy0 = 1470*u, cw = 940*u, ch = 320*u;
    ctx.save(); rr(ctx,cx0,cy0,cw,ch,44*u); ctx.clip();
    if ('filter' in ctx){ ctx.filter = 'blur('+(26*u)+'px)'; ctx.drawImage(ctx.canvas,0,0); ctx.filter = 'none'; }
    ctx.fillStyle = 'rgba(14,24,18,'+(('filter' in ctx)?'.52':'.72')+')'; ctx.fillRect(cx0,cy0,cw,ch);
    ctx.restore();
    ctx.strokeStyle = 'rgba(243,237,223,.38)'; ctx.lineWidth = 2*u; rr(ctx,cx0,cy0,cw,ch,44*u); ctx.stroke();

    var ev = nextEvent(now);
    if (!ev){
      ctx.fillStyle = '#f3eddf'; ctx.font = 'italic 400 '+(80*u)+'px '+SERIF; ctx.fillText(T('today'), W/2, cy0+ch/2+26*u);
    } else {
      var diff = Math.max(0, Math.floor((ev.t0-now)/1000));
      var vals = [Math.floor(diff/86400), Math.floor(diff%86400/3600), Math.floor(diff%3600/60), diff%60];
      var labs = [T('days'),T('hours'),T('minutes'),T('seconds')];
      ctx.fillStyle = '#c4d1a4'; ctx.font = '500 '+(36*u)+'px '+SANS;
      ctx.fillText(T(ev===EVENTS[0] ? 'untilDay' : 'untilWedding'), W/2, cy0+66*u);
      for (var k=0;k<4;k++){
        var cx = cx0 + cw*(0.125+0.25*k);
        ctx.fillStyle = '#f3eddf'; ctx.font = '500 '+(126*u)+'px '+SERIF; ctx.fillText(pad(vals[k]), cx, cy0+206*u);
        ctx.fillStyle = '#c4d1a4'; ctx.font = '500 '+(32*u)+'px '+SANS; ctx.fillText(labs[k], cx, cy0+262*u);
        if (k<3){ ctx.strokeStyle = 'rgba(243,237,223,.28)'; ctx.beginPath();
          ctx.moveTo(cx0+cw*0.25*(k+1), cy0+110*u); ctx.lineTo(cx0+cw*0.25*(k+1), cy0+270*u); ctx.stroke(); }
      }
    }

    // 5) footer + thin inset frame
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14*u;
    ctx.fillStyle = 'rgba(243,237,223,.9)'; ctx.font = '400 '+(34*u)+'px '+SANS; ctx.fillText(T('city'), W/2, 1856*u);
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(243,237,223,.45)'; ctx.lineWidth = 2*u; ctx.strokeRect(30*u,30*u,W-60*u,H-60*u);
  }

  function poolFrom(startK, count){
    var k = POOL.indexOf(startK+0) >= 0 ? startK : 3, at = POOL.indexOf(k), out = [];
    for (var j=0;j<count;j++) out.push('images/photo-' + pad(POOL[(at+j)%POOL.length]) + '.jpg');
    return out;
  }

  function deliver(file){
    var data = { files:[file], text: shareText() };
    if (navigator.canShare && navigator.canShare(data)){
      return navigator.share(data).catch(function(e){ if (e && e.name==='AbortError') return; throw e; });
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 3000);
    toast(T('tSaved'), 6000);
  }
  function busy(btn, on){ btn.disabled = on; }
  function loadAll(srcs){ return Promise.all(srcs.map(loadImg)); }

  // 7c. Status picture (one photo, countdown as of right now)
  q('shareStatusImg').addEventListener('click', function(){
    var btn = this; busy(btn,true); toast(T('tMaking'));
    Promise.all([loadAll(poolFrom(idx+1,1)), document.fonts ? document.fonts.ready : 0]).then(function(r){
      var c = document.createElement('canvas'); c.width=1080; c.height=1920;
      drawCard(c.getContext('2d'), 1080, 1920, r[0], 0, false);
      return new Promise(function(res, rej){ c.toBlob(function(b){ b ? res(b) : rej(new Error('blob')); }, 'image/jpeg', 0.93); });
    }).then(function(blob){
      toast('', 1); return deliver(new File([blob], 'yvette-theophile-countdown.jpg', {type:'image/jpeg'}));
    }).catch(function(){ toast(T('tFail'), 6000); }).then(function(){ busy(btn,false); });
  });

  // 7d. Status video: photos cross-fade behind, seconds tick live. Offered where the browser can record MP4.
  var vidBtn = q('shareStatusVid'), VID_TYPE = '';
  if (window.MediaRecorder && HTMLCanvasElement.prototype.captureStream){
    ['video/mp4;codecs=avc1','video/mp4'].some(function(t){ if (MediaRecorder.isTypeSupported(t)){ VID_TYPE=t; return true; } });
  }
  if (VID_TYPE) vidBtn.hidden = false;

  vidBtn.addEventListener('click', function(){
    var btn = this; busy(btn,true);
    var DUR = 20000, W = 720, H = 1280;
    Promise.all([loadAll(poolFrom(idx+1,4)), document.fonts ? document.fonts.ready : 0]).then(function(r){
      var c = document.createElement('canvas'); c.width=W; c.height=H;
      var ctx = c.getContext('2d'), photos = r[0];
      var rec = new MediaRecorder(c.captureStream(30), { mimeType: VID_TYPE, videoBitsPerSecond: 4000000 });
      var chunks = [];
      rec.ondataavailable = function(e){ if (e.data && e.data.size) chunks.push(e.data); };
      return new Promise(function(res, rej){
        var t0 = performance.now(), timer;
        rec.onstop = function(){ clearInterval(timer); res(new Blob(chunks, {type:'video/mp4'})); };
        rec.onerror = rej;
        drawCard(ctx, W, H, photos, 0, true);
        rec.start(500);
        timer = setInterval(function(){
          var el = performance.now()-t0;
          try { drawCard(ctx, W, H, photos, Math.min(el, DUR-1), true); } catch(e){ clearInterval(timer); rej(e); return; }
          toast(T('tRec') + ' ' + Math.min(100, Math.round(el/DUR*100)) + '%');
          if (el >= DUR){ clearInterval(timer); rec.stop(); }
        }, 66);
      });
    }).then(function(blob){
      toast('', 1); return deliver(new File([blob], 'yvette-theophile-countdown.mp4', {type:'video/mp4'}));
    }).catch(function(){ toast(T('tFail'), 6000); }).then(function(){ busy(btn,false); });
  });

  applyLang(lang);
})();
