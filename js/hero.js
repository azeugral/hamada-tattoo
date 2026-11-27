/* Hero do Hamada: nome gigante em cima, o retrato do Ozzy (melhor retrato da Go Make Fest 2025) embaixo.
   Ao rolar, a câmera entra no rosto até o sombreado ocupar a tela, e a frase dele aparece no fim. */
(function () {
  var h = document.querySelector('.hz'); if (!h) return;
  var pin = h.querySelector('.hz-pin'), peca = h.querySelector('.hz-peca'), nome = h.querySelector('.hz-nome');
  var somem = [].slice.call(h.querySelectorAll('.hz-some')), fim = h.querySelector('.hz-fim'), vin = h.querySelector('.hz-vin');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { h.classList.add('parado'); return; }
  var F = { x: .47, y: .33 }, base = null, pedido = false;
  function medir() {
    peca.style.transform = '';
    var r = peca.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    base = { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height };
    quadro();
  }
  function suave(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function lim(x) { return Math.min(1, Math.max(0, x)); }
  function quadro() {
    pedido = false; if (!base) return;
    var total = h.offsetHeight - pin.offsetHeight;
    var p = lim(-h.getBoundingClientRect().top / total), e = suave(lim(p / .82));
    var vw = pin.offsetWidth, vh = pin.offsetHeight;
    var S = Math.max(vw / base.w, vh / base.h) * 1.55, s = 1 + (S - 1) * e;
    var fx = base.x + base.w * F.x, fy = base.y + base.h * F.y;
    peca.style.transform = 'translate3d(' + ((vw / 2 - fx) * e).toFixed(1) + 'px,' + ((vh * .5 - fy) * e).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    nome.style.transform = 'translate3d(0,' + (-p * 22).toFixed(2) + 'vh,0)';
    nome.style.opacity = lim(1 - p * 2.4);
    somem.forEach(function (el) { el.style.opacity = lim(1 - p * 5); el.style.visibility = p > .2 ? 'hidden' : ''; });
    vin.style.opacity = lim(e * 1.1);
    fim.style.opacity = lim((p - .62) / .22);
    fim.style.transform = 'translate3d(0,' + ((1 - lim((p - .62) / .22)) * 14).toFixed(1) + 'px,0)';
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', function () { requestAnimationFrame(medir); });
  var img = peca.querySelector('img');
  (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(medir);
  medir();
})();
