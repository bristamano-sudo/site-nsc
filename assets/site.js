// Menu do celular, calculadora da home, busca do blog e copiar link.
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

  function rolou() { document.body.classList.toggle('rolou', scrollY > 30); }
  addEventListener('scroll', rolou, { passive: true });
  rolou();

  // link do submenu de serviços abre o serviço certo
  function abreServico() { var d = location.hash.indexOf('#s-') === 0 && document.getElementById(location.hash.slice(1)); if (d) { d.open = true; d.scrollIntoView(); } }
  addEventListener('hashchange', abreServico);
  abreServico();

  var calc = document.getElementById('calc');
  if (calc) {
    var $ = function (id) { return document.getElementById(id); };
    var num = function (id) { var v = parseFloat($(id).value); return isFinite(v) && v > 0 ? v : 0; };
    var n = function (v, casas) { return v.toLocaleString('pt-BR', { maximumFractionDigits: casas || 0 }); };
    var rs = function (v) { return 'R$ ' + n(v, v > 0 && v < 10 ? 2 : 0); };
    var base = $('r-zap').href.split('?')[0];
    var conta = function () {
      var verba = num('verba'), custo = num('custo'), fecha = Math.min(num('fecha'), 100), ticket = num('ticket');
      var contatos = custo ? verba / custo : 0, vendas = contatos * fecha / 100, fat = vendas * ticket;
      var maior = Math.max(verba, fat) || 1, completo = verba && custo && fecha && ticket;
      $('r-contatos').textContent = n(contatos);
      $('r-vendas').textContent = n(vendas, vendas < 10 ? 1 : 0);
      $('r-cpv').textContent = vendas ? rs(verba / vendas) : '0';
      $('b-verba').textContent = rs(verba);
      $('b-fat').textContent = rs(fat);
      $('i-verba').style.width = verba / maior * 100 + '%';
      $('i-fat').style.width = fat / maior * 100 + '%';
      var volta = verba ? fat / verba : 0;
      $('r-frase').textContent = !completo ? 'Preencha os quatro campos pra ver a conta.'
        : volta < 1 ? 'Com esses números a venda não paga o anúncio. Dá pra mexer no custo do contato, no atendimento ou no valor da venda.'
        : 'Cada R$ 1 em anúncio volta como R$ ' + volta.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' em venda. Desse valor ainda saem o custo do produto e o meu trabalho.';
      $('r-zap').href = base + '?text=' + encodeURIComponent(!completo ? 'Oi Nathan, vim pelo site da NSC.'
        : 'Oi Nathan, fiz a conta no site da NSC. Verba de ' + rs(verba) + ' por mês, contato a ' + rs(custo) + ', ' + n(fecha, 1) + ' de cada 100 fecham, venda média de ' + rs(ticket) + '. Quero conversar sobre isso.');
    };
    calc.addEventListener('input', function (e) {
      var t = e.target;
      if (t.type === 'range') $(t.dataset.para).value = t.value;
      else calc.querySelector('[data-para="' + t.id + '"]').value = t.value || 0;
      conta();
    });
    conta();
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
