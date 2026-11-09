/* Barbería Maximus · animaciones sin librerías */
(function () {
  var d = document, root = d.documentElement;
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(pointer: fine)').matches;
  root.classList.add('js');
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* Cabecera y menú móvil */
  var nav = d.querySelector('.nav'), burger = d.querySelector('.burger'), menu = d.querySelector('.nav ul');
  function onNav() { nav.classList.toggle('scrolled', scrollY > 30); }
  addEventListener('scroll', onNav, { passive: true }); onNav();
  burger.addEventListener('click', function () {
    var o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); } });

  /* Título letra a letra */
  d.querySelectorAll('[data-chars]').forEach(function (el) {
    var t = el.textContent.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = t.split('').map(function (c, i) {
      return '<span class="char" aria-hidden="true" style="--i:' + i + '">' + (c === ' ' ? '&nbsp;' : c) + '</span>';
    }).join('');
  });
  /* El título ocupa justo el ancho disponible, sea cual sea la pantalla.
     En pantallas apaisadas y bajas (móvil en horizontal) se limita también por la altura. */
  var fitW = 0;
  function fit() {
    fitW = innerWidth;
    var maxH = innerWidth > innerHeight ? innerHeight * 0.3 : 240;
    d.querySelectorAll('[data-fit]').forEach(function (el) {
      el.style.fontSize = '';
      var w = el.parentNode.clientWidth, s = el.scrollWidth;
      if (!s) return;
      var fs = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = Math.min(fs * w / s * 0.995, 240, Math.max(maxH, 48)) + 'px';
    });
  }
  fit();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
  /* En móvil, la barra del navegador cambia el alto al hacer scroll: solo se recalcula si cambia el ancho */
  addEventListener('resize', function () { if (innerWidth !== fitW) fit(); });
  requestAnimationFrame(function () { setTimeout(function () { d.body.classList.add('ready'); }, 120); });

  /* Vídeo de la portada: cámara lenta y bucle sin salto (dos copias que se funden).
     Se reproduce también con «reducir movimiento» (es lento, de fondo y sin sonido: muchos móviles lo
     activan solos con el ahorro de batería). Solo se queda en la imagen fija con ahorro de datos.
     Si el navegador bloquea la reproducción automática (modo ahorro en iPhone), arranca al primer toque. */
  var hvs = [].slice.call(d.querySelectorAll('.hv'));
  var saveData = navigator.connection && navigator.connection.saveData;
  if (hvs.length === 2 && !saveData) {
    var RATE = 0.45, FADE = 0.38, cur = 0, hvOn = true;
    hvs.forEach(function (v) { v.playbackRate = RATE; v.defaultPlaybackRate = RATE; });
    var blocked = false;
    var startV = function (v) {
      v.currentTime = 0; v.playbackRate = RATE;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { blocked = true; });
    };
    /* Reproducción automática bloqueada: el primer toque, deslizamiento o clic cuenta como permiso */
    var unblock = function () {
      if (!blocked) return;
      blocked = false;
      var v = hvs[cur]; v.playbackRate = RATE;
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { blocked = true; });
    };
    ['touchend', 'click', 'keydown'].forEach(function (ev) { addEventListener(ev, unblock, { passive: true }); });
    var loopV = function () {
      if (!hvOn) return;
      var a = hvs[cur], b = hvs[1 - cur];
      if (a.duration && a.currentTime >= a.duration - FADE && !b.classList.contains('on')) {
        startV(b); b.classList.add('on'); a.classList.remove('on');
        setTimeout(function () { a.pause(); }, 1000);
        cur = 1 - cur;
      }
      requestAnimationFrame(loopV);
    };
    /* Se pide reproducir enseguida: Safari en iPhone no descarga el vídeo hasta que se llama a play(),
       así que esperar a «loadeddata» lo dejaría en la imagen fija */
    var first = hvs[0];
    first.addEventListener('playing', function () { first.classList.add('on'); }, { once: true });
    startV(first);
    requestAnimationFrame(loopV);
    /* Pausa cuando la portada no se ve, para ahorrar batería */
    new IntersectionObserver(function (es) {
      hvOn = es[0].isIntersecting;
      var v = hvs[cur];
      if (hvOn) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); requestAnimationFrame(loopV); }
      else hvs.forEach(function (x) { x.pause(); });
    }).observe(d.querySelector('.hero'));
  } else {
    hvs.forEach(function (v) { v.remove(); });
  }

  /* Apariciones al hacer scroll.
     Los elementos con cortina (data-r="clip") empiezan recortados del todo y el navegador no los
     considera visibles, así que se vigila a su contenedor. */
  var watch = new Map();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      (watch.get(e.target) || []).forEach(function (el) { el.classList.add('in'); });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  d.querySelectorAll('[data-r]').forEach(function (el) {
    var t = el.getAttribute('data-r') === 'clip' ? el.parentNode : el;
    if (!watch.has(t)) { watch.set(t, []); io.observe(t); }
    watch.get(t).push(el);
  });

  /* Contadores: data-count="4.9" data-dec="1" */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = null;
      var pre = el.dataset.pre || '';
      function fmt(v) { return pre + v.toFixed(dec).replace('.', ','); }
      (function step(t) {
        t0 = t0 || t; var p = Math.min((t - t0) / 1600, 1);
        el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }, { threshold: 0.6 });
  d.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

  /* El local: la foto se revela sola en franjas (persianas) al llegar a la sección,
     con un barrido de luz; después, si existe video/hero.mp4, se reproduce en bucle. */
  var loc = d.querySelector('.local');
  if (loc) {
    var media = loc.querySelector('.local-media'), base = media.querySelector('img');
    var N = innerWidth < 760 ? 5 : 8, strips = d.createElement('div');
    strips.className = 'strips';
    strips.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < N; i++) {
      var s = d.createElement('div'); s.className = 'strip';
      s.style.cssText = '--i:' + i + ';--n:' + N + ';left:' + (i * 100 / N) + '%;width:' + (100 / N + 0.15) + '%';
      s.innerHTML = '<span style="left:' + (-i * 100) + '%;width:' + (N * 100) + '%;background-image:url(' + (base.currentSrc || base.getAttribute('src')) + ')"></span>';
      strips.appendChild(s);
    }
    media.appendChild(strips);
    var lv = media.querySelector('video');
    if (lv) {
      var ls = lv.querySelector('source');
      (ls || lv).addEventListener('error', function () { lv.remove(); lv = null; });
    }
    var lio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      lio.disconnect();
      loc.classList.add('play');
      setTimeout(function () {
        loc.classList.add('done');
        if (lv && !rm) {
          lv.muted = true; lv.loop = true;
          var go = function () { var pr = lv.play(); if (pr && pr.catch) pr.catch(function () {}); loc.classList.add('has-video'); };
          if (lv.readyState >= 2) go(); else lv.addEventListener('loadeddata', go, { once: true });
        }
      }, 2300);
    }, { threshold: 0.35 });
    lio.observe(loc);
  }

  /* Trabajos: carrusel que avanza solo y sin fin; se para al pasar el ratón o el dedo,
     y se puede arrastrar o mover con las flechas. Nunca bloquea el scroll de la página. */
  var rail = d.querySelector('.rail');
  if (rail) {
    if (!rm) {
      [].slice.call(rail.children).forEach(function (s) {
        var c = s.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('button,a').forEach(function (x) { x.tabIndex = -1; });
        rail.appendChild(c);
      });
    }
    var down = false, sx = 0, sl = 0, moved = false, hold = 0, pos = 0, last = 0, railOn = false;
    var SPEED = 32; /* px por segundo */
    var half = function () { return rail.scrollWidth / 2; };
    var pauseFor = function (ms) { hold = performance.now() + ms; };
    rail.addEventListener('pointerdown', function (e) {
      pauseFor(2500);
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('drag');
    });
    addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true;
      rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', function () { if (down) pauseFor(1800); down = false; rail.classList.remove('drag'); });
    rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('mouseenter', function () { rail.classList.add('hover'); });
    rail.addEventListener('mouseleave', function () { rail.classList.remove('hover'); });
    rail.addEventListener('touchstart', function () { pauseFor(3000); }, { passive: true });
    rail.addEventListener('focusin', function () { pauseFor(4000); });
    d.querySelectorAll('[data-rail]').forEach(function (b) {
      b.addEventListener('click', function () {
        pauseFor(2200);
        var card = rail.querySelector('.shot');
        var step = card ? card.getBoundingClientRect().width + 22 : 400;
        rail.scrollBy({ left: b.getAttribute('data-rail') === 'next' ? step : -step, behavior: rm ? 'auto' : 'smooth' });
      });
    });
    new IntersectionObserver(function (es) { railOn = es[0].isIntersecting; }).observe(rail);
    if (!rm) {
      (function tick(t) {
        var dt = last ? Math.min((t - last) / 1000, 0.05) : 0; last = t;
        var busyRail = down || t < hold || rail.classList.contains('hover') || !railOn;
        if (busyRail) { pos = rail.scrollLeft; }
        else { pos += SPEED * dt; rail.scrollLeft = pos; }
        var H = half();
        if (H > 0 && rail.scrollLeft >= H) { rail.scrollLeft -= H; pos -= H; if (down) sl -= H; }
        else if (H > 0 && rail.scrollLeft <= 0 && (down || t < hold)) { rail.scrollLeft += H; pos += H; if (down) sl += H; }
        requestAnimationFrame(tick);
      })(0);
    }
  }

  /* Parallax: data-speed */
  var par = d.querySelectorAll('[data-speed]');
  function updPar() {
    if (rm) return;
    var vh = innerHeight;
    par.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var c = r.top + r.height / 2 - vh / 2;
      el.style.transform = 'translate3d(0,' + (c * -parseFloat(el.dataset.speed)).toFixed(1) + 'px,0) scale(1.15)';
    });
  }

  var busy = false;
  function frame() { busy = false; updPar(); }
  function req() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  frame();

  /* Brillo que sigue al ratón en tarjetas y retratos */
  if (fine && !rm) {
    d.querySelectorAll('.card,.member,.shot').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
        el.style.setProperty('--hx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      });
    });
  }

  /* Reseñas: cambian solas, se paran al pasar el ratón o con el foco */
  var qs = [].slice.call(d.querySelectorAll('.quote')), qi = 0, qTimer = null;
  var dots = [].slice.call(d.querySelectorAll('.qdot'));
  function showQ(i) {
    qi = (i + qs.length) % qs.length;
    qs.forEach(function (q, k) { q.classList.toggle('on', k === qi); q.setAttribute('aria-hidden', k !== qi); });
    dots.forEach(function (b, k) { b.setAttribute('aria-current', k === qi ? 'true' : 'false'); });
  }
  function startQ() { if (!rm && qs.length > 1) { stopQ(); qTimer = setInterval(function () { showQ(qi + 1); }, 5200); } }
  function stopQ() { if (qTimer) clearInterval(qTimer); qTimer = null; }
  if (qs.length) {
    showQ(0); startQ();
    var box = d.querySelector('.quotes');
    box.addEventListener('mouseenter', stopQ); box.addEventListener('mouseleave', startQ);
    box.addEventListener('focusin', stopQ); box.addEventListener('focusout', startQ);
    dots.forEach(function (b, k) { b.addEventListener('click', function () { showQ(k); }); });
  }

  /* Carrusel de reseñas: en móvil se para mientras el dedo está encima */
  d.querySelectorAll('.rv-row').forEach(function (r) {
    var t = null;
    r.addEventListener('touchstart', function () { clearTimeout(t); r.classList.add('touch'); }, { passive: true });
    r.addEventListener('touchend', function () { t = setTimeout(function () { r.classList.remove('touch'); }, 2500); }, { passive: true });
  });

  /* Reseñas: al pulsar una tarjeta se abre entera, con flechas para pasar a la siguiente */
  var rvData = d.getElementById('rv-data');
  if (rvData && typeof HTMLDialogElement === 'function') {
    var RV = JSON.parse(rvData.textContent), rvi = 0;
    var svg = function (p) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    var rd = d.createElement('dialog');
    rd.className = 'rv-dialog';
    rd.setAttribute('aria-labelledby', 'rv-who');
    rd.innerHTML = '<div class="rv-box"><button class="rbtn rv-x" type="button" aria-label="Cerrar">' + svg('M6 6l12 12M18 6L6 18') + '</button>' +
      '<div class="rv-q"></div><div class="rv-meta"><div><b id="rv-who"></b><small></small></div>' +
      '<div class="rv-nav"><button class="rbtn rv-p" type="button" aria-label="Reseña anterior">' + svg('M15 5l-7 7 7 7') + '</button>' +
      '<button class="rbtn rv-n" type="button" aria-label="Reseña siguiente">' + svg('M9 5l7 7-7 7') + '</button></div></div></div>';
    d.body.appendChild(rd);
    var q = rd.querySelector('.rv-q'), who = rd.querySelector('#rv-who'), sub = rd.querySelector('.rv-meta small');
    var showRv = function (i) {
      rvi = (i + RV.length) % RV.length;
      var r = RV[rvi];
      q.innerHTML = '';
      r.text.split('\n\n').forEach(function (para) { var el = d.createElement('p'); el.textContent = para; q.appendChild(el); });
      who.textContent = r.who;
      sub.textContent = 'Reseña en ' + r.src + (r.extra ? ' · ' + r.extra : '');
    };
    d.querySelectorAll('.rv[data-rv]').forEach(function (b) {
      b.addEventListener('click', function () { showRv(+b.dataset.rv); rd.showModal(); });
    });
    rd.querySelector('.rv-x').onclick = function () { rd.close(); };
    rd.querySelector('.rv-p').onclick = function () { showRv(rvi - 1); };
    rd.querySelector('.rv-n').onclick = function () { showRv(rvi + 1); };
    rd.addEventListener('click', function (e) { if (e.target === rd) rd.close(); });
    rd.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showRv(rvi - 1); if (e.key === 'ArrowRight') showRv(rvi + 1); });
  }

  /* Mapa: Google Maps solo se carga cuando la persona lo pide */
  d.querySelectorAll('.map[data-map]').forEach(function (m) {
    var b = m.querySelector('.map-load');
    if (!b) return;
    b.addEventListener('click', function () {
      var f = d.createElement('iframe');
      f.src = m.getAttribute('data-map');
      f.title = 'Mapa: ubicación de la barbería';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      m.appendChild(f);
      m.classList.add('loaded');
      f.focus();
    });
  });

  /* Abierto ahora / cerrado, con el horario real */
  /* El horario viene en <script type="application/json" id="horario-data">:
     {"0": [], "1": [["10:00","14:00"],["16:00","21:00"]], …}  (0 = domingo) */
  var H = {}, hd = d.getElementById('horario-data');
  var toH = function (s) { var p = String(s).split(':'); return +p[0] + (+(p[1] || 0)) / 60; };
  var raw = hd ? JSON.parse(hd.textContent) : {};
  for (var hk = 0; hk < 7; hk++) H[hk] = (raw[hk] || []).map(function (t) { return [toH(t[0]), toH(t[1]), t[0], t[1]]; });
  var DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var st = d.querySelector('[data-status]');
  if (st && hd) {
    var now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60, msg = '', open = false;
    H[day].forEach(function (s) { if (h >= s[0] && h < s[1]) { open = true; msg = 'Abierto ahora · cierra a las ' + s[3]; } });
    if (!open) {
      var next = null;
      H[day].forEach(function (s) { if (!next && h < s[0]) next = 'Cerrado · abre hoy a las ' + s[2]; });
      for (var k = 1; !next && k < 8; k++) { var dd = (day + k) % 7; if (H[dd].length) next = 'Cerrado · abre ' + (k === 1 ? 'mañana' : 'el ' + DN[dd]) + ' a las ' + H[dd][0][2]; }
      msg = next || '';
    }
    st.textContent = msg;
    st.classList.add(open ? 'open' : 'closed');
    var row = d.querySelector('.hours tr[data-day="' + day + '"]'); if (row) row.classList.add('today');
  }

  /* Visor de fotos */
  var allFull = [].slice.call(d.querySelectorAll('[data-full]'));
  var items = allFull.filter(function (b) { return !b.closest('[aria-hidden="true"]'); });
  if (items.length && typeof HTMLDialogElement === 'function') {
    var I = function (p) { return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    var dlg = d.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Trabajos recientes');
    dlg.innerHTML = '<button class="lb lb-x" aria-label="Cerrar">' + I('M6 6l12 12M18 6L6 18') + '</button><button class="lb lb-p" aria-label="Foto anterior">' + I('M15 5l-7 7 7 7') + '</button><img alt=""><button class="lb lb-n" aria-label="Foto siguiente">' + I('M9 5l7 7-7 7') + '</button>';
    d.body.appendChild(dlg);
    var big = dlg.querySelector('img'), idx = 0;
    var show = function (i) { idx = (i + items.length) % items.length; big.src = items[idx].dataset.full; var im = items[idx].querySelector('img'); big.alt = im ? im.alt : ''; };
    allFull.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = 0; items.forEach(function (x, k) { if (x.dataset.full === b.dataset.full) i = k; });
        show(i); dlg.showModal();
      });
    });
    dlg.querySelector('.lb-x').onclick = function () { dlg.close(); };
    dlg.querySelector('.lb-p').onclick = function () { show(idx - 1); };
    dlg.querySelector('.lb-n').onclick = function () { show(idx + 1); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  }

  /* Animaciones continuas (auroras, rejilla, bordes que giran, chincheta del mapa) en pausa fuera de pantalla */
  if (!rm && 'IntersectionObserver' in window) {
    var aio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('off', !e.isIntersecting); });
    }, { rootMargin: '120px 0px' });
    d.querySelectorAll('.aurora,.floor,.btn-line,.map-pin,.status').forEach(function (el) { if (!el.closest('.quickbar')) aio.observe(el); });
  }

  d.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
