/* Hero do Hamada (hero-kit: GSAP + ScrollTrigger + SplitText + Lenis).
   As 6 peças premiadas chegam empilhadas no centro e se abrem em duas alas ao redor do nome (1,4 s).
   A cada 5 s uma peça acende e a legenda diz o prêmio dela. Ao rolar, as alas se abrem para fora. */
(function () {
  var h = document.querySelector('.hm'); if (!h) return;
  var d = document, cards = [].slice.call(h.querySelectorAll('.hm-c')), txt = h.querySelector('.hm-txt');
  var leg = h.querySelector('.hm-leg'), q = d.getElementById('hmQ'), p = d.getElementById('hmP');
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* rolagem suave do site inteiro; para quando a gaveta ou o lightbox trava o body */
  if (window.Lenis && !parado) {
    var lenis = new Lenis({ lerp: .11, anchors: { offset: -72 } }); window.lenis = lenis;
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    if (window.gsap) { gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    else (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    new MutationObserver(function () { d.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start(); })
      .observe(d.body, { attributes: true, attributeFilter: ['style'] });
  }

  /* ciclo: uma peça premiada por vez em destaque */
  var ordem = [3, 0, 4, 1, 5, 2], k = 0, timer = null;
  function acende(i) {
    cards.forEach(function (c, j) { c.classList.toggle('on', j === i); });
    h.classList.add('foco');
    leg.classList.add('muda');
    setTimeout(function () { q.textContent = cards[i].dataset.q; p.textContent = cards[i].dataset.p; leg.classList.remove('muda'); }, 350);
  }
  function ciclo() {
    acende(ordem[k]);
    timer = setInterval(function () { if (d.hidden) return; k = (k + 1) % ordem.length; acende(ordem[k]); }, 5000);
  }

  if (parado || !window.gsap) { h.classList.add('pronto'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);

  /* abertura: todas no centro como um maço, depois cada uma voa para o seu lugar */
  function abrir() {
    var hr = h.getBoundingClientRect(), cx = hr.left + hr.width / 2, cy = hr.top + hr.height * .52;
    var tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    cards.forEach(function (c, i) {
      var r = c.getBoundingClientRect();
      gsap.set(c, { x: cx - (r.left + r.width / 2), y: cy - (r.top + r.height / 2), rotation: (i % 2 ? 1 : -1) * (3 + i * 1.6), scale: .86, zIndex: 10 - i, force3D: true });
    });
    var sp = new SplitText(h.querySelector('.hm-nome'), { type: 'chars', charsClass: 'ch' });
    var resto = [h.querySelector('.hm-sup'), leg, h.querySelector('.hm-bts')];
    gsap.set(sp.chars, { yPercent: 105, opacity: 0 });
    gsap.set(resto, { opacity: 0, y: 14 });
    h.classList.add('pronto');
    /* force3D fixo: sem isso o GSAP troca a camada 3D por 2D no último quadro e a peça inclinada "pula" */
    tl.to(cards, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1, force3D: true, stagger: { each: .045, from: 'end' } }, .15)
      .to(sp.chars, { yPercent: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .035 }, .55)
      .to(resto, { opacity: 1, y: 0, duration: .6, ease: 'power2.out', stagger: .08 }, .85)
      .add(function () { setTimeout(ciclo, 1200); });
  }

  /* rolagem: as alas se afastam e o nome sobe, tudo amarrado na barra (scrub) */
  function rolagem() {
    var mm = gsap.matchMedia();
    mm.add({ deitada: '(min-aspect-ratio: 1/1)', empe: '(max-aspect-ratio: 1/1)' }, function (ctx) {
      var dz = ctx.conditions.deitada;
      var st = { trigger: h, start: 'top top', end: 'bottom top', scrub: .6 };
      gsap.to('.hm-ae', dz ? { xPercent: -22, opacity: .15, scrollTrigger: st } : { yPercent: -18, opacity: .15, scrollTrigger: st });
      gsap.to('.hm-ad', dz ? { xPercent: 22, opacity: .15, scrollTrigger: st } : { yPercent: 18, opacity: .15, scrollTrigger: st });
      gsap.to(txt, { yPercent: -16, opacity: 0, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: '70% top', scrub: .6 } });
    });
  }

  var imgs = cards.map(function (c) { return c.querySelector('img'); });
  var prontas = Promise.all(imgs.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; }));
  var fontes = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
  /* espera as fotos e a fonte, mas nunca mais que 700 ms */
  Promise.race([Promise.all([prontas, fontes]), new Promise(function (ok) { setTimeout(ok, 700); })]).then(function () {
    abrir(); rolagem();
  });
})();
