/* Partage à la fin des quiz (WhatsApp, Pinterest, copie du lien).
   Le visiteur partage depuis son propre compte : aucun numéro n'est enregistré. */
(function () {
  var moi = document.currentScript.dataset, app = document.getElementById('app');
  if (!app) return;
  /* Version classe, ouverte depuis la page Enseignants : ni achat, ni partage */
  if (/[?&]classe\b/.test(location.search)) {
    document.documentElement.classList.add('cq-classe');
    var haut = document.querySelectorAll('.cq-haut a');
    if (haut[0]) haut[0].href = '/enseignants/';
    if (haut[1]) { haut[1].href = '/enseignants/'; haut[1].textContent = 'Ressources pour la classe'; }
    return;
  }
  function lien(ref) { return moi.url + '?ref=' + ref; }
  function compte(quoi) {
    try { goatcounter.count({ path: 'partage/' + quoi + '/' + moi.slug, title: 'Partage ' + quoi + ' : quiz ' + moi.titre, event: true }); } catch (e) {}
  }
  var texte = 'Un quiz gratuit pour les enfants, avec Lily et Téo : « ' + moi.titre + ' » ';
  function ajoute() {
    var rejouer = document.getElementById('again');
    if (!rejouer || app.querySelector('.cq-partage')) return;
    var bloc = document.createElement('div');
    bloc.className = 'cq-partage';
    bloc.innerHTML = '<p><strong>Ce quiz t\'a plu ?</strong> Demande à un adulte de l\'envoyer à un ami, à ta famille ou aux parents de la classe.</p>'
      + '<div class="cq-boutons">'
      + '<a class="cq-b wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(texte + lien('whatsapp')) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/></svg>Envoyer sur WhatsApp</a>'
      + '<a class="cq-b pin" target="_blank" rel="noopener" href="https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(lien('pinterest')) + '&media=' + encodeURIComponent(moi.image) + '&description=' + encodeURIComponent(texte.trim()) + '">Épingler sur Pinterest</a>'
      + '<button type="button" class="cq-b cop">Copier le lien</button></div>';
    var rang = rejouer.closest('.row') || rejouer;
    rang.parentNode.insertBefore(bloc, rang);
    bloc.querySelector('.wa').addEventListener('click', function () { compte('whatsapp'); });
    bloc.querySelector('.pin').addEventListener('click', function () { compte('pinterest'); });
    bloc.querySelector('.cop').addEventListener('click', function () {
      var b = this, url = lien('partage');
      compte('lien');
      function ok() { b.textContent = 'Lien copié !'; setTimeout(function () { b.textContent = 'Copier le lien'; }, 2500); }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copie ce lien :', url); });
      else prompt('Copie ce lien :', url);
    });
  }
  new MutationObserver(ajoute).observe(app, { childList: true, subtree: true });
  ajoute();
})();
