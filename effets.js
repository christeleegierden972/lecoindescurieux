/* Le coin des curieux — petites animations du site.
   Menu mobile, apparition au défilement, bouton « haut de page »,
   couvertures inclinables et boutons Amazon aimantés (ordinateur),
   pulsation du bouton Amazon (pages livres).
   Aucune bibliothèque. Si le visiteur a demandé à réduire les animations,
   seuls le menu mobile et le bouton « haut de page » restent. */
(function () {
  var doc = document, body = doc.body;
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var souris = matchMedia('(hover: hover) and (pointer: fine)').matches;

  var css = ''
    /* Défilement doux */
    + '@media (prefers-reduced-motion: no-preference){html{scroll-behavior:smooth}}'
    /* Survol des boutons */
    + '.btn{transition:background .2s,box-shadow .2s,transform .2s}'
    + '.btn:hover{box-shadow:0 8px 18px -10px rgba(120,80,0,.55)}'
    + 'a:focus-visible,button:focus-visible{outline:3px solid #e5a913;outline-offset:3px;border-radius:6px}'
    /* Menu mobile */
    + '.cc-menu{display:none;align-items:center;justify-content:center;width:42px;height:42px;margin-left:auto;border:0;border-radius:12px;background:transparent;color:#1f1f22;cursor:pointer;font:inherit}'
    + '.cc-menu span,.cc-menu span::before,.cc-menu span::after{display:block;width:22px;height:2.5px;border-radius:2px;background:currentColor;position:relative;transition:transform .25s,background .2s}'
    + '.cc-menu span::before,.cc-menu span::after{content:"";position:absolute;left:0}'
    + '.cc-menu span::before{top:-7px}.cc-menu span::after{top:7px}'
    + '.cc-ouvert .cc-menu span{background:transparent}'
    + '.cc-ouvert .cc-menu span::before{transform:translateY(7px) rotate(45deg)}'
    + '.cc-ouvert .cc-menu span::after{transform:translateY(-7px) rotate(-45deg)}'
    + '.cc-liens-ouverts{display:flex!important;flex-direction:column;gap:0!important;position:absolute;top:100%;left:0;right:0;margin:0!important;padding:8px 22px 14px;background:#fffdf8;border-bottom:1px solid #f0e6c8;box-shadow:0 16px 30px -20px rgba(0,0,0,.35);animation:cc-dep .2s ease-out}'
    + '.cc-liens-ouverts a{padding:12px 0;border-bottom:1px solid #f4ecd6;font-size:1rem!important}'
    + '.cc-liens-ouverts a:last-child{border-bottom:0}'
    + '@keyframes cc-dep{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}'
    + '@media (max-width:820px){body>nav .cc-menu{display:flex}}'
    + '@media (max-width:640px){header .cc-menu{display:flex}}'
    /* Apparition au défilement */
    + '.cc-rv{opacity:0;transform:translateY(16px);transition:opacity .55s ease-out,transform .55s ease-out!important}'
    + '.cc-rv.cc-vu{opacity:1;transform:none}'
    /* Bouton haut de page */
    + '.cc-haut{position:fixed;right:18px;bottom:18px;z-index:30;width:46px;height:46px;border:0;border-radius:50%;background:#e5a913;color:#2b1d00;font-size:1.3rem;font-weight:800;cursor:pointer;box-shadow:0 8px 20px -8px rgba(0,0,0,.45);opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .3s,transform .3s,background .2s}'
    + '.cc-haut.cc-vu{opacity:1;transform:none;pointer-events:auto}'
    + '.cc-haut:hover{background:#f0b632}'
    /* Couvertures inclinables et boutons aimantés */
    + '.cc-tilt{transition:transform .35s ease-out;will-change:transform}'
    + '.cc-aimant{transition:transform .25s ease-out,background .2s,box-shadow .2s}'
    /* Pulsation du bouton Amazon */
    + '@keyframes cc-pulse{0%{box-shadow:0 0 0 0 rgba(229,169,19,.55)}70%{box-shadow:0 0 0 14px rgba(229,169,19,0)}100%{box-shadow:0 0 0 0 rgba(229,169,19,0)}}'
    + '.cc-pulse{animation:cc-pulse 1.4s ease-out 2}';
  var st = doc.createElement('style');
  st.textContent = css;
  doc.head.appendChild(st);

  /* ---------- Menu mobile ---------- */
  var barre = doc.querySelector('body > nav') || doc.querySelector('header');
  var liens = doc.querySelector('body > nav .links') || doc.querySelector('header nav');
  if (barre && liens) {
    var bouton = doc.createElement('button');
    bouton.className = 'cc-menu';
    bouton.type = 'button';
    bouton.setAttribute('aria-label', 'Ouvrir le menu');
    bouton.setAttribute('aria-expanded', 'false');
    bouton.innerHTML = '<span></span>';
    liens.parentNode.appendChild(bouton);
    var fermer = function () {
      barre.classList.remove('cc-ouvert');
      liens.classList.remove('cc-liens-ouverts');
      bouton.setAttribute('aria-expanded', 'false');
      bouton.setAttribute('aria-label', 'Ouvrir le menu');
    };
    bouton.addEventListener('click', function (e) {
      e.stopPropagation();
      var ouvrir = !barre.classList.contains('cc-ouvert');
      if (!ouvrir) { fermer(); return; }
      barre.classList.add('cc-ouvert');
      liens.classList.add('cc-liens-ouverts');
      bouton.setAttribute('aria-expanded', 'true');
      bouton.setAttribute('aria-label', 'Fermer le menu');
    });
    liens.addEventListener('click', function (e) { if (e.target.closest('a')) fermer(); });
    doc.addEventListener('click', function (e) { if (!barre.contains(e.target)) fermer(); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
    addEventListener('resize', function () { if (getComputedStyle(bouton).display === 'none') fermer(); });
  }

  /* ---------- Bouton haut de page ---------- */
  var haut = doc.createElement('button');
  haut.className = 'cc-haut';
  haut.type = 'button';
  haut.setAttribute('aria-label', 'Revenir en haut de la page');
  haut.textContent = '↑';
  body.appendChild(haut);
  haut.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' });
  });
  var majHaut = function () { haut.classList.toggle('cc-vu', scrollY > innerHeight * 1.2); };
  addEventListener('scroll', majHaut, { passive: true });
  majHaut();

  if (calme) return;

  /* ---------- Apparition au défilement ---------- */
  if ('IntersectionObserver' in window) {
    var cibles = doc.querySelectorAll('.card, .door, .box, .rev blockquote, .avis blockquote, .rel a, .cta');
    var io = new IntersectionObserver(function (entrees) {
      var n = 0;
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transitionDelay = Math.min(n++, 3) * 70 + 'ms';
        el.classList.add('cc-vu');
        io.unobserve(el);
        setTimeout(function () {
          el.classList.remove('cc-rv', 'cc-vu');
          el.style.transitionDelay = '';
        }, 900);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    cibles.forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) return; /* déjà visible : on n'y touche pas */
      el.classList.add('cc-rv');
      io.observe(el);
    });
  }

  /* ---------- Pulsation du bouton Amazon (pages livres) ---------- */
  if ('IntersectionObserver' in window) {
    var amz = doc.querySelectorAll('.actions .btn[href*="amazon."], .cta .btn[href*="amazon."]');
    var io2 = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('cc-pulse');
        io2.unobserve(en.target);
      });
    }, { threshold: 1 });
    amz.forEach(function (b) { io2.observe(b); });
  }

  if (!souris) return;

  /* ---------- Couvertures inclinables (ordinateur) ---------- */
  doc.querySelectorAll('.card .cover, .hero .cov img').forEach(function (el) {
    el.classList.add('cc-tilt');
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(700px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 7).toFixed(2) + 'deg)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });

  /* ---------- Boutons Amazon aimantés (ordinateur) ---------- */
  doc.querySelectorAll('.btn[href*="amazon."]').forEach(function (b) {
    b.classList.add('cc-aimant');
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      b.style.transform = 'translate(' + (x * 5).toFixed(1) + 'px,' + (y * 4).toFixed(1) + 'px)';
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });
})();
