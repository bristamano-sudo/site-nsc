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
  // ao atualizar a página fica tudo fechado, mesmo com o endereço de um serviço
  var nav = performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type !== 'reload') abreServico();

  // passagem pro blog e pras páginas de serviço: a cortina cobre a tela, a página troca por baixo e ela sai do outro lado
  var html = document.documentElement, doBlog = /\/blog\//, doServ = /\/servicos\/[^/]+\//, noBlog = doBlog.test(location.pathname);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var praBlog = function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || a.target) return null;
      if (doServ.test(a.pathname) && a.pathname !== location.pathname) return a; // outro serviço, de qualquer página
      return !noBlog && doBlog.test(a.pathname) ? a : null; // blog, só vindo de fora dele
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
      }, 1680); // tempo da cortina cobrir (0,7 s) e das três peças da logo encaixarem (até 1,66 s)
    });
    // voltou pelo botão do navegador: a página guardada não pode voltar coberta
    addEventListener('pageshow', function (e) { if (e.persisted) html.classList.remove('cobre'); });
  }

  // capa: a frase troca em ordem sorteada, com uma falha de 0,3 s que desce de cima pra baixo
  var gira = document.querySelector('.gira');
  if (gira && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var frase = gira.querySelector('.frase'), capa = gira.closest('.hero');
    var titulo = frase.textContent, todas = gira.dataset.frases.split('|');
    var saco = [], atual = titulo, naTela = true, relogio, altura, medidas = {}, largura = 0;
    var FATIAS = 9, QUADROS = 10, QUADRO = 40, PAUSA = 2800;
    var sorteia = function () {
      if (!saco.length) {
        saco = todas.filter(function (f) { return f !== atual; });
        for (var i = saco.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = saco[i]; saco[i] = saco[j]; saco[j] = x; }
      }
      return saco.pop();
    };
    var poe = function (el, f) { el.textContent = f; el.style.fontSize = medidas[f] || ''; };
    // frase comprida encolhe até caber sem aumentar a capa nem empurrar o resto da página
    var mede = function (f) {
      if (f in medidas) return;
      var volta = frase.textContent, t = 1; medidas[f] = ''; poe(frase, f);
      while (t > .4 && (capa.offsetHeight > altura || frase.scrollWidth > frase.clientWidth + 1)) { t -= .04; medidas[f] = t.toFixed(2) + 'em'; poe(frase, f); }
      poe(frase, volta);
    };
    var arruma = function () {
      if (innerWidth === largura) return; // no celular a barra do navegador muda só a altura
      largura = innerWidth; medidas = {}; gira.style.minHeight = ''; poe(frase, titulo);
      gira.style.minHeight = frase.offsetHeight + 'px'; altura = capa.offsetHeight; mede(atual); poe(frase, atual);
    };
    var troca = function () {
      var nova = sorteia(), antes = atual, q = 0, fatias = [];
      mede(nova);
      for (var i = 0; i < FATIAS; i++) {
        var d = document.createElement('span'), s = frase.cloneNode(true);
        d.className = 'fatia'; d.setAttribute('aria-hidden', 'true'); d.appendChild(s);
        var de = i ? i / FATIAS * 100 + '%' : '-60%', ate = i < FATIAS - 1 ? 100 - (i + 1) / FATIAS * 100 + '%' : '-30%';
        d.style.clipPath = 'inset(' + de + ' -50% ' + ate + ' -50%)';
        gira.appendChild(d); fatias.push([d, s]);
      }
      gira.classList.add('falha');
      var passo = function () {
        if (q >= QUADROS) {
          atual = nova; poe(frase, nova); gira.classList.remove('falha');
          fatias.forEach(function (x) { x[0].remove(); }); agenda(); return;
        }
        fatias.forEach(function (x, i) {
          var k = q - i * .55, viva = k >= 0 && k < 5; // a falha começa em cima e chega embaixo uns quadros depois
          poe(x[1], k < 2 ? antes : nova);
          var dx = viva ? (Math.random() - .5) * .24 : 0, c = viva ? .03 + Math.random() * .07 : 0;
          x[0].style.transform = 'translateX(' + dx.toFixed(3) + 'em)';
          x[0].style.textShadow = viva ? -c.toFixed(3) + 'em 0 #35c6e8,' + c.toFixed(3) + 'em 0 #ff2f4f' : 'none';
        });
        q++; setTimeout(passo, QUADRO);
      };
      passo();
    };
    var agenda = function () { clearTimeout(relogio); if (naTela && !document.hidden) relogio = setTimeout(troca, PAUSA); };
    var comeca = function () {
      arruma();
      addEventListener('resize', function () { if (!gira.classList.contains('falha')) arruma(); });
      document.addEventListener('visibilitychange', function () { if (!gira.classList.contains('falha')) agenda(); });
      new IntersectionObserver(function (v) { naTela = v[0].isIntersecting; if (!gira.classList.contains('falha')) agenda(); }).observe(gira);
    };
    document.fonts && document.fonts.ready ? document.fonts.ready.then(comeca) : comeca();
  }

  // lente de vidro que segue o mouse por cima da logo: a grande da capa e a em pé do blog (só com mouse, não aparece no toque)
  var lupa = function (logo, palco, raioDe) {
    var lente = document.createElement('div'), copia = logo.cloneNode(true), vidro = document.createElement('div');
    var ZOOM = 1.12, FOLGA = 24, mouse = null, dentro = false, quadro = 0, x = 0, y = 0, r = 0;
    lente.className = 'lente'; lente.setAttribute('aria-hidden', 'true'); vidro.className = 'vidro';
    copia.removeAttribute('class'); vidro.appendChild(copia);
    // na lente a logo é só contorno: a perna e a ponta da seta sem o risco da emenda entre as duas
    [].forEach.call(copia.querySelectorAll('[data-aberto]'), function (p) { p.setAttribute('d', p.getAttribute('data-aberto')); }); lente.appendChild(vidro); logo.after(lente);
    var segue = function () {
      var p = palco.getBoundingClientRect(), l = logo.getBoundingClientRect(), lx = l.left - p.left, ly = l.top - p.top;
      var raio = raioDe(l);
      dentro = !!mouse && mouse.x > l.left - FOLGA && mouse.x < l.right + FOLGA && mouse.y > l.top - FOLGA && mouse.y < l.bottom + FOLGA;
      if (mouse) {
        var tx = mouse.x - p.left, ty = mouse.y - p.top;
        if (r < 1) { x = tx; y = ty; } else { x += (tx - x) * .32; y += (ty - y) * .32; }
      }
      r += ((dentro ? raio : 0) - r) * .2;
      var viva = dentro || r > 1;
      if (!viva) r = 0;
      palco.classList.toggle('lupa', dentro); logo.classList.toggle('furada', viva); lente.classList.toggle('viva', viva);
      logo.style.setProperty('--r', r + 'px'); logo.style.setProperty('--mx', x - lx + 'px'); logo.style.setProperty('--my', y - ly + 'px');
      lente.style.setProperty('--r', r + 'px'); lente.style.transform = 'translate(' + (x - r) + 'px,' + (y - r) + 'px)';
      copia.style.width = l.width + 'px';
      copia.style.transform = 'translate(' + (r - (x - lx) * ZOOM) + 'px,' + (r - (y - ly) * ZOOM) + 'px) scale(' + ZOOM + ')';
      var parou = !viva || (dentro && Math.abs(raio - r) < .2 && Math.abs(tx - x) < .2 && Math.abs(ty - y) < .2);
      quadro = parou ? 0 : requestAnimationFrame(segue);
    };
    var acorda = function () { if (!quadro) quadro = requestAnimationFrame(segue); };
    addEventListener('pointermove', function (e) {
      var livre = e.pointerType === 'mouse' && e.target.closest && palco.contains(e.target) && !e.target.closest('a,button,input');
      mouse = livre ? { x: e.clientX, y: e.clientY } : null; if (mouse || r) acorda();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { mouse = null; if (r) acorda(); });
    addEventListener('scroll', function () { if (mouse) acorda(); }, { passive: true });
  };
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var capa = document.querySelector('.hero-marca'), coluna = document.querySelector('.blog-marca');
    if (capa) lupa(capa, capa.closest('.hero'), function (l) { return Math.max(70, Math.min(190, l.height * .48)); });
    if (coluna && coluna.getBoundingClientRect().width) lupa(coluna, coluna.closest('.blog-grade'), function (l) { return Math.max(46, l.width * .62); });
  }

  // a logo em pedaços: a peça solta no fim de cada parte se afasta conforme a página rola (--p de 0 a 1)
  var pecas = [].slice.call(document.querySelectorAll('.corte,.quem figure'));
  if (pecas.length && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var pedePeca = 0, vale = document.querySelector('.corte.vale'), solta = function () {
      pedePeca = 0;
      // o triângulo do fim encaixa com a seção quase no topo (88% da subida) ou, em tela muito alta, no fim da página
      if (vale) vale.style.setProperty('--fim', Math.max(.3, Math.min(.88, .97 - (vale.getBoundingClientRect().bottom + scrollY - (document.documentElement.scrollHeight - innerHeight)) / innerHeight)).toFixed(3));
      pecas.map(function (x) { return x.getBoundingClientRect().bottom; }).forEach(function (b, i) {
        if (b > -400 && b < innerHeight + 400) pecas[i].style.setProperty('--p', Math.max(0, Math.min(1, 1 - b / innerHeight)).toFixed(3));
      });
    };
    addEventListener('scroll', function () { pedePeca = pedePeca || requestAnimationFrame(solta); }, { passive: true });
    addEventListener('resize', solta); solta();
  }

  // Motor de Aquisição: o palco gruda na tela e a rolagem encaixa as cinco peças, liga o motor e manda o carro embora.
  // Depois o carrinho segue pelas linhas entre as seções (.via). Tudo anda pra trás quando a página sobe.
  var motor = document.querySelector('.motor');
  if (motor && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    motor.classList.add('vivo'); document.body.classList.add('anda');
    var palco = motor.querySelector('.motor-palco'), fixo = motor.querySelector('.motor-fixo'), svg = motor.querySelector('.carro');
    svg.removeAttribute('viewBox'); // daqui pra frente 1 unidade = 1 px e quem enquadra é a câmera
    var cena = svg.querySelector('.cena'), chao = svg.querySelector('.chao'), lista = motor.querySelector('.motor-pecas');
    var paineis = [].slice.call(lista.children), nomes = [].slice.call(motor.querySelectorAll('.motor-nomes span'));
    var rodas = [].slice.call(svg.querySelectorAll('.roda'));
    var pecaDe = function (i) { return svg.querySelector('.mp[data-i="' + i + '"]'); };
    // de onde cada peça vem: dx, dy, giro e o centro dela
    var VEM = [[150, -150, 14, 650, 170], [0, -170, 0, 495, 270], [0, -210, -7, 495, 325], [70, -190, 40, 634, 306], [-130, -170, -50, 352, 302]];
    var mps = VEM.map(function (_, i) { return pecaDe(i); }), mfs = VEM.map(function (_, i) { return svg.querySelector('.mf[data-i="' + i + '"]'); });
    var PARTES = 7.4, W, H, TOPO, uPerto, uLonge, solo, sobe, q = null, alvo = 0, quadroM = 0, atualP = -1;
    var entre = function (x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); };
    var suave = function (t) { return t * t * (3 - 2 * t); };
    var encaixa = function (t) { t -= 1; return 1 + 2.1 * t * t * t + 1.1 * t * t; }; // passa um pouco do ponto e volta
    var medeM = function () {
      W = fixo.clientWidth; H = fixo.clientHeight; TOPO = lista.getBoundingClientRect().bottom - fixo.getBoundingClientRect().top;
      solo = H - Math.max(26, H * .07);
      uPerto = Math.max(.5, Math.min(1.55, (solo - TOPO - 22) / 330, W / 404));
      uLonge = Math.min(uPerto, W * .88 / 1370);
      sobe = W > 860 ? 0 : (solo - TOPO) * .3; // no celular o carro inteiro é pequeno: a estrada sobe junto quando a câmera afasta
    };
    var desenha = function () {
      // chega inteiro, a câmera vai no motor e, com ele montado, abre de novo
      var longe = suave(Math.max(entre(q, .22, -.25), entre(q, 5, 5.7))), chaoY = solo - sobe * longe, u = uPerto + (uLonge - uPerto) * longe;
      var meio = W > 860 ? 560 : 508, x0 = W * .5 - meio * uPerto, x1 = (W - 1370 * uLonge) / 2;
      var sai = Math.pow(entre(q, 6, PARTES), 1.8) * (x1 + 1450 * uLonge + (W - x1)), x = x0 + (x1 - x0) * longe + sai;
      cena.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + (chaoY - 430 * u).toFixed(1) + ') scale(' + u.toFixed(4) + ')');
      chao.setAttribute('transform', 'translate(0,' + (chaoY - 430).toFixed(1) + ')');
      rodas.forEach(function (r) { r.setAttribute('transform', 'rotate(' + (sai / uLonge / 82 * 57.3 % 360).toFixed(1) + ')'); });
      VEM.forEach(function (v, i) {
        var t = entre(q, i + (i ? .16 : .28), i + (i ? .64 : .74)), k = 1 - encaixa(t);
        mps[i].style.opacity = entre(t, 0, .25);
        mps[i].setAttribute('transform', t === 1 ? '' : 'translate(' + (v[0] * k).toFixed(1) + ',' + (v[1] * k).toFixed(1) + ') rotate(' + (v[2] * k).toFixed(1) + ',' + v[3] + ',' + v[4] + ')');
        mfs[i].classList.toggle('cheia', t === 1); nomes[i].classList.toggle('posta', t > .6);
        if (i === 0) mps[0].classList.toggle('tem-ar', t === 1);
        if (i === 3) mps[3].style.setProperty('--m', entre(q, 3.5, 3.95).toFixed(3));
      });
      motor.classList.toggle('ligado', q > 5.1 && q < PARTES - .01);
      var qual = Math.max(0, Math.min(5, Math.floor(q)));
      if (qual !== atualP) { atualP = qual; paineis.forEach(function (li, i) { li.classList.toggle('on', i === qual); li.classList.toggle('foi', i < qual); }); }
    };
    var vias = [].slice.call(document.querySelectorAll('.via')).map(function (v) {
      return { el: v, caixa: v.firstElementChild, carro: v.querySelector('.carrinho'), rodas: [].slice.call(v.querySelectorAll('.roda')), volta: v.dataset.sentido === 'esq', para: v.classList.contains('para'), t: -1 };
    });
    var andaM = function () {
      quadroM = 0; var mais = false, r = palco.getBoundingClientRect();
      alvo = r.top > 0 ? -Math.min(1, r.top / H) : Math.min(1, -r.top / (r.height - H * .5)) * PARTES; // negativo: ainda chegando na tela. O fim da saída já é com o palco solto, subindo
      if (r.top < innerHeight && r.bottom > 0 || q === null) {
        var d = alvo - q; q = q === null || Math.abs(d) < .002 ? alvo : q + d * .18; if (q !== alvo) mais = true; desenha();
      } else { q = alvo; motor.classList.remove('ligado'); }
      vias.forEach(function (v) {
        var b = v.el.getBoundingClientRect().bottom / innerHeight;
        if (b < -.2 || b > 1.3) { v.t = -1; return; }
        // entra quando a linha aparece embaixo e já saiu quando ela chega perto do topo; a última para no meio do caminho
        var a = v.para ? 1 - Math.pow(1 - entre(b, .97, .5), 2) : entre(b, .97, .16);
        v.t = v.t < 0 || Math.abs(a - v.t) < .0008 ? a : v.t + (a - v.t) * .16; if (v.t !== a) mais = true;
        var L = v.caixa.clientWidth, c = v.carro.clientWidth, x = v.para ? -c + v.t * (L * .4) : -c + v.t * (L + c);
        if (v.volta) x = L - c - x;
        v.carro.style.transform = 'translateX(' + x.toFixed(1) + 'px)' + (v.volta ? ' scaleX(-1)' : '');
        var g = (v.volta ? L - x : x) / (c / 1342 * 82) * 57.3 % 360;
        v.rodas.forEach(function (o) { o.setAttribute('transform', 'rotate(' + g.toFixed(1) + ')'); });
      });
      if (mais) pedeM();
    };
    var pedeM = function () { if (!quadroM) quadroM = requestAnimationFrame(andaM); };
    addEventListener('scroll', pedeM, { passive: true });
    addEventListener('resize', function () { medeM(); q = null; pedeM(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { medeM(); q = null; pedeM(); });
    medeM(); andaM();
  }

  // números da metodologia: enchem de preto na diagonal quando aparecem
  var passos = document.querySelector('.passos');
  if (passos && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    passos.classList.add('espera');
    var olhoP = new IntersectionObserver(function (v) {
      v.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('cheio'); olhoP.unobserve(x.target); } });
    }, { threshold: .35 });
    [].forEach.call(passos.children, function (li) { olhoP.observe(li); });
  }

  // "Quem está por trás": a frase cinza anda pra esquerda quando a página desce e volta quando sobe
  var passa = document.querySelector('.passa');
  if (passa && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var secao = passa.closest('section'), pedido = 0;
    var anda = function () {
      pedido = 0;
      var p = 1 - passa.getBoundingClientRect().top / innerHeight; // 0 entrando por baixo, 1 saindo por cima
      if (p < -.3 || p > 1.5) return;
      // entra pela direita e passa por trás da foto (no celular, por trás do texto)
      var larga = innerWidth > 860, foto = secao.querySelector('img').getBoundingClientRect(), passo = Math.min(innerWidth, 1500);
      passa.style.transform = 'translateX(' + ((larga ? foto.right : foto.left) + passo * ((larga ? .8 : .5) - p)).toFixed(1) + 'px)';
    };
    var pede = function () { if (!pedido) pedido = requestAnimationFrame(anda); };
    addEventListener('scroll', pede, { passive: true });
    addEventListener('resize', pede);
    anda();
  }

  // contador: sai de 0 e vai até o número quando a pessoa chega nele (uma vez por visita à página)
  if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.conta').forEach(function (c) {
    var ate = +c.textContent, dura = 2000, olho = new IntersectionObserver(function (v) {
      if (!v[v.length - 1].isIntersecting) return;
      olho.disconnect();
      var comeco;
      requestAnimationFrame(function passo(t) {
        comeco = comeco || t;
        var f = Math.min((t - comeco) / dura, 1);
        if (f === 1) return c.removeAttribute('data-n');
        c.setAttribute('data-n', Math.round(ate * (1 - Math.pow(1 - f, 3))));
        requestAnimationFrame(passo);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 1 });
    c.setAttribute('data-n', 0);
    olho.observe(c);
  });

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

  // títulos das soluções e do blog na home: uma palavra troca a cada 2,6 s, só com a seção na tela
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.roda-p').forEach(function (roda) {
    var pals = roda.dataset.palavras.split('|'), pal = roda.firstElementChild, ip = 0, vendo = false;
    new IntersectionObserver(function (v) { vendo = v[0].isIntersecting; }).observe(roda);
    setInterval(function () {
      if (!vendo || document.hidden) return;
      pal.classList.add('sai');
      setTimeout(function () {
        ip = (ip + 1) % pals.length; pal.textContent = pals[ip];
        pal.classList.remove('sai'); pal.classList.add('entra'); void pal.offsetWidth; pal.classList.remove('entra');
      }, 560);
    }, 2600);
  });

  document.querySelectorAll('.copiar').forEach(function (b) {
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.dataset.url).then(function () { b.textContent = 'Link copiado'; }, function () { b.textContent = b.dataset.url; });
      setTimeout(function () { b.textContent = 'Copiar link'; }, 2500);
    });
  });

  // páginas de serviço: o cartão de pesquisa limpa, digita, mostra "Pesquisando…" e o nosso anúncio em cima, e começa de novo
  [].forEach.call(document.querySelectorAll('.busca-anim'), function (ba) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { ba.classList.add('pronto'); return; }
    var txt = ba.querySelector('.ba-txt'), frase = ba.querySelector('.ba-campo').dataset.busca, mouse = ba.querySelector('.ba-mouse');
    var vivo = true, timers = [], rodando = false;
    var depois = function (ms, f) { timers.push(setTimeout(f, ms)); };
    var classe = function (c, liga) { ba.classList.toggle(c, liga); };
    var mira = function (el, dx, dy) {
      var a = ba.getBoundingClientRect(), b = el.getBoundingClientRect();
      mouse.style.setProperty('--mx', (b.left - a.left + (dx == null ? b.width / 2 : dx)) + 'px');
      mouse.style.setProperty('--my', (b.top - a.top + (dy == null ? b.height / 2 : dy)) + 'px');
    };
    var clica = function () { classe('clique', true); depois(160, function () { classe('clique', false); }); };
    var ciclo = function () {
      if (!vivo) { rodando = false; return; }
      rodando = true;
      // começa limpo: campo vazio, cartão fechado, mouse fora, embaixo à direita
      txt.textContent = ''; ['pronto', 'busca', 'sobre', 'foco', 'digita'].forEach(function (c) { classe(c, false); });
      classe('vazio', true); classe('fechado', true);
      mouse.style.transition = 'none'; mira(ba, ba.offsetWidth * .92, ba.offsetHeight + 40); mouse.offsetWidth; mouse.style.transition = '';
      classe('mexe', true);
      depois(150, function () { mira(ba.querySelector('.ba-campo'), 60, null); });
      depois(1050, function () { clica(); classe('foco', true); classe('vazio', false); classe('digita', true); });
      var t0 = 1300, passo = 48;
      frase.split('').forEach(function (ch, i) { depois(t0 + i * passo + (ch === ' ' ? 30 : 0), function () { txt.textContent = frase.slice(0, i + 1); }); });
      var fim = t0 + frase.length * passo + 250;
      depois(fim, function () { classe('digita', false); classe('fechado', false); classe('busca', true); });
      depois(fim + 1100, function () { classe('busca', false); classe('pronto', true); });
      depois(fim + 1500, function () { mira(ba.querySelector('.ba-tit'), 90, null); });
      depois(fim + 2400, function () { classe('sobre', true); });
      depois(fim + 4600, function () { classe('sobre', false); mira(ba.querySelector('.ba-x'), null, null); });
      depois(fim + 5500, function () { clica(); classe('clica-x', true); });
      depois(fim + 5700, function () { classe('clica-x', false); classe('foco', false); classe('pronto', false); classe('fechado', true); txt.textContent = ''; classe('vazio', true); });
      depois(fim + 6600, ciclo);
    };
    // só anda com o cartão na tela
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (v) {
        vivo = v[0].isIntersecting;
        if (vivo && !rodando) ciclo();
        if (!vivo) { timers.forEach(clearTimeout); timers = []; rodando = false; }
      }, { threshold: .25 }).observe(ba);
    } else ciclo();
  });

  // animações por passos das páginas de serviço: em cada tempo a caixa ganha p1, p2...; no fim volta ao começo sem animar
  [].forEach.call(document.querySelectorAll('.anim-passos'), function (ca) {
    var tempos = ca.dataset.tempos.split(',').map(Number), fim = +ca.dataset.fim, n = tempos.length;
    var qs = [].slice.call(ca.querySelectorAll('[data-q]'));
    var poe = function (k) {
      for (var i = 1; i <= n; i++) ca.classList.toggle('p' + i, i <= k);
      qs.forEach(function (e) { e.classList.toggle('on', k >= +e.dataset.q && !(e.dataset.ate && k > +e.dataset.ate)); });
    };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { poe(+ca.dataset.parado || n); return; }
    var timers = [], rodando = false;
    var ciclo = function () {
      rodando = true; ca.classList.add('sem-trans'); poe(0); ca.offsetWidth; ca.classList.remove('sem-trans');
      tempos.forEach(function (t, i) { timers.push(setTimeout(function () { poe(i + 1); }, t)); });
      timers.push(setTimeout(ciclo, fim));
    };
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (v) {
        if (v[0].isIntersecting && !rodando) ciclo();
        if (!v[0].isIntersecting) { timers.forEach(clearTimeout); timers = []; rodando = false; }
      }, { threshold: .25 }).observe(ca);
    } else ciclo();
  });
})();
