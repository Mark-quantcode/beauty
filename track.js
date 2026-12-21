/* Brinvoq first-party usage tracking (Brinvoq, Glowlane, Hub). Add with:  <script src="track.js" data-app="glowlane" defer></script>
   Records which screen is open and for how long, a random device ID, and whether this is the installed app.
   If the person is signed in the event is linked to her account. No IP, no typed text. Respects Do Not Track. */
(function () {
  'use strict';
  var me = document.currentScript, APP = me && me.getAttribute('data-app');
  if (APP !== 'glowlane' && APP !== 'hub' && APP !== 'brinvoq') return;
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  var URL = 'https://inugsmnlodvfsbkpxuyb.supabase.co/rest/v1/rpc/track', KEY = 'sb_publishable_cj84eL5811FNFUBZ-xtAXw_5A7-w4KX';
  var vid; try { vid = localStorage.getItem('bv_id'); if (!vid) { vid = (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })); localStorage.setItem('bv_id', vid); } } catch (e) { return; }
  var pwa = false; try { pwa = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) {}
  function token() { try { var t = JSON.parse(localStorage.getItem('sb-inugsmnlodvfsbkpxuyb-auth-token') || 'null'); return t && t.access_token || KEY; } catch (e) { return KEY; } }
  function send(kind, screen, secs) {
    try { fetch(URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + token() }, body: JSON.stringify({ p_app: APP, p_vid: vid, p_kind: kind, p_screen: String(screen).slice(0, 40), p_secs: secs == null ? null : Math.min(7200, Math.max(0, Math.round(secs))), p_pwa: pwa }) }).catch(function () {}); } catch (e) {}
  }
  function screen() {
    try { if (typeof S !== 'undefined' && S && S.tab) return S.open ? 'studio-page' : (S.insp ? 'inspo' : S.tab); } catch (e) {}
    try { if (typeof S !== 'undefined' && S && S.view && !S.tab) return String(S.view); } catch (e) {}
    try { if (typeof tab !== 'undefined' && tab) return tab === 'hus' && typeof hsub !== 'undefined' ? 'campus-' + hsub : tab; } catch (e) {}
    try { var f = location.pathname.split('/').pop().replace(/\.html$/, ''); return f || 'home'; } catch (e) {}
    return null;
  }
  var cur = null, since = Date.now(), hidden = false;
  function leave() { if (cur) send('leave', cur, (Date.now() - since) / 1000); }
  function tick() {
    if (hidden) return; var s = screen(); if (!s || s === cur) return;
    leave(); cur = s; since = Date.now(); send('view', s);
  }
  var first = true;
  function start() { var s = screen(); if (s) { cur = s; since = Date.now(); send('open', s); send('view', s); first = false; } }
  var tries = 0, iv = setInterval(function () { if (first) { start(); if (++tries > 40) clearInterval(iv); } else { clearInterval(iv); } }, 500);
  setInterval(tick, 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { hidden = true; leave(); cur = null; }
    else { hidden = false; var s = screen(); if (s) { cur = s; since = Date.now(); send('open', s); } }
  });
  addEventListener('pagehide', function () { if (!hidden) { leave(); cur = null; } });
})();
