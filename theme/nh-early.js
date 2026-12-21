/* NanoHive ABS - Early Boot Shim  v1.9.0
   Runs inline in <head>, right after core.js. Applies the resolved theme
   (baked defaults merged with the user's saved overrides) before first paint,
   and paints the cached home cinematic background as soon as <body> exists,
   so the page opens fully themed instead of in stages.
   enhancements.js re-applies the same values later (idempotent) and handles
   the DOM-dependent bits (logo, brand text, hidden shelves). */
(function () {
  'use strict';

  // Neutral defaults. Must mirror defaultSettings in enhancements.js (visual subset).
  var DEFAULTS = { accentColor: '#e0c27a', mainFont: 'Merriweather', fontScale: 1.0, baseTheme: 'warm', logoUrl: '', colorizeLogo: false, customSeriesCards: true, cinematicBg: true };

  // Operator defaults, injected by nginx from env vars. Precedence:
  // saved user settings > NH_CONFIG > DEFAULTS.
  var CFG = (window.NH_CONFIG && typeof window.NH_CONFIG === 'object') ? window.NH_CONFIG : {};
  // UI-saved server defaults (admin panel -> PUT -> /data/nh volume), injected via SSI.
  var SRV = (window.NH_SERVER_CONFIG && typeof window.NH_SERVER_CONFIG === 'object') ? window.NH_SERVER_CONFIG : {};

  // Must mirror baseThemes in enhancements.js.
  var THEMES = {
    warm:    { canvas: '#181512', rail: '#120f0d', raised: '#221e1a', rgb: '24, 21, 18',  appbar: 'rgba(24, 21, 18, 0.70)' },
    slate:   { canvas: '#111625', rail: '#0d111c', raised: '#1a2238', rgb: '17, 22, 37',  appbar: 'rgba(17, 22, 37, 0.70)' },
    black:   { canvas: '#080808', rail: '#050505', raised: '#141414', rgb: '8, 8, 8',     appbar: 'rgba(8, 8, 8, 0.70)' },
    navy:    { canvas: '#0a111a', rail: '#070c12', raised: '#101b29', rgb: '10, 17, 26',  appbar: 'rgba(10, 17, 26, 0.70)' },
    mocha:   { canvas: '#231c18', rail: '#1c1613', raised: '#2e2520', rgb: '35, 28, 24',  appbar: 'rgba(35, 28, 24, 0.70)' },
    pine:    { canvas: '#121a15', rail: '#0e1410', raised: '#19241d', rgb: '18, 26, 21',  appbar: 'rgba(18, 26, 21, 0.70)' },
    plum:    { canvas: '#1a1320', rail: '#140e19', raised: '#261b2e', rgb: '26, 19, 32',  appbar: 'rgba(26, 19, 32, 0.70)' },
    crimson: { canvas: '#1d1212', rail: '#160d0d', raised: '#2b1b1b', rgb: '29, 18, 18',  appbar: 'rgba(29, 18, 18, 0.70)' },
    ocean:   { canvas: '#0b1618', rail: '#081011', raised: '#122124', rgb: '11, 22, 24',  appbar: 'rgba(11, 22, 24, 0.70)' },
    sand:    { canvas: '#1c1814', rail: '#15120f', raised: '#2a241d', rgb: '28, 24, 20',  appbar: 'rgba(28, 24, 20, 0.70)' },
    steel:   { canvas: '#13171c', rail: '#0e1114', raised: '#1e242b', rgb: '19, 23, 28',  appbar: 'rgba(19, 23, 28, 0.70)' },
    wine:    { canvas: '#1a1014', rail: '#140c0f', raised: '#281820', rgb: '26, 16, 20',  appbar: 'rgba(26, 16, 20, 0.70)' }
  };

  // Settings are namespaced per ABS user (#12) so a shared browser stops handing
  // one person's look to the next. This file runs before anything else, so it
  // resolves the id the same way enhancements.js does: straight out of the vuex
  // blob in localStorage. No id yet (logged out, first ever load) = the plain key.
  // (Kept byte-identical in intent to nhSettingsUid() in enhancements.js - if one
  // changes, change both, or the pre-paint and the app disagree about who you are.)
  // --- Public Mode Auto-Guest Bootstrap ---
  // Runs on BOTH ABS 2.x (localStorage/vuex) and ABS 3.x (HttpOnly refresh_token cookie).
  try {
    var isPub = (SRV.publicMode !== undefined) ? !!SRV.publicMode : (CFG.publicMode === true || CFG.publicMode === 'true');
    var isLoginPage = /\/login\/?$/.test(location.pathname);
    var wantAdmin = /[?&]admin=1/.test(location.search) || /admin/i.test(location.hash);
    var isAbs3 = !!window.__NH_ABS3;

    var canRedirect = true;
    try {
      var lastRedir = parseInt(sessionStorage.getItem('nh_guest_redir_ts') || '0', 10);
      if (lastRedir && (Date.now() - lastRedir < 5000)) canRedirect = false;
    } catch (re) {}

    if (isAbs3) {
      if (isPub && !wantAdmin && isLoginPage && canRedirect) {
        var xhr3 = new XMLHttpRequest();
        var needsRefresh = /Token\+refresh\+failed|Token%20refresh%20failed/i.test(location.search);
        xhr3.open('GET', '/_nh/api/guest-session?abs3=1' + (needsRefresh ? '&refresh=1' : ''), false);
        xhr3.withCredentials = true;
        xhr3.send(null);
        if (xhr3.status === 200) {
          var res3 = JSON.parse(xhr3.responseText || '{}');
          if (res3 && res3.ok && res3.cookieSet) {
            try { sessionStorage.setItem('nh_guest_redir_ts', String(Date.now())); } catch (se) {}
            try { sessionStorage.setItem('nh_guest_active', '1'); } catch (se2) {}
            var target3 = location.pathname.replace(/\/login\/?$/, '') || '/';
            if (!target3.endsWith('/')) target3 += '/';
            var redirParam = '';
            try { redirParam = new URLSearchParams(location.search).get('redirect') || ''; } catch (pe) {}
            if (redirParam && /^\/[^/\\]/.test(redirParam)) {
              try {
                var base3 = target3.replace(/\/$/, '');
                var candidate = new URL(base3 + redirParam, location.origin);
                if (candidate.origin === location.origin && !/^\/\//.test(candidate.pathname)) {
                  target3 = candidate.href;
                }
              } catch (ue) {}
            }
            location.replace(target3);
          }
        }
      }
      return;
    }

    var existingTok = localStorage.getItem('token') || '';
    var isOldTok = false;
    try {
      if (existingTok) {
        var p = existingTok.split('.')[1];
        if (p) {
          var dec = atob(p.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((p.length + 3) % 4));
          var parsed = JSON.parse(dec);
          if (!parsed.exp || (parsed.exp * 1000 < Date.now() + 60000)) isOldTok = true;
        } else {
          isOldTok = true;
        }
      }
    } catch (te) { isOldTok = true; }

    if (isPub && !wantAdmin && (!existingTok || isOldTok || isLoginPage)) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', '/_nh/api/guest-session', false);
      xhr.withCredentials = true;
      xhr.send(null);
      if (xhr.status === 200) {
        var res = JSON.parse(xhr.responseText || '{}');
        if (res && res.ok && res.session) {
          var tokenToStore = (res.session.user && res.session.user.accessToken) || res.session.token;
          if (tokenToStore) {
            localStorage.setItem('token', tokenToStore);
            var vxInit = {};
            try { vxInit = JSON.parse(localStorage.getItem('vuex') || '{}') || {}; } catch (err) {}
            vxInit.user = { user: res.session.user, token: tokenToStore };
            localStorage.setItem('vuex', JSON.stringify(vxInit));
            sessionStorage.setItem('nh_guest_active', '1');
            if (isLoginPage && canRedirect) {
              try { sessionStorage.setItem('nh_guest_redir_ts', String(Date.now())); } catch (se3) {}
              var target = location.pathname.replace(/\/login\/?$/, '') || '/';
              if (!target.endsWith('/')) target += '/';
              location.replace(target);
            }
          }
        }
      }
    }
  } catch (e) {}

  if (window.__NH_ABS3) return;

  var settingsKey = 'nh-settings';
  try {
    var tok = localStorage.getItem('token') || '';
    var part = tok.split('.')[1];
    var uid = '';
    if (part) {
      var raw = atob(part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4));
      var m = /"(?:userId|sub)"\s*:\s*"([^"]+)"/.exec(raw);
      if (m) uid = m[1];
    }
    if (!uid) {
      var vx = JSON.parse(localStorage.getItem('vuex') || '{}');
      uid = (vx && vx.user && vx.user.user && vx.user.user.id) || '';
    }
    if (uid) settingsKey = 'nh-settings:' + uid;
  } catch (e) {}
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(settingsKey) || '{}') || {}; } catch (e) {}
  // A pre-diff-era save (<= v1.9.1) dumped EVERY setting into the browser. This shim
  // used to DELETE it here, which is what made an update to 2.0 land on a stock-looking
  // page for anyone coming from 1.9.x. It is converted instead, keeping whatever still
  // differs from the defaults, by enhancements.js on this very load, so nothing needs
  // deleting and nothing is lost. This file only READS settings, so using the legacy
  // values as they stand is right: the paint matches what the user had, and the next
  // load reads the converted form.

  // `||` would discard legitimate falsy values (fontScale 0, colorizeLogo false).
  var pick = function (key) {
    if (saved[key] !== undefined && saved[key] !== null && saved[key] !== '') return saved[key];
    if (SRV[key] !== undefined && SRV[key] !== null && SRV[key] !== '') return SRV[key];
    if (CFG[key] !== undefined && CFG[key] !== null && CFG[key] !== '') return CFG[key];
    return DEFAULTS[key];
  };

  // Stock-series mode must be resolved before ABS measures its dummy card in
  // mounted(), or the bookshelf lays out with the wrong card widths (mangled grid
  // on refresh). <html> exists here; core.js gates on html.nh-stock-series.
  try {
    if (pick('customSeriesCards') === false) document.documentElement.classList.add('nh-stock-series');
  } catch (e) {}

  var s = {
    accentColor: pick('accentColor'),
    mainFont: pick('mainFont'),
    fontScale: pick('fontScale'),
    baseTheme: pick('baseTheme')
  };

  try {
    var t = THEMES[s.baseTheme] || THEMES.warm;
    var hexToRgba = function (hex, a) {
      var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
      if (!m) return 'rgba(224,194,122,' + a + ')';
      return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')';
    };
    var css = ':root{' +
      '--nh-canvas:' + t.canvas + ' !important;' +
      '--nh-rail:' + t.rail + ' !important;' +
      '--nh-raised:' + t.raised + ' !important;' +
      '--nh-raised-hover:' + t.raised + ' !important;' +
      '--nh-appbar-bg:' + t.appbar + ' !important;' +
      '--nh-bg-rgb:' + t.rgb + ' !important;' +
      '--nh-amber:' + s.accentColor + ' !important;' +
      '--nh-amber-hover:' + s.accentColor + 'ee !important;' +
      '--nh-amber-tint:' + hexToRgba(s.accentColor, 0.12) + ' !important;' +
      '--nh-amber-shadow:' + hexToRgba(s.accentColor, 0.30) + ' !important;' +
      '--nh-serif:"' + s.mainFont + '","Spectral",Georgia,serif !important;' +
      '--nh-font-scale:' + s.fontScale + ' !important;' +
      '}';
    var st = document.createElement('style');
    st.id = 'nh-early-vars';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);

    // NanoHive Secure: zero external font requests
  } catch (e) {}

  // Logo: set the logo source URL early so core.js CSS has the mask ready
  // when enhancements.js adds the colorize class to the specific <a> tag.
  try {
    var logoUrl = String(pick('logoUrl') || '').trim();
    // Only a real image source counts (#28): http(s), a data: image, or a
    // same-origin path. Anything else (a password manager's autofilled
    // username, a half-typed value) is treated as "no custom logo", otherwise
    // the stock icon links get removed for a broken one and Chrome paints its
    // fallback letter 'A' in the tab and on the installed-app shortcut.
    if (!/^(https?:\/\/\S+|data:image\/[a-z0-9.+-]+[;,]\S*|\/[^/\s]\S*)$/i.test(logoUrl)) logoUrl = '';
    var effectiveLogo = logoUrl || '/_nh/logo.png';
    document.documentElement.style.setProperty('--nh-logo-url', 'url("' + effectiveLogo + '")');
  } catch (e) {}

  // Tab icon, as early as possible. enhancements.js also owns this (and can
  // apply the accent tint, which needs a canvas), but by the time it runs the
  // browser has usually committed ABS's stock icon and a plain refresh kept
  // showing it. Disabling the stock links and inserting ours here, still
  // inside <head>, before first paint, is what makes the custom logo stick.
  try {
    var defaultFav = '/_nh/logo.png';
    var favTarget = logoUrl || defaultFav;
    var head = document.head || document.documentElement;
    // REMOVE the stock icon links rather than renaming their rel: Firefox
    // keeps painting a renamed one, so a refresh landed back on the default.
    var links = document.querySelectorAll('link[rel*="icon"]');
    // Remembered so enhancements.js can put them back when the custom logo
    // is cleared (or turns out invalid) without a reload (#28).
    var stock = window.__nhFavStock = window.__nhFavStock || [];
    for (var li = links.length - 1; li >= 0; li--) {
      if (links[li].id === 'nh-favicon') continue;
      stock.unshift({ rel: links[li].rel, href: links[li].getAttribute('href'), type: links[li].getAttribute('type'), sizes: links[li].getAttribute('sizes') });
      if (links[li].parentNode) links[li].parentNode.removeChild(links[li]);
    }
    var existingFav = document.getElementById('nh-favicon');
    if (!existingFav) {
      var fl2 = document.createElement('link');
      fl2.id = 'nh-favicon';
      fl2.rel = 'icon';
      fl2.href = favTarget;
      head.appendChild(fl2);
    } else if (favTarget && existingFav.getAttribute('href') !== favTarget) {
      existingFav.href = favTarget;
    }
  } catch (e) {}

  // Cached home cinematic background, painted as soon as <body> exists.
  try {
    // Respect the cinematic-background switch here too, or the cached backdrop
    // is painted before enhancements.js can tell us it is turned off.
    var isHome = /\/library\/[^/]+\/?$/.test(location.pathname) && pick('cinematicBg') !== false;
    var url = '';
    try { url = localStorage.getItem('nh-home-bg') || ''; } catch (e) {}
    if (isHome && url) {
      var paint = function () {
        if (!document.body || document.getElementById('nh-home-bg')) return;
        var bg = document.createElement('div');
        bg.id = 'nh-home-bg';
        var l0 = document.createElement('div'); l0.className = 'nh-bg-layer';
        var l1 = document.createElement('div'); l1.className = 'nh-bg-layer';
        bg.appendChild(l0); bg.appendChild(l1);
        document.body.insertBefore(bg, document.body.firstChild);
        l0.style.setProperty('background-image', 'url("' + url + '")', 'important');
        bg.dataset.active = '0';
        bg.dataset.url = url;
        document.body.classList.add('nh-cinematic');
        requestAnimationFrame(function () { l0.style.opacity = '1'; bg.style.opacity = '1'; });
      };
      if (document.body) paint();
      else new MutationObserver(function (m, obs) {
        if (document.body) { obs.disconnect(); paint(); }
      }).observe(document.documentElement, { childList: true });
    }
  } catch (e) {}
})();
