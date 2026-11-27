(function () {
  var d = document;

  /* ---------- hero: a peça do quadro troca a cada 4,3 s com uma cortina de baixo para cima ---------- */
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tela = d.getElementById('tela'), quadros = [].slice.call(tela.querySelectorAll('img')), leg = d.getElementById('hero-peca'), qi = 0;
  quadros.forEach(function (q) { q.decode && q.decode().catch(function () {}); });
  function troca() {
    if (d.hidden) return;
    var velha = quadros[qi]; qi = (qi + 1) % quadros.length; var nova = quadros[qi];
    nova.classList.add('entra'); leg.classList.add('muda');
    setTimeout(function () { leg.textContent = nova.dataset.leg; leg.classList.remove('muda'); }, 450);
    setTimeout(function () { velha.classList.remove('on'); nova.classList.remove('entra'); nova.classList.add('on'); }, 1150);
  }
  function legenda(img) { leg.classList.add('muda'); setTimeout(function () { leg.textContent = img.dataset.leg; leg.classList.remove('muda'); }, 450); }
  /* tinta do Veríssimo (WebGL); sem WebGL, cai na cortina */
  if (!reduz && !(window.tinta && window.tinta(tela, legenda))) setInterval(troca, 4300);

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30 || !gav.hidden); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); d.body.style.overflow = a ? 'hidden' : ''; rolar(); }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2;
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio;
      e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms';
      e.target.classList.add('vis'); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis):not(.sai)').forEach(function (el) { io.observe(el); }); }

  /* ---------- trabalhos ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = 24, limite = passoN;
  PECAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.l);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.l + ', tatuagem de ' + d.body.dataset.nome + '" width="720" height="900" draggable="false"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || PECAS[el.dataset.i].t === filtro; }); }
  function aplicar() {
    var vs = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    vs.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = vs.length <= limite;
    observar();
  }
  aplicar();
  d.querySelectorAll('.filtros button').forEach(function (b) {
    b.addEventListener('click', function () {
      d.querySelectorAll('.filtros button').forEach(function (x) { x.classList.toggle('on', x === b); });
      filtro = b.dataset.f; limite = passoN; aplicar();
      itens.forEach(function (el) { if (!el.classList.contains('sai')) el.classList.add('vis'); });
    });
  });
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* ---------- formulário ---------- */
  var form = d.getElementById('form'), erro = d.getElementById('erro');
  var ESTILOS = window.ESTILOS || {};
  function marcaServico() {}

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), atualLb = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); atualLb = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = PECAS[lista[atualLb]]; d.getElementById('lbTit').textContent = p.l; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.l + ', tatuagem de ' + d.body.dataset.nome; }
  function passo(n) { atualLb = (atualLb + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  d.getElementById('lbQuero').onclick = function () {
    var p = PECAS[lista[atualLb]];
    d.getElementById('ideia').value = 'Quero uma peça como esta do portfólio: ' + p.l + '.';
    var r = form.querySelector('input[name="estilo"][value="' + ESTILOS[p.t] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* ---------- pedido pelo WhatsApp ---------- */
  var WA = d.body.dataset.wa, QUEM = d.body.dataset.quem;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nomeC = (f.get('nome') || '').trim();
    if (!nomeC) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, ' + QUEM + '! Sou *' + nomeC + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'), '*Cobertura:* ' + f.get('cob'),
      '*Local do corpo:* ' + ((f.get('local') || '').trim() || 'a definir'), '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var ideia = (f.get('ideia') || '').trim();
    if (ideia) l.push('', '*Ideia:* ' + ideia);
    l.push('', 'Vou mandar a referência e a foto do local aqui na conversa.', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join(String.fromCharCode(10))), '_blank', 'noopener');
  });
})();
