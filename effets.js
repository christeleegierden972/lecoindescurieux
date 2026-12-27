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
    + '.cc-liens-ouverts a{display:block!important;padding:12px 0;border-bottom:1px solid #f4ecd6;font-size:1rem!important}'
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

  /* ---------- Liens internes (#autrice, #enseignants…) ----------
     Les images chargées pendant le défilement font bouger la page :
     on recale la position jusqu'à ce que la section soit bien en haut. */
  var allerA = function (cible, doux) {
    var essais = 0, stop = false;
    var arreter = function () { stop = true; };
    addEventListener('wheel', arreter, { once: true, passive: true });
    addEventListener('touchstart', arreter, { once: true, passive: true });
    addEventListener('keydown', arreter, { once: true });
    var marge = function () { return parseFloat(getComputedStyle(cible).scrollMarginTop) || 0; };
    var aller = function (d) { cible.scrollIntoView({ behavior: d && !calme ? 'smooth' : 'auto', block: 'start' }); };
    aller(doux);
    var verifier = function () {
      if (stop) return;
      essais++;
      var ecart = cible.getBoundingClientRect().top - marge();
      if (Math.abs(ecart) > 8) aller(false);
      if (essais < 6) setTimeout(verifier, 450);
    };
    setTimeout(verifier, doux && !calme ? 800 : 300);
  };
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
    var cible = doc.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!cible) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    allerA(cible, true);
  });
  if (location.hash.length > 1) {
    var cibleDepart = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cibleDepart) addEventListener('load', function () { allerA(cibleDepart, false); });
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

  /* ---------- Prix des livres (broché, relevés sur Amazon) ----------
     Pour ajouter ou changer un prix : une ligne par livre, ASIN Amazon → prix. */
  var PRIX = {
    /* Christèle Gierden */
    'B0HXXYN8YY': '12,99 €', /* Le ciel 2027 (broché seulement) */
    'B0HX66C27Q': '14,99 €', /* E=mc² à la portée de tous */
    'B0HVZ2BBCL': '14,99 €', /* Le temps à la portée de tous */
    'B0HSYJGJKV': '14,99 €', /* La gravité à la portée de tous */
    'B0FHL1MT2D': '14,99 €', /* L'Univers à la portée de tous */
    'B0GZF3FF1W': '14,99 €', /* Les trous noirs à la portée de tous */
    'B0GNN53Q3K': '14,99 €', /* La physique quantique à la portée de tous */
    'B0GVYJKSJF': '14,99 €', /* Le cerveau à la portée de tous */
    'B0FVLH7M4H': '13,50 €', /* Nouvelles mystérieuses — Tome 1 */
    'B0FVLSBX71': '13,50 €', /* Nouvelles mystérieuses — Tome 2 */
    /* Lily et Téo : tous à 14,99 € */
    'B0HTTG21Q3': '14,99 €', /* Un week-end plein d'émotions */
    'B0D8BVZ36F': '14,99 €', /* La Forêt des Murmures */
    'B0FX6BSLJP': '14,99 €', /* La classification des animaux */
    'B0DMT1QX3R': '14,99 €', /* Le corps et les 5 sens */
    'B0DF5TTQTD': '14,99 €', /* Le cycle de l'eau */
    'B0FX6Q8M94': '14,99 €', /* La gravité */
    'B0DWLNX1PJ': '14,99 €', /* Mission climat */
    'B0FX739PDH': '14,99 €', /* La préhistoire */
    'B0DCSX6PPF': '14,99 €', /* La préhistoire (autre édition) */
    'B0DKJNB688': '14,99 €', /* Rome et les Romains */
    'B0DV3SR37H': '14,99 €', /* Le tour du monde */
    'B0D9C14T4W': '14,99 €', /* Les métiers */
    'B0F4MWLZY4': '14,99 €', /* Contre le harcèlement */
    'B0DLBVXS27': '14,99 €', /* Lily et Téo sauvent Noël */
    /* Autres livres de Maîtresse Christèle */
    'B0G6Z4HQQ7': '11,50 €', /* Coloriage les animaux du monde */
    'B0DS8L5WXB': '20,00 €', /* 20 histoires vraies pour enfants */
    'B0DJ3R165T': '24,40 €'  /* Contes de la forêt (broché) */
  };
  /* Précision affichée après « broché » pour certains livres */
  var PRECISION = {
    'B0DJ3R165T': ' · 32 € en relié',
    /* Livres qui existent aussi en ebook Kindle */
    'B0HX66C27Q': ' · 4,99 € en ebook Kindle', /* E=mc² */
    'B0HVZ2BBCL': ' · 4,99 € en ebook Kindle', /* Le temps */
    'B0FHL1MT2D': ' · 4,99 € en ebook Kindle', /* L'Univers */
    'B0GZF3FF1W': ' · 4,99 € en ebook Kindle', /* Les trous noirs */
    'B0GVYJKSJF': ' · 4,99 € en ebook Kindle', /* Le cerveau */
    'B0FVLH7M4H': ' · aussi en ebook Kindle', /* Nouvelles mystérieuses T1 */
    'B0FVLSBX71': ' · aussi en ebook Kindle'  /* Nouvelles mystérieuses T2 */
  };

  /* ---------- Bonne boutique Amazon selon le pays du visiteur ----------
     Les livres KDP sont en vente partout avec le même ASIN.
     États-Unis (et Porto Rico) -> amazon.com, Canada -> amazon.ca, sinon amazon.fr.
     Le pays est déduit du fuseau horaire de l'appareil (la Martinique et la
     Guadeloupe restent sur amazon.fr). Test : ?amazon=com / ?amazon=ca / ?amazon=fr */
  var MARCHE = (function () {
    var force = (location.search.match(/[?&]amazon=(fr|com|ca)\b/) || [])[1];
    try { if (force) localStorage.setItem('cc-amazon', force); else force = localStorage.getItem('cc-amazon'); } catch (e) {}
    if (force) return force;
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    var CA = /^(Canada\/|America\/(Toronto|Montreal|Vancouver|Halifax|Winnipeg|Edmonton|Regina|St_Johns|Moncton|Glace_Bay|Goose_Bay|Iqaluit|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Swift_Current|Rankin_Inlet|Resolute|Cambridge_Bay|Inuvik|Atikokan|Blanc-Sablon|Thunder_Bay|Nipigon|Rainy_River|Yellowknife|Pangnirtung|Coral_Harbour)$)/;
    var US = /^(US\/|America\/(New_York|Detroit|Kentucky\/|Indiana\/|Chicago|Menominee|North_Dakota\/|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Puerto_Rico|Louisville|Indianapolis|Fort_Wayne|Shiprock)|Pacific\/Honolulu$)/;
    if (CA.test(tz)) return 'ca';
    if (US.test(tz)) return 'com';
    return 'fr';
  })();
  if (MARCHE !== 'fr') {
    doc.querySelectorAll('a[href*="amazon.fr/"]').forEach(function (a) {
      a.href = a.href.replace(/\/\/(www\.)?amazon\.fr\//, '//www.amazon.' + MARCHE + '/');
      a.innerHTML = a.innerHTML.replace(/Amazon\.fr/g, 'Amazon.' + MARCHE);
    });
  }
  var LIB_MARCHE = { com: 'en dollars US sur Amazon.com', ca: 'en dollars canadiens sur Amazon.ca' };
  var cssPrix = doc.createElement('style');
  cssPrix.textContent = ''
    + '.cc-prix{margin:auto 0 8px;font-weight:800;font-size:1.08rem;color:#1f1f22}'
    + '.cc-prix small{font-weight:600;font-size:.8rem;color:#5f5d66;margin-left:4px}'
    + '.card .cc-prix + .btn{margin-top:0}'
    + '.sci-block .cc-prix,.plume.sci .cc-prix{color:#f3e4b9}.sci-block .cc-prix small{color:#a49cbc}'
    + '.cc-prix-l{margin:0 0 14px;font-size:1.35rem}'
    + '.cc-prix-l small{font-size:.85rem}';
  doc.head.appendChild(cssPrix);
  var asinDe = function (a) { var m = a.href.match(/\/dp\/([A-Z0-9]{10})/); return m && m[1]; };
  doc.querySelectorAll('.card .btn[href*="amazon."]').forEach(function (b) {
    var p = PRIX[asinDe(b)];
    if (!p || b.previousElementSibling && b.previousElementSibling.classList.contains('cc-prix')) return;
    var el = doc.createElement('p');
    el.className = 'cc-prix';
    el.innerHTML = MARCHE === 'fr' ? p + '<small>broché' + (PRECISION[asinDe(b)] || '') + '</small>'
      : 'Broché<small>prix ' + LIB_MARCHE[MARCHE] + '</small>';
    b.parentNode.insertBefore(el, b);
  });
  /* Articles et vidéos : prix dans les encadrés « Pour aller plus loin » */
  var cssPrix2 = doc.createElement('style');
  cssPrix2.textContent = ''
    + '.cc-prix-m{margin:0 0 10px;font-size:1.15rem;margin-top:0}'
    + '.box.book .cc-prix-m{margin:4px 0 12px}'
    + '.lie .cc-prix-lie{font-weight:800;white-space:nowrap}';
  doc.head.appendChild(cssPrix2);
  doc.querySelectorAll('.livre .btn[href*="amazon."], .box.book .actions .btn[href*="amazon."]').forEach(function (b) {
    var p = PRIX[asinDe(b)];
    var avant = b.closest('.actions') || b;
    if (!p || (avant.previousElementSibling && avant.previousElementSibling.classList.contains('cc-prix'))) return;
    var el = doc.createElement('p');
    el.className = 'cc-prix cc-prix-m';
    el.innerHTML = MARCHE === 'fr' ? p + '<small>broché</small>' : 'Broché<small>prix ' + LIB_MARCHE[MARCHE] + '</small>';
    avant.parentNode.insertBefore(el, avant);
  });
  doc.querySelectorAll('.lie').forEach(function (box) {
    var b = box.querySelector('.btn[href*="amazon."]');
    var titre = box.querySelector('p b');
    var p = b && PRIX[asinDe(b)];
    if (!p || !titre || box.querySelector('.cc-prix-lie') || MARCHE !== 'fr') return;
    var s = doc.createElement('span');
    s.className = 'cc-prix-lie';
    s.textContent = ' · ' + p;
    titre.parentNode.parentNode.insertBefore(s, titre.parentNode.nextSibling);
  });

  var actions = doc.querySelector('.hero .actions');
  var bAmz = actions && actions.querySelector('.btn[href*="amazon."]');
  if (bAmz && PRIX[asinDe(bAmz)]) {
    var pl = doc.createElement('p');
    pl.className = 'cc-prix cc-prix-l';
    pl.innerHTML = MARCHE === 'fr'
      ? PRIX[asinDe(bAmz)] + '<small>broché' + (PRECISION[asinDe(bAmz)] || '') + ' · prix indicatif, le prix exact est sur Amazon</small>'
      : 'Broché<small>' + (/€/.test(PRECISION[asinDe(bAmz)] || '') ? '' : (PRECISION[asinDe(bAmz)] || '').replace(/^ · /, '') + (PRECISION[asinDe(bAmz)] ? ' · ' : '')) + 'prix ' + LIB_MARCHE[MARCHE] + '</small>';
    actions.parentNode.insertBefore(pl, actions);
  }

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
