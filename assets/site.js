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
  function abreServico() { var d = location.hash.indexOf('#s-') === 0 && document.getElementById(location.hash.slice(1)); if (d) d.scrollIntoView(); }
  addEventListener('hashchange', abreServico);
  // ao atualizar a página fica tudo fechado, mesmo com o endereço de um serviço
  var nav = performance.getEntriesByType('navigation')[0];
  if (!nav || nav.type !== 'reload') abreServico();

  // passagem pro blog e pras páginas de serviço: a cortina cobre a tela, a página troca por baixo e ela sai do outro lado
  var html = document.documentElement, doBlog = /\/blog\//, doServ = /\/(servicos|motores)\/[^/]+\//, noBlog = doBlog.test(location.pathname);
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
    var saco = [], atual = titulo, naTela = true, relogio, altura, medidas = {}, largura = 0, janela = 0, comMouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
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
      if (innerWidth === largura && (!comMouse || innerHeight === janela)) return; // no celular a barra do navegador muda só a altura
      largura = innerWidth; janela = innerHeight; medidas = {}; gira.style.minHeight = ''; poe(frase, titulo);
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
          fatias.forEach(function (x) { x[0].remove(); }); arruma(); agenda(); return; // arruma: se a janela mudou no meio da falha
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
    var comecaFrases = function () {
      arruma();
      addEventListener('resize', function () { if (!gira.classList.contains('falha')) arruma(); });
      document.addEventListener('visibilitychange', function () { if (!gira.classList.contains('falha')) agenda(); });
      new IntersectionObserver(function (v) { naTela = v[0].isIntersecting; if (!gira.classList.contains('falha')) agenda(); }).observe(gira);
    };
    document.fonts && document.fonts.ready ? document.fonts.ready.then(comecaFrases) : comecaFrases();
  }

  // lente de vidro que segue o mouse por cima da logo: a grande da capa e a em pé do blog 
  // sem mouse (celular) a da capa passeia sozinha pela logo, por um caminho sorteado, com uma pausa entre os passeios
  var lupa = function (logo, palco, raioDe, outra, sozinha) { // outra: o que aparece dentro da lente, quando não é a própria logo
    var lente = document.createElement('div'), copia = (outra || logo).cloneNode(true), vidro = document.createElement('div');
    var ZOOM = 1.12, FOLGA = 24, mouse = null, dentro = false, quadro = 0, x = 0, y = 0, r = 0;
    lente.className = 'lente'; lente.setAttribute('aria-hidden', 'true'); vidro.className = 'vidro';
    copia.removeAttribute('class'); vidro.appendChild(copia);
    // na lente a logo é só contorno: a perna e a ponta da seta sem o risco da emenda entre as duas
    [].forEach.call(copia.querySelectorAll('[data-aberto]'), function (p) { p.setAttribute('d', p.getAttribute('data-aberto')); }); lente.appendChild(vidro); logo.after(lente);
    var pinta = function (l, lx, ly, viva) {
      logo.classList.toggle('furada', viva); lente.classList.toggle('viva', viva);
      logo.style.setProperty('--r', r + 'px'); logo.style.setProperty('--mx', x - lx + 'px'); logo.style.setProperty('--my', y - ly + 'px');
      lente.style.setProperty('--r', r + 'px'); lente.style.transform = 'translate(' + (x - r) + 'px,' + (y - r) + 'px)';
      copia.style.width = l.width + 'px';
      copia.style.transform = 'translate(' + (r - (x - lx) * ZOOM) + 'px,' + (r - (y - ly) * ZOOM) + 'px) scale(' + ZOOM + ')';
    };
    if (sozinha) {
      lente.classList.add('sozinha');
      // cada passeio começa num ponto sorteado e vai de sorteio em sorteio; a lente é puxada como por uma mola, então só faz curva.
      // px e py são a posição dentro das letras, de 0 a 1; vx e vy, a velocidade
      var ABRE = 700, ESPERA = 1600, FORCA = 2.5, inicio = 0, ultimo = 0, dura = 0, naVista = false, px, py, vx, vy, alvoX, alvoY;
      var sorteiaAlvo = function (de) {
        alvoX = Math.random() * .34 + (de < .5 ? .64 : .02); // sempre na outra metade: anda de verdade e mostra o carro inteiro
        alvoY = .18 + Math.random() * .64;
      };
      var passeia = function (agora) {
        if (!naVista) { quadro = 0; return; }
        if (!inicio || agora - inicio > dura + ESPERA) {
          inicio = ultimo = agora; dura = 6000 + Math.random() * 2500; vx = vy = 0;
          px = .12 + Math.random() * .76; py = .3 + Math.random() * .4; sorteiaAlvo(px);
        }
        var foi = agora - inicio, dt = Math.min(.05, (agora - ultimo) / 1000); ultimo = agora;
        if (Math.abs(alvoX - px) < .1) sorteiaAlvo(alvoX); // troca de rumo antes de chegar, pra nunca parar
        vx += ((alvoX - px) * FORCA * FORCA - 2 * FORCA * vx) * dt; vy += ((alvoY - py) * FORCA * FORCA - 2 * FORCA * vy) * dt; px += vx * dt; py += vy * dt;
        var p = palco.getBoundingClientRect(), l = logo.getBoundingClientRect(), lx = l.left - p.left, ly = l.top - p.top, vb = logo.viewBox.baseVal;
        var esc = l.width / vb.width, alto = 335 * esc, aberta = Math.max(0, Math.min(1, Math.min(foi, dura - foi) / ABRE)); // abre no começo e fecha no fim
        r = raioDe(alto) * aberta * aberta * (3 - 2 * aberta);
        x = lx + l.width * px; y = ly + (20 - vb.y) * esc + alto * py; // a caixa do desenho tem sobra em cima: conta só as letras (y de 20 a 355)
        pinta(l, lx, ly, r > 1); quadro = requestAnimationFrame(passeia);
      };
      new IntersectionObserver(function (e) { // só gasta bateria enquanto a logo está na tela
        naVista = e[e.length - 1].isIntersecting; if (naVista && !quadro) { inicio = 0; quadro = requestAnimationFrame(passeia); }
      }, { threshold: .2 }).observe(logo);
      return;
    }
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
      palco.classList.toggle('lupa', dentro); pinta(l, lx, ly, viva);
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
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var temMouse = matchMedia('(hover:hover) and (pointer:fine)').matches, grande = document.querySelector('.hero-marca'), coluna = document.querySelector('.blog-marca');
    if (grande) {
      // na capa quem aparece dentro da lente é o Fórmula 1 visto de cima, bico pra direita, do mesmo tamanho da logo e no lugar dela
      var carro = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), foto = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      carro.setAttribute('viewBox', grande.getAttribute('viewBox')); carro.appendChild(foto);
      [['x', 20], ['y', 20], ['width', 954], ['height', 335], ['href', 'assets/img/carro-deitado' + (temMouse ? '' : '-cel') + '.webp']].forEach(function (a) { foto.setAttribute(a[0], a[1]); });
      if (temMouse) lupa(grande, grande.closest('.hero'), function (l) { return Math.max(70, Math.min(190, l.height * .48)); }, carro);
      else if (window.IntersectionObserver && !(navigator.connection && navigator.connection.saveData)) {
        // celular: espera a página carregar, a logo se montar e a foto do carro chegar
        var comecaLupa = function () {
          var pronta = new Image(), vai = function () { lupa(grande, grande.closest('.hero'), function (alto) { return Math.max(34, Math.min(120, alto * .64)); }, carro, true); };
          pronta.onload = function () { setTimeout(vai, 1200); }; pronta.src = 'assets/img/carro-deitado-cel.webp';
        };
        if (document.readyState === 'complete') comecaLupa(); else addEventListener('load', comecaLupa);
      }
    }
    if (temMouse && coluna && coluna.getBoundingClientRect().width) lupa(coluna, coluna.closest('.blog-grade'), function (l) { return Math.max(46, l.width * .62); }, coluna.querySelector('.blog-nm')); // o carro fura e a NM aparece dentro
  }

  // a logo em pedaços: a peça solta no fim de cada parte se afasta conforme a página rola (--p de 0 a 1)
  var pecas = [].slice.call(document.querySelectorAll('.corte'));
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

  // Motor de Aquisição: o palco gruda na tela e a rolagem passa os quadros da montagem do motor e do carro.
  // Os quadros são gravados no PC (carro3d/render.py) e vêm num arquivo só: assets/carro-pc.nsv ou carro-cel.nsv, em blocos
  // de vídeo (12 quadros) que abrem sozinhos. Navegador sem VideoDecoder usa o .bin, com menos quadros e em fotos.
  // Depois o carrinho segue pelas linhas entre as seções (.via). Tudo anda pra trás quando a página sobe.
  // Sem script, com movimento reduzido ou economia de dados fica a versão parada: os textos e a foto do carro pronto.
  var motor = document.querySelector('.motor'), endereco = document.currentScript ? document.currentScript.src : 'assets/site.js';
  if (motor && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    document.body.classList.add('anda');
    var palco = motor.querySelector('.motor-palco'), fixo = motor.querySelector('.motor-fixo'), lista = motor.querySelector('.motor-pecas'), tela = motor.querySelector('.motor-tela');
    var paineis = [].slice.call(lista.children);
    var PARTES = 8.6, W, H, q = null, alvo = 0, quadroM = 0, atualP = -1, lapis = tela.getContext('2d');
    var vivo = !!(window.createImageBitmap && window.ReadableStream && window.fetch) && !(navigator.connection && navigator.connection.saveData);
    var filme = null, blobs = [], prontas = {}, abrindo = {}, noAr = -1, formato = innerWidth > 860 ? 'pc' : 'cel';
    var filmado = false, B = 1, rumo = 1, dec = null, quem = '', criando = [], falhas = 0, veloz = 0, hora = 0; // B: quadros por bloco (1 nas fotos)
    var ocupado = false, desde = 0, vez = 0, chegou = 0, tentou = 0, corta = null, comecou = 0, tempo = [60, 35, 12]; // tempo: ms que esta máquina leva pra abrir um bloco em cada nível (ver abre), medido enquanto roda
    // copia: guarda o quadro como foto. É preciso pela placa de vídeo, que só empresta uns poucos, e no Safari por garantia. Sem copiar gasta um terço da memória e não segura a tela.
    // Copiando, cada quadro pesa na tela: aí o normal é o nível 1 (metade dos quadros)
    var copia = true, safari = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent);
    var entre = function (x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); };
    var largaIm = function (k) { if (prontas[k].close) prontas[k].close(); delete prontas[k]; };
    var guarda = function (i, im) { if (prontas[i]) largaIm(i); prontas[i] = im; pedeM(); };
    // abre um bloco: uma foto, ou os quadros de vídeo dele (um bloco por vez, o decodificador é um só). Devolve se começou a abrir.
    // nivel 0 = todos os quadros, 1 = pula os ímpares (nenhum outro depende deles), 2 = só o primeiro
    var abreBloco = function (b, nivel) {
      if (abrindo[b] || !blobs[b] || (filmado && ocupado)) return false;
      var vai = (filme.vai || [0]).slice(0, filmado ? blobs[b].length : 1).filter(function (k) { return !nivel || !k || nivel === 1 && (k % 2 === 0 || k === B - 1); });
      if (vai.every(function (k) { return prontas[b * B + k]; })) return false;
      abrindo[b] = true;
      if (!filmado) { createImageBitmap(blobs[b]).then(function (im) { delete abrindo[b]; guarda(b, im); }, function () { delete abrindo[b]; }); return true; }
      ocupado = true; desde = performance.now(); var minha = ++vez, caiu = function () { if (minha === vez) tropeca(); }; // vez: ignora resposta atrasada de um decodificador já trocado
      try {
        if (!dec || dec.state === 'closed') {
          dec = new VideoDecoder({
            output: function (f) {
              var i = f.timestamp;
              if (!copia) return guarda(i, f);
              criando.push(createImageBitmap(f).catch(function () { var c = document.createElement('canvas'); c.width = filme.w; c.height = filme.h; c.getContext('2d').drawImage(f, 0, 0); return c; })
                .then(function (im) { f.close(); guarda(i, im); }));
            }, error: function () { } // o flush abaixo também falha e cuida disso
          });
          // optimizeForLatency só na placa: no processador ele usa uma linha só e cada quadro demora quase o dobro
          dec.configure({ codec: filme.codec, codedWidth: filme.w, codedHeight: filme.h, hardwareAcceleration: quem, optimizeForLatency: copia });
        }
        var ini = performance.now();
        vai.forEach(function (k) { dec.decode(new EncodedVideoChunk({ type: k ? 'delta' : 'key', timestamp: b * B + k, data: blobs[b][filme.vai.indexOf(k)] })); });
        dec.flush().then(function () { return Promise.all(criando.splice(0)); }).then(function () {
          if (minha !== vez) return;
          // um engasgo isolado conta no máximo o dobro, e os níveis de cima vão sendo perdoados pra voltarem a ser tentados
          tempo[nivel] += (Math.min(tempo[nivel] * 2, performance.now() - ini) - tempo[nivel]) * .2;
          for (var k = 0; k < nivel; k++) tempo[k] *= .98;
          falhas = 0; ocupado = false; delete abrindo[b]; if (!copia) escolhe(); pedeM(); // copiando, espera a próxima tela pra respirar
        }, caiu);
      } catch (e) { caiu(); }
      return true;
    };
    var qualQuadro = function () { return Math.max(0, Math.min(filme.n - 1, Math.round((q - filme.q0) / (filme.q1 - filme.q0) * (filme.n - 1)))); };
    // o que abrir agora: onde a pessoa está, depois pra onde ela vai, por último o que ficou pra trás.
    // Rolando mais rápido do que a máquina abre, pula quadros: a imagem acompanha em vez de ficar parada
    var escolhe = function () {
      if (!filme || (filmado && ocupado)) return;
      var b = Math.floor(qualQuadro() / B), nb = Math.ceil(filme.n / B), d;
      var porS = Math.abs(veloz) * (filme.n - 1) / (filme.q1 - filme.q0) / B, nivel = copia ? 1 : 0; while (nivel < 2 && porS * tempo[nivel] > (copia ? 1300 : 800)) nivel++; // copiando, pular quadro cedo demais aparece mais do que o atraso // porS: blocos que passam por segundo
      if (!filmado) for (d = 0; d <= 7; d++) { abreBloco(b + d * rumo, 0); abreBloco(b - d * rumo, 0); }
      else if (nivel === 2) { for (d = 0; d < 5; d++) if (abreBloco(b + d * rumo, 2)) return; }
      else if (abreBloco(b, nivel) || abreBloco(b + rumo, nivel) || abreBloco(b + 2 * rumo, nivel) || nivel < 2 && abreBloco(b - rumo, nivel)) return;
      if (!blobs[b]) for (d = 1; d < nb; d++) { if (blobs[b - d]) { abreBloco(b - d, 2); break; } if (blobs[b + d]) { abreBloco(b + d, 2); break; } }
    };
    // o navegador pode fechar o decodificador de uma aba parada: abre outro. Se não abrir em 3 tentativas, vai de fotos
    var tropeca = function () {
      vez++;
      abrindo = {}; criando = []; ocupado = false; try { dec.close(); } catch (e) { } dec = null;
      if (++falhas < 3) return pedeM();
      if (!filmado) return;
      filmado = false; filme = null; blobs = []; noAr = -1; Object.keys(prontas).forEach(largaIm); baixa();
    };
    var pinta = function () {
      if (!filme) return;
      var i = qualQuadro();
      if (alvo !== q) rumo = alvo > q ? 1 : -1;
      var d, k, perto = -1, b = Math.floor(i / B); // perto: o mais próximo que já abriu
      for (d = 0; d < filme.n && perto < 0; d++) { if (prontas[i - d]) perto = i - d; else if (prontas[i + d]) perto = i + d; }
      // guarda abertos só os quadros perto de onde a pessoa está, com folga pro lado em que ela vai; os outros ficam comprimidos
      for (k in prontas) { d = (Math.floor(k / B) - b) * rumo; if (filmado ? d < -1 || d > (k % B ? 2 : 5) : Math.abs(d) > 10) if (+k !== perto && (k % B || blobs[b])) largaIm(k); }
      escolhe();
      if (perto < 0 || perto === noAr) return;
      noAr = perto; lapis.drawImage(prontas[perto], 0, 0, tela.width, tela.height); motor.classList.add('pronto'); motor.classList.remove('espera');
    };
    // sem o filme, os textos continuam andando em cima da foto do carro (.espera): nunca fica a tela preta
    var desiste = function () { if (filme && noAr >= 0) return; filme = null; motor.classList.remove('pronto'); motor.classList.add('espera'); };
    // a internet ou o decodificador podem travar sem dar erro: confere a cada segundo, troca o que travou e, enquanto isso, mostra a foto
    var vigia = function () {
      if (document.hidden) { chegou = desde = performance.now(); return; }
      var agora = performance.now();
      if (noAr < 0 && agora - comecou > 1800) motor.classList.add('espera');
      if (filmado && ocupado && agora - desde > 5000) tropeca();
      if (corta && agora - chegou > 7000) corta.abort();
    };
    var baixa = function () {
      var freio = corta = window.AbortController ? new AbortController() : null; chegou = performance.now();
      fetch(endereco.replace(/site\.js.*/, 'carro-' + formato + (filmado ? '.nsv' : '.bin')) + (endereco.split('?')[1] ? '?' + endereco.split('?')[1] : ''), freio ? { signal: freio.signal } : {}).then(function (r) {
        if (!r.ok || !r.body) throw 0;
        // lê conforme chega: o arquivo começa pelos quadros espaçados, então dá pra rolar bem antes do fim
        var le = r.body.getReader(), junto = new Uint8Array(0), n = 0, cab = null; // cab: o cabeçalho deste pedido; numa segunda tentativa o filme já existe
        return (function mais() {
          return le.read().then(function (x) {
            if (freio !== corta) return; // já tem outro pedido no lugar deste
            chegou = performance.now();
            if (x.value) { var novo = new Uint8Array(junto.length + x.value.length); novo.set(junto); novo.set(x.value, junto.length); junto = novo; }
            if (!cab && junto.length > 4) {
              var t = new DataView(junto.buffer, junto.byteOffset).getUint32(0, true);
              if (junto.length >= 4 + t) { cab = JSON.parse(new TextDecoder().decode(junto.subarray(4, 4 + t))); junto = junto.slice(4 + t); if (!filme) { filme = cab; B = filme.bloco || 1; tela.width = filme.w; tela.height = filme.h; motor.dataset.modo = filmado ? 'video' : 'fotos'; medeM(); } }
            }
            var ini = 0, soma = function (a, b) { return a + b; };
            while (cab && n < cab.ordem.length) {
              var tam = [].concat(cab.tam[n]); if (junto.length - ini < tam.reduce(soma)) break;
              var partes = tam.map(function (z) { ini += z; return junto.slice(ini - z, ini); });
              blobs[cab.ordem[n]] = filmado ? partes : new Blob(partes, { type: 'image/webp' }); n++;
            }
            if (ini) { junto = junto.slice(ini); pedeM(); }
            if (!x.done) return mais();
            corta = null; if (!cab || n < cab.ordem.length) throw 0; // veio pela metade
          });
        })();
      }).catch(function () { // tenta de novo duas vezes, com um respiro; a última pelo arquivo de fotos se nada apareceu
        if (freio !== corta && corta) return;
        corta = null; if (++tentou > 2) return desiste();
        if (tentou === 2 && noAr < 0 && filmado) { vez++; filmado = false; ocupado = false; abrindo = {}; filme = null; blobs = []; }
        setTimeout(baixa, 1200 * tentou);
      });
    };
    if (vivo) {
      motor.classList.add('vivo');
      // só baixa quando a pessoa começa a rolar (ou depois de 3 s parada), pra não disputar com a abertura da página
      var comeca = function () { if (!comeca.foi) { comeca.foi = true; comecou = performance.now(); setInterval(vigia, 1000); ['scroll', 'touchstart', 'wheel', 'keydown'].forEach(function (e) { removeEventListener(e, comeca); });
        if (!window.VideoDecoder) return baixa();
        // pelo processador primeiro: pela placa de vídeo cada bloco segurava a tela por uns 50 ms
        var testa = function (jeito) {
          return Promise.race([new Promise(function (r) { setTimeout(r, 2500, {}); }), VideoDecoder.isConfigSupported({ codec: 'avc1.64002a', codedWidth: 1440, codedHeight: 860, hardwareAcceleration: jeito })]).then(function (x) { if (x.supported) { filmado = true; quem = jeito; copia = safari || jeito !== 'prefer-software'; } }, function () { });
        };
        testa('prefer-software').then(function () { return filmado || testa('no-preference'); }).then(baixa);
      } };
      ['scroll', 'touchstart', 'wheel', 'keydown'].forEach(function (e) { addEventListener(e, comeca, { passive: true }); });
      // a placa de vídeo pode apagar a tela sozinha (PC pesado, aba parada): desenha de novo
      tela.addEventListener('contextrestored', function () { noAr = -1; pedeM(); });
      if (scrollY > 40) comeca(); else addEventListener('load', function () { setTimeout(comeca, 3000); });
    }
    var medeM = function () {
      W = fixo.clientWidth; H = fixo.clientHeight; if (!filme) return;
      var topo = lista.getBoundingClientRect().bottom - fixo.getBoundingClientRect().top; fixo.style.setProperty('--topo', topo.toFixed(0) + 'px');
      var p = filme.w / filme.h, alto = formato === 'pc' ? Math.min(H, W * 1.3 / p) : Math.min(H - topo + 34, W * 1.22 / p), largo = alto * p;
      // computador: encostado na direita. Celular: embaixo do texto, no meio
      if (formato === 'pc' && largo < W * .8) { largo = W * .8; alto = largo / p; }
      if (formato === 'cel' && largo < W && W < 600) { largo = W; alto = W / p; }
      tela.style.width = largo.toFixed(1) + 'px'; tela.style.height = alto.toFixed(1) + 'px';
      tela.classList.toggle('solta', formato === 'cel' && largo < W - 1); // tablet: some nas laterais
      tela.style.left = (formato === 'pc' ? W - largo : (W - largo) / 2).toFixed(1) + 'px';
      tela.style.top = (formato === 'pc' ? (H - alto) * .5 : topo - 34 + Math.max(0, H - topo + 34 - alto) * .5).toFixed(1) + 'px';
    };
    var desenha = function () {
      pinta();
      var qual = Math.max(0, Math.min(5, Math.floor(q)));
      if (qual !== atualP) { atualP = qual; paineis.forEach(function (li, i) { li.classList.toggle('on', i === qual); li.classList.toggle('foi', i < qual); }); }
    };
    var vias = [].slice.call(document.querySelectorAll('.via')).map(function (v) {
      return { el: v, caixa: v.firstElementChild, carro: v.querySelector('.carrinho'), rodas: [].slice.call(v.querySelectorAll('.roda')), volta: v.dataset.sentido === 'esq', para: v.classList.contains('para'), t: -1 };
    });
    var andaM = function () {
      quadroM = 0; var mais = false, r = palco.getBoundingClientRect();
      alvo = r.top > 0 ? -Math.min(1, r.top / H) : Math.min(1, -r.top / (r.height - H * .5)) * PARTES; // negativo: ainda chegando na tela. O fim da saída já é com o palco solto, subindo
      if (vivo && (r.top < innerHeight * 1.5 && r.bottom > 0 || q === null)) {
        // segue a rolagem como uma mola sem balanço: acelera e freia com peso, igual em monitor de 60 ou de 144 Hz
        var agora = performance.now(), dt = Math.min(.05, Math.max(.001, (agora - hora) / 1000)), x = q - alvo, MOLA = 10, e = Math.exp(-MOLA * dt), v = (veloz + MOLA * x) * dt; hora = agora;
        if (q === null || Math.abs(x) < .002 && Math.abs(veloz) < .02) { q = alvo; veloz = 0; } else { q = alvo + (x + v) * e; veloz = (veloz - MOLA * v) * e; mais = true; }
        desenha();
      } else { q = alvo; veloz = 0; }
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

  // serviços: os quadros entram em Z, um atrás do outro
  var grade = document.querySelector('.servs');
  if (grade && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion:reduce)').matches && grade.getBoundingClientRect().top > innerHeight) {
    grade.classList.add('espera');
    var olhoS = new IntersectionObserver(function (v) {
      if (!v[0].isIntersecting) return;
      olhoS.disconnect(); grade.classList.add('cheio'); requestAnimationFrame(function () { grade.classList.remove('espera'); });
      setTimeout(function () { grade.classList.remove('cheio'); }, 1800); // devolve as transições do mouse
    }, { rootMargin: '0px 0px -18% 0px' });
    olhoS.observe(grade);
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

  var campoQ = document.getElementById('q');
  if (campoQ) {
    var itens = [].slice.call(document.querySelectorAll('[data-busca]')), aviso = document.getElementById('achados');
    var limpo = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var filtra = function () {
      var t = limpo(campoQ.value.trim()), k = 0;
      itens.forEach(function (i) { var ok = !t || limpo(i.dataset.busca).indexOf(t) >= 0; i.hidden = !ok; if (ok) k++; });
      document.body.classList.toggle('buscando', !!t);
      aviso.hidden = !t;
      aviso.textContent = k ? k + (k > 1 ? ' artigos com ' : ' artigo com ') + '“' + campoQ.value.trim() + '”' : 'Nenhum artigo com “' + campoQ.value.trim() + '”. Tente uma palavra mais curta.';
    };
    campoQ.value = new URLSearchParams(location.search).get('q') || '';
    campoQ.form.addEventListener('submit', function (e) { e.preventDefault(); filtra(); });
    campoQ.addEventListener('input', filtra);
    filtra();
  }

  // títulos das soluções e do blog na home: uma palavra troca a cada 2,6 s, só com a seção na tela
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.roda-p').forEach(function (roda) {
    var pals = roda.dataset.palavras.split('|'), pal = roda.firstElementChild, ip = 0, relogio;
    // a contagem só começa quando o título entra na tela, pra primeira frase ficar o tempo inteiro
    new IntersectionObserver(function (v) {
      clearInterval(relogio);
      if (v[v.length - 1].isIntersecting) relogio = setInterval(troca, 2600);
    }, { rootMargin: '0px 0px -12% 0px' }).observe(roda);
    function troca() {
      if (document.hidden) return;
      pal.classList.add('sai');
      setTimeout(function () {
        ip = (ip + 1) % pals.length; pal.textContent = pals[ip];
        pal.classList.remove('sai'); pal.classList.add('entra'); void pal.offsetWidth; pal.classList.remove('entra');
      }, 560);
    }
  });

  document.querySelectorAll('.copiar').forEach(function (b) {
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.dataset.url).then(function () { b.textContent = 'Link copiado'; }, function () { b.textContent = b.dataset.url; });
      setTimeout(function () { b.textContent = 'Copiar link'; }, 2500);
    });
  });

  // pop-up do diagnóstico: na home abre depois da dobra dos serviços, na página de serviço depois de 10 s,
  // no blog e no artigo logo depois de entrar. Uma vez por visita em cada lugar (home e serviço contam juntos: data-onde).
  // Quem já clicou pro nosso WhatsApp não vê mais. Endereço terminado em #diagnostico abre na hora.
  var pop = document.getElementById('pop');
  if (pop && pop.showModal) {
    var popVistos = '', lePop = function () { try { popVistos = sessionStorage.getItem('pop') || popVistos; } catch (x) {} return popVistos.split(','); };
    var jaViu = function () { var v = lePop(); return v.indexOf('zap') >= 0 || v.indexOf(pop.dataset.onde) >= 0; };
    var marcaPop = function (o) { popVistos = lePop().concat(o).join(','); try { sessionStorage.setItem('pop', popVistos); } catch (x) {} };
    var abrePop = function (forca) {
      if (pop.open || (!forca && jaViu())) return;
      // espera se a aba está escondida, o menu está aberto ou a página está trocando
      if (document.hidden || document.body.classList.contains('menu-aberto') || html.classList.contains('cobre')) { setTimeout(abrePop, 1500, forca); return; }
      marcaPop(pop.dataset.onde); var im = pop.querySelector('img'), mostra = function () { if (!pop.open) { pop.showModal(); pop.focus(); } };
      im.loading = 'eager'; Promise.race([im.decode(), new Promise(function (ok) { setTimeout(ok, 1500); })]).then(mostra, mostra);
    };
    document.addEventListener('click', function (e) { if (e.target.closest('a[href*="wa.me/5"]')) { marcaPop('zap'); if (pop.open) pop.close(); } });
    pop.querySelector('.pop-x').addEventListener('click', function () { pop.close(); });
    pop.addEventListener('mousedown', function (e) { // clique fora da caixa fecha
      var c = pop.getBoundingClientRect();
      if (e.target === pop && (e.clientX < c.left || e.clientX > c.right || e.clientY < c.top || e.clientY > c.bottom)) pop.close();
    });
    if (location.hash === '#diagnostico') abrePop(true);
    else if (!jaViu()) {
      var dobra = document.getElementById('servicos'), paraPop;
      if (dobra) { // home: os serviços já passaram e a rolagem parou (não corta quem está indo pra outra parte pelo menu)
        var olhaDobra = function () {
          clearTimeout(paraPop);
          if (dobra.getBoundingClientRect().bottom < innerHeight * .35) paraPop = setTimeout(function () { removeEventListener('scroll', olhaDobra); abrePop(); }, 350);
        };
        addEventListener('scroll', olhaDobra, { passive: true });
      } else setTimeout(abrePop, pop.dataset.onde === 'home' ? 10000 : 2000);
    }
    addEventListener('hashchange', function () { if (location.hash === '#diagnostico') abrePop(true); });
  }

  // cookies: nada do Google ou da Meta carrega antes do Aceitar. A escolha vale 12 meses e volta a perguntar se entrar ferramenta nova.
  // Os códigos vêm do config.json (data-* da caixa). Fora do endereço oficial (prévia) a caixa funciona, mas nenhuma ferramenta é chamada.
  // Fica numa função própria: os nomes daqui não podem apagar os do resto do arquivo (já aconteceu com `lista` e `poe`).
  (function () {
    var ck = document.getElementById('ck');
    if (!ck) return;
    var ids = ck.dataset, lista = [ids.ga4, ids.googleAds, ids.meta].filter(Boolean).join(','), ligado = false, voltaPra = null;
    var oficial = /^(www\.)?nscmarketing\.com\.br$/.test(location.hostname);
    var escolha = function () {
      try { var c = JSON.parse(localStorage.getItem('cookies')); return c && c.lista === lista && Date.now() - c.quando < 31536e6 ? c.resposta : ''; } catch (x) { return ''; }
    };
    var poe = function (src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
    var liga = function () {
      if (ligado || !oficial) return;
      ligado = true;
      var g = ids.ga4 || ids.googleAds;
      if (g) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { dataLayer.push(arguments); };
        var ads = ids.googleAds ? 'granted' : 'denied';
        gtag('consent', 'default', { analytics_storage: ids.ga4 ? 'granted' : 'denied', ad_storage: ads, ad_user_data: ads, ad_personalization: ads });
        gtag('js', new Date());
        if (ids.ga4) gtag('config', ids.ga4);
        if (ids.googleAds) gtag('config', ids.googleAds);
        poe('https://www.googletagmanager.com/gtag/js?id=' + g);
      }
      if (ids.meta && !window.fbq) {
        var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
        window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
        poe('https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', ids.meta); fbq('track', 'PageView');
      }
    };
    var apaga = function () { // recusou depois de aceitar: tira os cookies das ferramentas, no endereço e no domínio inteiro
      var dom = location.hostname.replace(/^www\./, '');
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (/^(_ga|_gid|_gcl|_fbp|_fbc)/.test(n)) ['', ';domain=' + dom, ';domain=.' + dom].forEach(function (d) { document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d; });
      });
    };
    var medeCk = function () { document.body.style.setProperty('--ck', ck.offsetHeight + 'px'); };
    var mostraCk = function (on) { ck.hidden = !on; document.body.classList.toggle('com-ck', on); if (on) medeCk(); };
    addEventListener('resize', function () { if (!ck.hidden) medeCk(); });
    ck.addEventListener('click', function (e) {
      var r = e.target.dataset.ck;
      if (!r) return;
      try { localStorage.setItem('cookies', JSON.stringify({ resposta: r, quando: Date.now(), lista: lista })); } catch (x) {}
      mostraCk(false);
      if (voltaPra) { voltaPra.focus({ preventScroll: true }); voltaPra = null; }
      if (r === 'sim') liga();
      else { apaga(); if (ligado) location.reload(); }
    });
    document.querySelector('.ck-abre').addEventListener('click', function (e) { voltaPra = e.currentTarget; mostraCk(true); ck.querySelector('button').focus(); });
    // clique pro nosso WhatsApp, com o lugar de onde saiu; sem aceite não registra nada
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="wa.me/5"]');
      if (!a || !ligado) return;
      var onde = a.closest('.pop') ? 'pop-up' : a.classList.contains('zap') ? 'botao flutuante' : a.closest('.topo') ? 'topo' : a.closest('.rodape') ? 'rodape' : 'pagina';
      if (window.gtag) gtag('event', 'clique_whatsapp', { lugar: onde });
      if (window.fbq) fbq('track', 'Contact', { lugar: onde });
    }, true);
    if (escolha() === 'sim') liga(); else if (!escolha()) mostraCk(true);
  })();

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
