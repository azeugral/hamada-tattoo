/* Hero do Hamada: nome gigante em cima, o retrato do Ozzy (melhor retrato da Go Make Fest 2025) embaixo.
   Ao rolar, a câmera entra no rosto até o sombreado ocupar a tela, e a frase dele aparece no fim.
   Fluidez: a foto é desenhada num canvas do tamanho da tela (custo igual em qualquer zoom, sem
   re-rasterizar a imagem grande a cada degrau), o progresso segue a rolagem com inércia,
   nada lê layout durante a animação e o laço dorme quando a cena para. */
(function () {
  var h = document.querySelector('.hz'); if (!h) return;
  var pin = h.querySelector('.hz-pin'), peca = h.querySelector('.hz-peca'), nome = h.querySelector('.hz-nome');
  var somem = [].slice.call(h.querySelectorAll('.hz-some')), fim = h.querySelector('.hz-fim'), vin = h.querySelector('.hz-vin');
  var img = peca.querySelector('img');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { h.classList.add('parado'); return; }
  var F = { x: .47, y: .33 };
  var topo = 0, total = 1, vw = 0, vh = 0, dpr = 1, base = null, alvo = 0, atual = 0, rodando = false, ultP = -1;
  var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), grande = null, pequena = null;
  cv.className = 'hz-cv'; cv.setAttribute('aria-hidden', 'true');
  function lim(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function suave(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function medir() {
    peca.style.transform = '';
    var r = peca.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    base = { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height };
    topo = h.getBoundingClientRect().top + scrollY;
    vw = pin.offsetWidth; vh = pin.offsetHeight; total = Math.max(1, h.offsetHeight - vh);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    alvo = atual = lim((scrollY - topo) / total); ultP = -1; aplica(atual);
  }
  function aplica(p) {
    if (!base || Math.abs(p - ultP) < .0003) return; ultP = p;
    var e = suave(lim(p / .82));
    var S = Math.max(vw / base.w, vh / base.h) * 1.55, s = 1 + (S - 1) * e;
    var ox = base.w * F.x, oy = base.h * F.y;
    var tx = (vw / 2 - base.x - ox) * e, ty = (vh * .5 - base.y - oy) * e;
    /* a moldura (sombra) acompanha por transform; a foto vai pro canvas */
    peca.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + s.toFixed(4) + ')';
    peca.classList.toggle('zoom', e > .02);
    if (grande) {
      var dx = base.x + ox * (1 - s) + tx, dy = base.y + oy * (1 - s) + ty, dw = base.w * s, dh = base.h * s;
      var fonte = (dw * dpr < pequena.width * 1.05) ? pequena : grande;
      /* recorta só o pedaço da foto que aparece na tela */
      var kx = fonte.width / dw, ky = fonte.height / dh;
      var vx0 = Math.max(0, -dx), vy0 = Math.max(0, -dy), vx1 = Math.min(dw, vw - dx), vy1 = Math.min(dh, vh - dy);
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (vx1 > vx0 && vy1 > vy0) {
        ctx.drawImage(fonte, vx0 * kx, vy0 * ky, (vx1 - vx0) * kx, (vy1 - vy0) * ky,
          (dx + vx0) * dpr, (dy + vy0) * dpr, (vx1 - vx0) * dpr, (vy1 - vy0) * dpr);
      }
    }
    nome.style.transform = 'translate3d(0,' + (-p * vh * .22).toFixed(1) + 'px,0)';
    nome.style.opacity = lim(1 - p * 2.4).toFixed(3);
    var so = lim(1 - p * 5);
    for (var k = 0; k < somem.length; k++) { somem[k].style.opacity = so.toFixed(3); somem[k].style.visibility = so === 0 ? 'hidden' : ''; }
    vin.style.opacity = lim(e * 1.1).toFixed(3);
    var f = lim((p - .62) / .22);
    fim.style.opacity = f.toFixed(3);
    fim.style.transform = 'translate3d(0,' + ((1 - f) * 14).toFixed(1) + 'px,0)';
    fim.style.visibility = f === 0 ? 'hidden' : '';
  }
  function laco() {
    var d = alvo - atual;
    atual = Math.abs(d) < .0004 ? alvo : atual + d * .14;
    aplica(atual);
    if (atual !== alvo) requestAnimationFrame(laco); else rodando = false;
  }
  function rolou() {
    alvo = lim((scrollY - topo) / total);
    if (!rodando && alvo !== atual) { rodando = true; requestAnimationFrame(laco); }
  }
  addEventListener('scroll', rolou, { passive: true });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(medir, 120); });
  medir();
  /* carrega as duas versões já decodificadas; enquanto isso, a <img> normal fica visível */
  function bitmap(src) {
    return fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
      return window.createImageBitmap ? createImageBitmap(b) : new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.src = URL.createObjectURL(b); });
    });
  }
  Promise.all([bitmap('img/hero/ozzy-m.webp'), bitmap('img/hero/ozzy.webp')]).then(function (bs) {
    pequena = bs[0]; grande = bs[1];
    pin.insertBefore(cv, vin); h.classList.add('cv-ok'); ultP = -1; aplica(atual);
  }).catch(function () {});
})();
