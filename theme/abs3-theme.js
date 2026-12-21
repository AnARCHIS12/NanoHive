/* NanoHive ABS - ABS 3 (React/Next.js) Theme Adapter  v1.1.0 */
(function () {
  'use strict';
  if (!window.__NH_ABS3) return;

  var DEFAULTS = {
    appName: '',
    showLogoText: true,
    colorizeLogo: false,
    logoUrl: '',
    accentColor: '#e0c27a',
    baseTheme: 'warm',
    mainFont: 'system-ui',
    fontScale: 1.0,
    publicMode: false,
    themeVersion: 'v2.8.3'
  };

  var CFG = (window.NH_CONFIG && typeof window.NH_CONFIG === 'object') ? window.NH_CONFIG : {};
  var SRV = (window.NH_SERVER_CONFIG && typeof window.NH_SERVER_CONFIG === 'object') ? window.NH_SERVER_CONFIG : {};

  var THEMES = {
    warm:    { canvas: '#181512', rail: '#120f0d', raised: '#221e1a', border: '#332c25', rgb: '24, 21, 18',  appbar: 'rgba(18, 15, 13, 0.80)' },
    slate:   { canvas: '#111625', rail: '#0d111c', raised: '#1a2238', border: '#273352', rgb: '17, 22, 37',  appbar: 'rgba(13, 17, 28, 0.80)' },
    black:   { canvas: '#080808', rail: '#050505', raised: '#141414', border: '#262626', rgb: '8, 8, 8',     appbar: 'rgba(5, 5, 5, 0.86)' },
    navy:    { canvas: '#0a111a', rail: '#070c12', raised: '#101b29', border: '#1d2f47', rgb: '10, 17, 26',  appbar: 'rgba(7, 12, 18, 0.80)' },
    mocha:   { canvas: '#231c18', rail: '#1c1613', raised: '#2e2520', border: '#42352e', rgb: '35, 28, 24',  appbar: 'rgba(28, 22, 19, 0.80)' },
    pine:    { canvas: '#121a15', rail: '#0e1410', raised: '#19241d', border: '#27382e', rgb: '18, 26, 21',  appbar: 'rgba(14, 20, 16, 0.80)' },
    plum:    { canvas: '#1a1320', rail: '#140e19', raised: '#261b2e', border: '#3b2b47', rgb: '26, 19, 32',  appbar: 'rgba(20, 14, 25, 0.80)' },
    crimson: { canvas: '#1d1212', rail: '#160d0d', raised: '#2b1b1b', border: '#422929', rgb: '29, 18, 18',  appbar: 'rgba(22, 13, 13, 0.80)' },
    ocean:   { canvas: '#0b1618', rail: '#081011', raised: '#122124', border: '#1e363b', rgb: '11, 22, 24',  appbar: 'rgba(8, 16, 17, 0.80)' },
    sand:    { canvas: '#1c1814', rail: '#15120f', raised: '#2a241d', border: '#3f362c', rgb: '28, 24, 20',  appbar: 'rgba(21, 18, 15, 0.80)' },
    steel:   { canvas: '#13171c', rail: '#0e1114', raised: '#1e242b', border: '#2f3842', rgb: '19, 23, 28',  appbar: 'rgba(14, 17, 20, 0.80)' },
    wine:    { canvas: '#1a1014', rail: '#140c0f', raised: '#281820', border: '#3e2532', rgb: '26, 16, 20',  appbar: 'rgba(20, 12, 15, 0.80)' }
  };

  function pick(key) {
    if (SRV[key] !== undefined && SRV[key] !== null && SRV[key] !== '') return SRV[key];
    if (CFG[key] !== undefined && CFG[key] !== null && CFG[key] !== '') return CFG[key];
    return DEFAULTS[key];
  }

  function hexToRgba(hex, alpha) {
    var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim());
    if (!m) return 'rgba(224, 194, 122, ' + alpha + ')';
    return 'rgba(' + parseInt(m[1], 16) + ', ' + parseInt(m[2], 16) + ', ' + parseInt(m[3], 16) + ', ' + alpha + ')';
  }

  function safeImageUrl(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (/^(https?:\/\/\S+|data:image\/(?!svg\+xml)[a-z0-9.+-]+[;,]\S*|\/[^/\\\s]\S*)$/i.test(s)) return s;
    return '';
  }

  function safeHex(hex, fallback) {
    var s = String(hex || '').trim();
    return /^#[a-f\d]{3,8}$/i.test(s) ? s : fallback;
  }

  function safeFont(font) {
    return String(font || 'system-ui').replace(/["'<>\\;{}\r\n\f]/g, '').trim() || 'system-ui';
  }

  var baseThemeKey = String(pick('baseTheme') || 'warm').toLowerCase();
  var palette = Object.prototype.hasOwnProperty.call(THEMES, baseThemeKey) ? THEMES[baseThemeKey] : THEMES.warm;
  var accent = safeHex(pick('accentColor'), '#e0c27a');
  var accentSoft = hexToRgba(accent, 0.14);
  var accentGlow = hexToRgba(accent, 0.28);
  var accentBorder = hexToRgba(accent, 0.42);
  var mainFont = safeFont(pick('mainFont'));
  var fontScaleNum = parseFloat(pick('fontScale'));
  if (!isFinite(fontScaleNum) || fontScaleNum < 0.7 || fontScaleNum > 1.6) fontScaleNum = 1.0;

  var appName = String(pick('appName') || '').trim();
  var showLogoText = pick('showLogoText') !== false && pick('showLogoText') !== 'false';
  var customLogoUrl = safeImageUrl(pick('logoUrl'));
  var resolvedLogoUrl = customLogoUrl || '/_nh/logo.png';
  var faviconUrl = customLogoUrl || '/_nh/favicon.png';
  var themeVersion = String(pick('themeVersion') || 'v2.8.3').replace(/[^a-zA-Z0-9._-]/g, '') || 'v2.8.3';

  var root = document.documentElement;
  root.classList.add('nh-abs3-themed');
  root.classList.remove('nh-off');

  var css = [
    ':root, html.theme-dark, html.nh-abs3-themed {',
    '  --nh-canvas: ' + palette.canvas + ';',
    '  --nh-rail: ' + palette.rail + ';',
    '  --nh-raised: ' + palette.raised + ';',
    '  --nh-border: ' + palette.border + ';',
    '  --nh-accent: ' + accent + ';',
    '  --nh-accent-soft: ' + accentSoft + ';',
    '  --nh-accent-glow: ' + accentGlow + ';',
    '  --nh-accent-border: ' + accentBorder + ';',
    '  --nh-appbar-bg: ' + palette.appbar + ';',
    '  --bookshelf-texture-img: none !important;',
    '  --tc-primary: ' + palette.rail + ' !important;',
    '  --tc-primary-hover: ' + palette.raised + ' !important;',
    '  --tc-background: ' + palette.canvas + ' !important;',
    '  --tc-background-hover: ' + accentSoft + ' !important;',
    '  --tc-background-read-only: ' + palette.raised + ' !important;',
    '  --tc-background-disabled: ' + palette.raised + ' !important;',
    '  --tc-foreground: #f4efe6 !important;',
    '  --tc-foreground-muted: #c8beae !important;',
    '  --tc-foreground-subdued: #a29684 !important;',
    '  --tc-border: ' + palette.border + ' !important;',
    '  --tc-dropdown-item-hover: ' + palette.raised + ' !important;',
    '  --tc-dropdown-item-focused: ' + accentSoft + ' !important;',
    '  --tc-dropdown-item-selected: ' + accent + ' !important;',
    '  --tc-dropdown-menu-border: ' + palette.border + ' !important;',
    '  --tc-nav-item-hover: ' + accentSoft + ' !important;',
    '  --tc-nav-item-selected: ' + accentSoft + ' !important;',
    '  --tc-table-header-bg: ' + palette.rail + ' !important;',
    '  --tc-table-row-bg-even: rgba(' + palette.rgb + ', 0.65) !important;',
    '  --tc-table-row-bg-hover: ' + accentSoft + ' !important;',
    '  --tc-track-bg: ' + palette.raised + ' !important;',
    '  --tc-track-progress: ' + accent + ' !important;',
    '  --tc-modal-content-box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55) !important;',
    '  --tc-shadow-media-player: 0 -10px 32px rgba(0, 0, 0, 0.48) !important;',
    '  --tc-page-gradient: radial-gradient(circle at 82% -6%, ' + accentGlow + ' 0%, transparent 46%), radial-gradient(circle at 12% 108%, ' + accentSoft + ' 0%, transparent 44%), ' + palette.canvas + ' !important;',
    '}',
    'html.nh-abs3-themed {',
    '  background-color: ' + palette.canvas + ' !important;',
    '  color: #f4efe6 !important;',
    '  font-family: "' + mainFont + '", system-ui, -apple-system, sans-serif !important;',
    '  font-size: ' + (16 * fontScaleNum).toFixed(2) + 'px !important;',
    '}',
    'html.nh-abs3-themed body {',
    '  background: var(--tc-page-gradient) !important;',
    '  color: #f4efe6 !important;',
    '}',
    /* Main page canvas & ambient glow */
    'html.nh-abs3-themed .page-bg-gradient {',
    '  background: var(--tc-page-gradient) !important;',
    '}',
    /* Top appbar wrapper + inner header */
    'html.nh-abs3-themed .bg-primary.bleed-mx,',
    'html.nh-abs3-themed [cy-id="appbar"] {',
    '  background: ' + palette.appbar + ' !important;',
    '  backdrop-filter: blur(18px) !important;',
    '  -webkit-backdrop-filter: blur(18px) !important;',
    '  border-bottom: 1px solid ' + palette.border + ' !important;',
    '  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35) !important;',
    '}',
    /* Library toolbar seamlessly blends with ambient canvas */
    'html.nh-abs3-themed [cy-id="library-toolbar"] {',
    '  background: rgba(' + palette.rgb + ', 0.55) !important;',
    '  backdrop-filter: blur(10px) !important;',
    '  -webkit-backdrop-filter: blur(10px) !important;',
    '  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;',
    '  box-shadow: none !important;',
    '}',
    /* Appbar controls (library dropdown, search) */
    'html.nh-abs3-themed [cy-id="control-wrapper"] {',
    '  background-color: ' + palette.raised + ' !important;',
    '  border-color: ' + palette.border + ' !important;',
    '  border-radius: 10px !important;',
    '  transition: border-color 0.15s ease, box-shadow 0.15s ease !important;',
    '}',
    'html.nh-abs3-themed [cy-id="control-wrapper"]:hover,',
    'html.nh-abs3-themed [cy-id="control-wrapper"]:focus-within {',
    '  border-color: ' + accentBorder + ' !important;',
    '  box-shadow: 0 0 0 2px ' + accentSoft + ' !important;',
    '}',
    /* Sidebar rail */
    'html.nh-abs3-themed nav {',
    '  background-color: ' + palette.rail + ' !important;',
    '  padding: 6px 0 !important;',
    '}',
    'html.nh-abs3-themed nav > a {',
    '  border-bottom: none !important;',
    '  border-radius: 12px !important;',
    '  margin: 3px 6px !important;',
    '  width: calc(100% - 12px) !important;',
    '  transition: background-color 0.15s ease, color 0.15s ease !important;',
    '}',
    'html.nh-abs3-themed nav > a:hover,',
    'html.nh-abs3-themed nav > a.bg-nav-item-selected,',
    'html.nh-abs3-themed nav > a[aria-current="page"] {',
    '  background-color: ' + accentSoft + ' !important;',
    '  color: ' + accent + ' !important;',
    '}',
    'html.nh-abs3-themed nav > a.bg-nav-item-selected svg,',
    'html.nh-abs3-themed nav > a:hover svg,',
    'html.nh-abs3-themed nav > a.bg-nav-item-selected span,',
    'html.nh-abs3-themed nav > a:hover span {',
    '  color: ' + accent + ' !important;',
    '}',
    /* Sidebar footer with NanoHive version */
    'html.nh-abs3-themed .nh-abs3-sidebar-footer {',
    '  height: auto !important;',
    '  min-height: 4.5rem !important;',
    '  background-color: ' + palette.rail + ' !important;',
    '  border-top: 1px solid ' + palette.border + ' !important;',
    '}',
    'html.nh-abs3-themed .nh-abs3-version {',
    '  display: block;',
    '  margin-top: 4px;',
    '  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
    '  font-size: 0.62rem;',
    '  line-height: 1.2;',
    '  text-align: center;',
    '  color: ' + accent + ' !important;',
    '  opacity: 0.9;',
    '  text-decoration: none !important;',
    '  white-space: nowrap;',
    '  overflow: hidden;',
    '  text-overflow: ellipsis;',
    '}',
    'html.nh-abs3-themed .nh-abs3-version:hover { opacity: 1; text-decoration: underline !important; }',
    /* Cards & covers */
    'html.nh-abs3-themed [cy-id="MediaCard"] [cy-id="covers-area"],',
    'html.nh-abs3-themed [cy-id="card"] {',
    '  border-radius: 12px !important;',
    '  overflow: hidden;',
    '  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42) !important;',
    '  transition: transform 0.2s ease, box-shadow 0.2s ease !important;',
    '}',
    'html.nh-abs3-themed [cy-id="MediaCard"]:hover [cy-id="covers-area"],',
    'html.nh-abs3-themed [cy-id="card"]:hover {',
    '  transform: translateY(-4px) !important;',
    '  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.55), 0 0 0 1px ' + accentBorder + ' !important;',
    '}',
    'html.nh-abs3-themed [cy-id="playButton"]:hover {',
    '  color: ' + accent + ' !important;',
    '}',
    'html.nh-abs3-themed [cy-id="progressBar"],',
    'html.nh-abs3-themed [cy-id="seriesProgressBar"] {',
    '  background-color: ' + accent + ' !important;',
    '}',
    'html.nh-abs3-themed a:focus-visible, html.nh-abs3-themed button:focus-visible, html.nh-abs3-themed input:focus-visible {',
    '  outline: 2px solid ' + accent + ' !important;',
    '  outline-offset: 2px !important;',
    '}',
    'html.nh-abs3-themed input, html.nh-abs3-themed select, html.nh-abs3-themed textarea {',
    '  background-color: ' + palette.raised + ' !important;',
    '  border-color: ' + palette.border + ' !important;',
    '  color: #f4efe6 !important;',
    '}',
    'html.nh-abs3-themed ::-webkit-scrollbar { width: 8px; height: 8px; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-track { background: ' + palette.rail + '; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-thumb { background: ' + palette.border + '; border-radius: 999px; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-thumb:hover { background: ' + accent + '; }',
    /* Branding */
    'html.nh-abs3-themed .nh-abs3-brand-text {',
    '  color: ' + accent + ' !important;',
    '  font-weight: 700 !important;',
    '  letter-spacing: 0.02em !important;',
    '}',
    'html.nh-abs3-themed .nh-abs3-brand-logo {',
    '  width: 34px !important; height: 34px !important; min-width: 34px !important;',
    '  object-fit: contain !important; border-radius: 8px !important;',
    '}',
    /* Connexion pill for Public Mode */
    'html.nh-abs3-themed .nh-abs3-signin {',
    '  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;',
    '  padding: 6px 14px; margin-left: 8px;',
    '  border-radius: 999px; font-size: 0.78rem; font-weight: 600;',
    '  color: ' + accent + ' !important;',
    '  background: ' + accentSoft + ' !important;',
    '  border: 1px solid ' + accentBorder + ' !important;',
    '  text-decoration: none !important; white-space: nowrap;',
    '  transition: background-color 0.15s ease;',
    '}',
    'html.nh-abs3-themed .nh-abs3-signin:hover {',
    '  background: ' + accentGlow + ' !important;',
    '}'
  ].join('\n');

  var styleEl = document.getElementById('nh-abs3-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'nh-abs3-style';
    (document.head || root).appendChild(styleEl);
  }
  styleEl.textContent = css;

  function applyFavicon() {
    if (!faviconUrl) return;
    var head = document.head || root;
    var existing = head.querySelectorAll('link[rel*="icon"]');
    for (var i = 0; i < existing.length; i++) {
      if (existing[i].id !== 'nh-favicon') {
        existing[i].parentNode.removeChild(existing[i]);
      }
    }
    var fav = document.getElementById('nh-favicon');
    if (!fav) {
      fav = document.createElement('link');
      fav.id = 'nh-favicon';
      fav.rel = 'icon';
      fav.type = 'image/png';
      head.appendChild(fav);
    }
    if (fav.getAttribute('href') !== faviconUrl) {
      fav.setAttribute('href', faviconUrl);
    }
  }

  var lastBrandedTitle = '';
  function applyBranding() {
    if (appName && typeof document.title === 'string' && document.title !== lastBrandedTitle) {
      if (/\b(audiobookshelf|abs)\b/i.test(document.title) && document.title.indexOf(appName) === -1) {
        var nextTitle = document.title.replace(/\b(audiobookshelf|abs)\b/gi, appName);
        if (nextTitle !== document.title) {
          lastBrandedTitle = nextTitle;
          document.title = nextTitle;
        }
      } else if (!document.title.trim()) {
        lastBrandedTitle = appName;
        document.title = appName;
      } else {
        lastBrandedTitle = document.title;
      }
    }

    // Inject NanoHive version badge in sidebar footer below ABS version
    var nav = document.querySelector('nav');
    if (nav && nav.nextElementSibling && !document.getElementById('nh-abs3-version')) {
      var footer = nav.nextElementSibling;
      footer.classList.add('nh-abs3-sidebar-footer');
      var verLink = document.createElement('a');
      verLink.id = 'nh-abs3-version';
      verLink.className = 'nh-abs3-version';
      verLink.href = 'https://github.com/AnARCHIS12/NanoHive/releases';
      verLink.target = '_blank';
      verLink.rel = 'noopener noreferrer';
      verLink.textContent = 'NanoHive ' + themeVersion;
      verLink.title = 'NanoHive ' + themeVersion + ' (ABS 3 adapter)';
      footer.appendChild(verLink);
    }

    var header = document.querySelector('header[cy-id="appbar"], header');
    if (!header) return;

    // Public Mode "Connexion" pill
    var isPub = pick('publicMode') === true || pick('publicMode') === 'true';
    var isLoginPage = /\/login\/?$/.test(location.pathname);
    if (isPub && !isLoginPage && !document.getElementById('nh-abs3-signin')) {
      var basePath = root.getAttribute('data-base-path') || '';
      if (!/^\/[^/\\]*$/.test(basePath) || basePath === '/') basePath = '';
      var a = document.createElement('a');
      a.id = 'nh-abs3-signin';
      a.className = 'nh-abs3-signin';
      a.href = basePath + '/login?admin=1';
      a.textContent = 'Connexion';
      header.appendChild(a);
    }

    // Replace default ABS logo (/_nh/logo.png with fallback /_nh/favicon.png) and app name
    var brandImgs = header.querySelectorAll('img[src*="icon.svg"], a[aria-label="Home"] img');
    for (var j = 0; j < brandImgs.length; j++) {
      var bImg = brandImgs[j];
      if (!bImg.dataset.nhLogoApplied) {
        bImg.dataset.nhLogoApplied = '1';
        bImg.src = resolvedLogoUrl;
        bImg.removeAttribute('srcset');
        bImg.alt = appName || 'NanoHive';
        bImg.classList.add('nh-abs3-brand-logo');
        bImg.onerror = function () {
          if (this.src.indexOf('/_nh/favicon.png') === -1) {
            this.src = '/_nh/favicon.png';
          }
        };
      }
    }

    if (appName) {
      var links = header.querySelectorAll('a[aria-label="Home"], a');
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        var txt = (link.textContent || '').trim();
        if (/^audiobookshelf$/i.test(txt) && !link.dataset.nhBranded) {
          link.dataset.nhBranded = '1';
          var walker = document.createTreeWalker(link, NodeFilter.SHOW_TEXT, null);
          var node;
          while ((node = walker.nextNode())) {
            if (/audiobookshelf/i.test(node.nodeValue || '')) {
              node.nodeValue = showLogoText ? node.nodeValue.replace(/audiobookshelf/gi, appName) : '';
              if (node.parentElement && showLogoText) {
                node.parentElement.classList.add('nh-abs3-brand-text');
              }
            }
          }
        }
      }
    }
  }

  var pending = false;
  function scheduleApply() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      try { applyFavicon(); } catch (e) {}
      try { applyBranding(); } catch (e) {}
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleApply, { once: true });
  } else {
    scheduleApply();
  }

  var observer = new MutationObserver(scheduleApply);
  observer.observe(root, { childList: true, subtree: true });
})();
