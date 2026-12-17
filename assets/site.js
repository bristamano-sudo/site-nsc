// Menu do celular, submenus, busca do blog e copiar link.
(function () {
  var abre = document.querySelector('.abre-menu'), menu = document.getElementById('menu');
  function fecha() { document.body.classList.remove('menu-aberto'); abre.setAttribute('aria-expanded', 'false'); }
  abre.addEventListener('click', function () {
    var on = document.body.classList.toggle('menu-aberto');
    abre.setAttribute('aria-expanded', String(on));
  });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') fecha(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecha(); });

  // submenus: passam com o mouse no computador, abrem no toque e no teclado
  var subs = [].slice.call(document.querySelectorAll('.tem-sub > button'));
  function fechaSubs(menos) { subs.forEach(function (b) { if (b !== menos) b.setAttribute('aria-expanded', 'false'); }); }
  subs.forEach(function (b) {
    b.addEventListener('click', function () { fechaSubs(b); b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.tem-sub > button')) fechaSubs(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechaSubs(); });

  // clicou num item: o submenu some na hora e volta a abrir quando o mouse sair e entrar de novo
  document.querySelectorAll('.tem-sub').forEach(function (s) {
    s.addEventListener('click', function (e) { s.classList.toggle('clicou', !!e.target.closest('.sub a')); });
    s.addEventListener('mouseleave', function () { s.classList.remove('clicou'); });
  });

  function rolou() { document.body.classList.toggle('rolou', scrollY > 30); }
  addEventListener('scroll', rolou, { passive: true });
  rolou();

  // link do submenu de serviços abre o serviço certo
  function abreServico() { var d = location.hash.indexOf('#s-') === 0 && document.getElementById(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } }
  addEventListener('hashchange', abreServico);
  abreServico();

  // passagem pro blog: a cortina cobre a tela, a página troca por baixo e ela sai do outro lado
  var html = document.documentElement, doBlog = /\/blog\//;
  if (!doBlog.test(location.pathname) && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var praBlog = function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      return a && a.origin === location.origin && doBlog.test(a.pathname) && !a.target ? a : null;
    };
    var adianta = function (e) {
      var a = praBlog(e);
      if (!a || document.querySelector('link[rel=prefetch][href="' + a.href + '"]')) return;
      var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
    };
    document.addEventListener('pointerover', adianta, { passive: true });
    document.addEventListener('touchstart', adianta, { passive: true });
    document.addEventListener('click', function (e) {
      var a = praBlog(e);
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (html.classList.contains('cobre')) return;
      html.classList.add('cobre');
      setTimeout(function () {
        try { sessionStorage.setItem('cortina', Date.now()); } catch (x) {}
        location.href = a.href;
        setTimeout(function () { html.classList.remove('cobre'); }, 8000); // a página não veio: devolve a tela
      }, 1140); // tempo da cortina cobrir e das três peças da logo encaixarem
    });
    // voltou pelo botão do navegador: a página guardada não pode voltar coberta
    addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('cobre'); });
  }

  var q = document.getElementById('q');
  if (q) {
    var itens = [].slice.call(document.querySelectorAll('[data-busca]')), aviso = document.getElementById('achados');
    var limpo = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var filtra = function () {
      var t = limpo(q.value.trim()), k = 0;
      itens.forEach(function (i) { var ok = !t || limpo(i.dataset.busca).indexOf(t) >= 0; i.hidden = !ok; if (ok) k++; });
      document.body.classList.toggle('buscando', !!t);
      aviso.hidden = !t;
      aviso.textContent = k ? k + (k > 1 ? ' artigos com ' : ' artigo com ') + '“' + q.value.trim() + '”' : 'Nenhum artigo com “' + q.value.trim() + '”. Tente uma palavra mais curta.';
    };
    q.value = new URLSearchParams(location.search).get('q') || '';
    q.form.addEventListener('submit', function (e) { e.preventDefault(); filtra(); });
    q.addEventListener('input', filtra);
    filtra();
  }

  document.querySelectorAll('.copiar').forEach(function (b) {
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.dataset.url).then(function () { b.textContent = 'Link copiado'; }, function () { b.textContent = b.dataset.url; });
      setTimeout(function () { b.textContent = 'Copiar link'; }, 2500);
    });
  });
})();
