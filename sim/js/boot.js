/* Opstart van de simulatie: uitgave, ingebedde weergave en taal uit de adresregel.
   ?v=switch|broadcast|ipd  ?embed=1  ?tab=ruimte|aansluiten|instellen|kan  ?mode=principe|bedrading  ?lang=nl|en|fr|vls */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), h = document.documentElement;
  var v = q.get('v');
  if (v === 'switch' || v === 'ipd') h.setAttribute('data-variant', v);
  if (q.get('embed') === '1') h.classList.add('embed');
  var lang = q.get('lang');
  if (['en', 'fr', 'vls'].indexOf(lang) < 0) lang = 'nl';
  window.SIM_LANG = lang;
  h.setAttribute('lang', lang);
  function compact() { h.classList.toggle('compact', window.innerWidth < 900); }
  compact(); window.addEventListener('resize', compact);
  if (lang !== 'nl') document.write('<script src="js/talen/' + lang + '.js"><\/script>');
})();
