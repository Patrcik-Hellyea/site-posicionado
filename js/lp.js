/* Página de vendas Site Posicionado (Hell Yea & Co) */
(function () {
  'use strict';
  var LP = window.LP || {};
  var dl = (window.dataLayer = window.dataLayer || []);
  var MSG_WA = 'Oi, Malu! Vim pela página do Site Posicionado e quero um site com a cara da minha marca. Bora conversar?';
  var waUrl = function (txt) { return 'https://wa.me/' + LP.wa + '?text=' + encodeURIComponent(txt || MSG_WA); };

  /* ---------- abertura e entrada das seções ---------- */
  requestAnimationFrame(function () { document.documentElement.classList.add('pronto'); });
  var calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revs = document.querySelectorAll('.reveal, .wipe');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revs.forEach(function (el) { io.observe(el); });
  } else { revs.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- vídeos dos sites: só carregam e tocam quando aparecem ---------- */
  var vids = document.querySelectorAll('video[data-src]');
  function carrega(v) { if (!v.src) { v.src = v.dataset.src; } }
  if (calmo) {
    vids.forEach(function (v) { v.controls = true; v.preload = 'none'; v.addEventListener('play', function () { carrega(v); }, { once: true });
      v.addEventListener('click', function () { carrega(v); v.play(); }); });
  } else if ('IntersectionObserver' in window) {
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { carrega(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.15 });
    vids.forEach(function (v) { vo.observe(v); });
  } else { vids.forEach(function (v) { carrega(v); v.autoplay = true; }); }

  /* ---------- efeitos ligados à rolagem ---------- */
  var tela = document.querySelector('.hero-tela');
  var passos = document.getElementById('passos');
  var itensPasso = passos ? passos.querySelectorAll('li') : [];
  function rolagem() {
    var y = window.scrollY, vh = window.innerHeight;
    if (tela && !calmo) tela.style.setProperty('--tilt', Math.max(0, 0.75 - y / 420).toFixed(3));
    if (passos) {
      var r = passos.getBoundingClientRect();
      var p = calmo ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.25)));
      passos.style.setProperty('--p', p.toFixed(3));
      itensPasso.forEach(function (li, i) { li.classList.toggle('on', calmo || p >= i / itensPasso.length + 0.02); });
    }
  }

  /* ---------- topo, barra do celular e WhatsApp fixo ---------- */
  var top = document.getElementById('topo');
  var hero = document.querySelector('.hero');
  var contato = document.getElementById('contato');
  var barra = document.getElementById('barra-cel');
  var flut = document.querySelector('.wa-float');
  var noContato = false;
  function tick() {
    var y = window.scrollY, h = hero ? hero.offsetHeight - 80 : 400;
    var ct = contato ? contato.getBoundingClientRect() : null;
    // topo escuro só quando o formulário já está embaixo dele; barra e botão fixo somem quando o formulário aparece
    var topoNoContato = ct && ct.top <= top.offsetHeight;
    noContato = ct && ct.top < window.innerHeight * 0.85;
    var depoisHero = y > h;
    top.classList.toggle('solid', depoisHero && !topoNoContato);
    top.classList.toggle('on-dark', !depoisHero || topoNoContato);
    barra.classList.toggle('on', y > 320 && !noContato);
    flut.classList.toggle('away', noContato);
  }
  var agendado = false;
  window.addEventListener('scroll', function () {
    if (agendado) return; agendado = true;
    requestAnimationFrame(function () { agendado = false; tick(); rolagem(); });
  }, { passive: true });
  tick(); rolagem();

  /* ---------- origem do visitante (UTM, fbclid, de onde veio) ---------- */
  var origem = null;
  try { origem = JSON.parse(sessionStorage.getItem('hy-lp-origem') || 'null'); } catch (e) {}
  if (!origem) {
    var q = new URLSearchParams(location.search);
    origem = {
      utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '', utm_campaign: q.get('utm_campaign') || '',
      utm_content: q.get('utm_content') || '', utm_term: q.get('utm_term') || '',
      fbclid: q.get('fbclid') || '', fbclid_em: q.get('fbclid') ? Date.now() : '',
      referrer: document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer : ''
    };
    try { sessionStorage.setItem('hy-lp-origem', JSON.stringify(origem)); } catch (e) {}
  }
  function cookie(n) { var m = document.cookie.match('(?:^|; )' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : ''; }

  /* ---------- links de WhatsApp ---------- */
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = waUrl(); a.target = '_blank'; a.rel = 'noopener';
    a.addEventListener('click', function () { dl.push({ event: 'whatsapp_clique', whatsapp_local: 'lp-site:' + a.dataset.wa }); });
  });

  /* ---------- botões "Quero meu site" (levam ao formulário): conversão da campanha, 1 vez por visita ---------- */
  var ctaEnviado = false;
  document.querySelectorAll('[data-cta]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (ctaEnviado) return;
      ctaEnviado = true;
      dl.push({ event: 'cta_quero_site', cta_local: 'lp-site:' + a.dataset.cta });
    });
  });

  /* ---------- formulário ---------- */
  var form = document.getElementById('cform');
  if (!form) return;
  var campos = form.querySelector('.cform-fields');
  var ok = document.getElementById('cform-ok');
  var btn = form.querySelector('button[type=submit]');
  var eGeral = document.getElementById('e-geral');
  var tel = form.whatsapp;

  // máscara simples de telefone BR: (12) 99999-9999
  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '');
    if (tel.value.trim().charAt(0) === '+') return; // número estrangeiro: deixa como digitado
    d = d.slice(0, 11);
    var r = d;
    if (d.length > 2) r = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) r = '(' + d.slice(0, 2) + ') ' + d.slice(2, d.length - 4) + '-' + d.slice(d.length - 4);
    tel.value = r;
  });

  function erro(campo, idErr, msg) {
    var el = document.getElementById(idErr);
    el.textContent = msg || '';
    if (campo) { if (msg) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid'); }
    return !msg;
  }
  function valida() {
    var v = true, primeiro = null;
    function chk(c, id, cond, msg) { var r = erro(c, id, cond ? '' : msg); if (!r) { v = false; primeiro = primeiro || c; } }
    var digitos = tel.value.replace(/\D/g, '');
    chk(form.nome, 'e-nome', form.nome.value.trim().length >= 2, 'Diz pra gente o seu nome.');
    chk(tel, 'e-wa', digitos.length >= 10 && digitos.length <= 15, 'Confere o WhatsApp, com DDD.');
    chk(form.email, 'e-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.value.trim()), 'Confere o e-mail.');
    if (primeiro) primeiro.focus();
    return v;
  }

  function msgWhats(d) {
    return 'Oi, Malu! Vim pela página do Site Posicionado e quero um site com a cara da minha marca.\n\n' +
      'Nome: ' + d.nome + (d.empresa ? '\nSite ou Instagram: ' + d.empresa : '');
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    eGeral.textContent = '';
    if (!valida()) return;
    var eventId = 'lp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var d = {
      nome: form.nome.value.trim(), whatsapp: tel.value.trim(), email: form.email.value.trim(),
      empresa: form.empresa.value.trim(), site: form.site.value,
      event_id: eventId, url: location.href, pagina: location.pathname,
      fbp: cookie('_fbp'), fbc: cookie('_fbc')
    };
    Object.keys(origem || {}).forEach(function (k) { d[k] = origem[k]; });

    btn.disabled = true; btn.textContent = 'Enviando...';
    var ctl = 'AbortController' in window ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    // text/plain: o navegador não faz a consulta prévia de CORS
    fetch(LP.api + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify(d), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        clearTimeout(t);
        if (!j || !j.ok) throw new Error('recusado');
        dl.push({ event: 'lead_enviado', event_id: eventId, lead_servicos: 'Criação de site', idioma: 'pt' });
        campos.hidden = true; ok.hidden = false;
        ok.querySelector('[data-wa]').href = waUrl(msgWhats(d));
        ok.focus();
      })
      .catch(function () {
        clearTimeout(t);
        btn.disabled = false; btn.textContent = 'Quero meu site';
        eGeral.innerHTML = 'Não conseguimos enviar agora. <a target="_blank" rel="noopener" href="' + waUrl(msgWhats(d)) + '">Manda direto no WhatsApp da Malu</a>, com os seus dados já escritos.';
      });
  });
})();
