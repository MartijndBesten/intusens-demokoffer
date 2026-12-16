/* Vertaallaag van de simulatie (NL, EN, FR, West-Vlaams). De simulatie is in het Nederlands geschreven;
   teksten worden bij het tonen vertaald met een tabel (js/talen/<taal>.js). Sleutel = Nederlandse tekst met
   getallen vervangen door #. Ontbreekt een sleutel, dan blijft de Nederlandse tekst staan.
   ?harvest=1 verzamelt alle teksten in window.__keys (voor het bijwerken van de tabellen). */
(function () {
  'use strict';
  var lang = window.SIM_LANG || 'nl', table = (window.SIM_I18N || {}), harvest = /[?&]harvest=1/.test(location.search);
  var keys = window.__keys = {}, cache = {};
  var HAS_WORD = /[A-Za-zÀ-ÿ]{2,}/;
  function dec(n) { return lang === 'en' ? n.replace(',', '.') : n; }
  function T(s) {
    if (s == null || typeof s !== 'string') return s;
    var hit = cache[s]; if (hit !== undefined && !harvest) return hit;
    var lead = /^\s*/.exec(s)[0], trail = /\s*$/.exec(s)[0], core = s.slice(lead.length, s.length - trail.length), out = s;
    if (core && HAS_WORD.test(core)) {
      var nums = [], key = core.replace(/\d+(?:[.,]\d+)?/g, function (m) { nums.push(m); return '#'; });
      if (harvest) keys[key] = 1;
      var tr = lang === 'nl' ? undefined : table[key];
      if (tr === undefined && lang === 'en' && nums.length) tr = key; // alleen de decimaalpunt
      if (tr === undefined) { if (lang !== 'nl') (window.__miss = window.__miss || {})[key] = 1; }
      else { var i = 0; out = lead + tr.replace(/#(\d)?/g, function (m, k) { var n = nums[k ? k - 1 : i++]; return n === undefined ? '' : dec(n); }) + trail; }
    }
    if (!harvest) cache[s] = out;
    return out;
  }
  window.SIM_T = T;
  // canvas-tekst (kantoor, labels)
  var P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P) ['fillText', 'strokeText', 'measureText'].forEach(function (f) { var o = P[f]; P[f] = function (t) { arguments[0] = T(String(t)); return o.apply(this, arguments); }; });
  if (lang === 'nl' && !harvest) return;

  var ATTR = ['title', 'aria-label', 'data-title', 'placeholder', 'alt'];
  var done = typeof WeakMap === 'function' ? new WeakMap() : null;
  function node(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (done && done.get(n) === v) return; var t = T(v); if (t !== v) n.nodeValue = t; if (done) done.set(n, n.nodeValue); }
    else if (n.nodeType === 1) {
      if (n.tagName === 'SCRIPT' || n.tagName === 'STYLE') return;
      var seen = n.__tr || (n.__tr = {});
      ATTR.forEach(function (a) { if (n.hasAttribute(a)) { var v = n.getAttribute(a); if (seen[a] === v) return; var t = T(v); if (t !== v) n.setAttribute(a, t); seen[a] = t; } });
      for (var c = n.firstChild; c; c = c.nextSibling) node(c);
    }
  }
  var scheduled = false, pending = [];
  function flush() { scheduled = false; var l = pending; pending = []; l.forEach(node); }
  function start() {
    node(document.body); document.title = T(document.title);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(function (n) { pending.push(n); });
        else if (m.type === 'characterData') pending.push(m.target);
        else if (m.type === 'attributes') pending.push(m.target);
      });
      if (!scheduled) { scheduled = true; Promise.resolve().then(flush); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
