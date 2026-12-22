/* NanoHive ABS - ABS 3 (React/Next.js) Theme, Hero & Settings Adapter  v1.6.0 */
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
    carouselTiming: 15,
    showHeroCarousel: true,
    publicMode: false,
    themeVersion: 'v2.8.5'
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

  function readUserSettings() {
    var out = {};
    try {
      var tok = localStorage.getItem('token') || '';
      var uid = '';
      if (tok) {
        var part = tok.split('.')[1];
        if (part) {
          var dec = atob(part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4));
          var m = /"(?:userId|sub|id)"\s*:\s*"([^"]+)"/.exec(dec);
          if (m) uid = m[1];
        }
      }
      if (!uid) {
        var vx = JSON.parse(localStorage.getItem('vuex') || '{}');
        uid = (vx && vx.user && vx.user.user && vx.user.user.id) || '';
      }
      var keys = [];
      if (uid) keys.push('nh-settings:' + uid);
      keys.push('nh-settings');
      for (var i = 0; i < keys.length; i++) {
        var raw = localStorage.getItem(keys[i]);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') { out = parsed; break; }
        }
      }
    } catch (e) {}
    return out;
  }

  var USR = readUserSettings();

  function pickServerOnly(key) {
    if (SRV[key] !== undefined && SRV[key] !== null && SRV[key] !== '') return SRV[key];
    if (CFG[key] !== undefined && CFG[key] !== null && CFG[key] !== '') return CFG[key];
    return DEFAULTS[key];
  }

  function pick(key) {
    if (key === 'publicMode' || key === 'guestUsername') return pickServerOnly(key);
    if (USR[key] !== undefined && USR[key] !== null && USR[key] !== '') return USR[key];
    return pickServerOnly(key);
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

  function getBasePath() {
    var bp = document.documentElement.getAttribute('data-base-path') || '';
    if (!/^(\/[A-Za-z0-9._-]+)+$/.test(bp)) return '';
    return bp;
  }

  function stripHtml(text) {
    var s = String(text || '');
    return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function formatDuration(sec) {
    var n = Number(sec);
    if (!isFinite(n) || n <= 0) return '';
    n = Math.floor(n);
    var h = Math.floor(n / 3600);
    var m = Math.floor((n % 3600) / 60);
    if (h > 0) return h + ' h ' + (m < 10 ? '0' : '') + m;
    return Math.max(1, m) + ' min';
  }

  var baseThemeKey, palette, accent, accentSoft, accentGlow, accentBorder, mainFont, fontScaleNum;
  var appName, showLogoText, customLogoUrl, resolvedLogoUrl, faviconUrl, themeVersion, showHero, carouselSeconds, isPub;

  function recomputeThemeVars() {
    baseThemeKey = String(pick('baseTheme') || 'warm').toLowerCase();
    palette = Object.prototype.hasOwnProperty.call(THEMES, baseThemeKey) ? THEMES[baseThemeKey] : THEMES.warm;
    accent = safeHex(pick('accentColor'), '#e0c27a');
    accentSoft = hexToRgba(accent, 0.14);
    accentGlow = hexToRgba(accent, 0.28);
    accentBorder = hexToRgba(accent, 0.42);
    mainFont = safeFont(pick('mainFont'));
    fontScaleNum = parseFloat(pick('fontScale'));
    if (!isFinite(fontScaleNum) || fontScaleNum < 0.7 || fontScaleNum > 1.6) fontScaleNum = 1.0;

    appName = String(pick('appName') || '').trim();
    showLogoText = pick('showLogoText') !== false && pick('showLogoText') !== 'false';
    customLogoUrl = safeImageUrl(pick('logoUrl'));
    resolvedLogoUrl = customLogoUrl || '/_nh/logo.png';
    faviconUrl = resolvedLogoUrl;
    themeVersion = String(pick('themeVersion') || 'v2.8.5').replace(/[^a-zA-Z0-9._-]/g, '') || 'v2.8.5';
    showHero = pick('showHeroCarousel') !== false && pick('showHeroCarousel') !== 'false';
    carouselSeconds = parseInt(pick('carouselTiming'), 10);
    if (!isFinite(carouselSeconds) || carouselSeconds < 0) carouselSeconds = 15;
    isPub = pick('publicMode') === true || pick('publicMode') === 'true';
  }

  recomputeThemeVars();

  var root = document.documentElement;
  root.classList.add('nh-abs3-themed');
  root.classList.remove('nh-off');

  function buildCss() {
    return [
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
    'html.nh-abs3-themed body { background: var(--tc-page-gradient) !important; color: #f4efe6 !important; }',
    'html.nh-abs3-themed .page-bg-gradient { background: var(--tc-page-gradient) !important; }',
    'html.nh-abs3-themed .bg-primary.bleed-mx, html.nh-abs3-themed [cy-id="appbar"] {',
    '  background: ' + palette.appbar + ' !important;',
    '  backdrop-filter: blur(18px) !important; -webkit-backdrop-filter: blur(18px) !important;',
    '  border-bottom: 1px solid ' + palette.border + ' !important;',
    '  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.35) !important;',
    '}',
    'html.nh-abs3-themed [cy-id="library-toolbar"] {',
    '  background: rgba(' + palette.rgb + ', 0.55) !important;',
    '  backdrop-filter: blur(10px) !important; -webkit-backdrop-filter: blur(10px) !important;',
    '  border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important; box-shadow: none !important;',
    '}',
    'html.nh-abs3-themed [cy-id="control-wrapper"] {',
    '  background-color: ' + palette.raised + ' !important; border-color: ' + palette.border + ' !important;',
    '  border-radius: 10px !important; transition: border-color 0.15s ease, box-shadow 0.15s ease !important;',
    '}',
    'html.nh-abs3-themed [cy-id="control-wrapper"]:hover, html.nh-abs3-themed [cy-id="control-wrapper"]:focus-within {',
    '  border-color: ' + accentBorder + ' !important; box-shadow: 0 0 0 2px ' + accentSoft + ' !important;',
    '}',
    'html.nh-abs3-themed nav { background-color: ' + palette.rail + ' !important; padding: 6px 0 !important; }',
    'html.nh-abs3-themed nav > a {',
    '  border-bottom: none !important; border-radius: 12px !important;',
    '  margin: 3px 6px !important; width: calc(100% - 12px) !important;',
    '  transition: background-color 0.15s ease, color 0.15s ease !important;',
    '}',
    'html.nh-abs3-themed nav > a:hover, html.nh-abs3-themed nav > a.bg-nav-item-selected, html.nh-abs3-themed nav > a[aria-current="page"] {',
    '  background-color: ' + accentSoft + ' !important; color: ' + accent + ' !important;',
    '}',
    'html.nh-abs3-themed nav > a.bg-nav-item-selected svg, html.nh-abs3-themed nav > a:hover svg,',
    'html.nh-abs3-themed nav > a.bg-nav-item-selected span, html.nh-abs3-themed nav > a:hover span {',
    '  color: ' + accent + ' !important;',
    '}',
    'html.nh-abs3-themed .nh-abs3-sidebar-footer {',
    '  height: auto !important; min-height: 4.5rem !important;',
    '  background-color: ' + palette.rail + ' !important; border-top: 1px solid ' + palette.border + ' !important;',
    '}',
    'html.nh-abs3-themed .nh-abs3-version {',
    '  display: flex; flex-direction: column; align-items: center; justify-content: center;',
    '  margin-top: 5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;',
    '  font-size: 0.62rem; font-weight: 600; line-height: 1.2; text-align: center; color: ' + accent + ' !important;',
    '  opacity: 1; text-decoration: none !important; white-space: normal;',
    '}',
    'html.nh-abs3-themed .nh-abs3-version:hover { opacity: 1; text-decoration: underline !important; }',
    'html.nh-abs3-themed [cy-id="MediaCard"] [cy-id="covers-area"], html.nh-abs3-themed [cy-id="card"] {',
    '  border-radius: 12px !important; overflow: hidden; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42) !important;',
    '  transition: transform 0.2s ease, box-shadow 0.2s ease !important;',
    '}',
    'html.nh-abs3-themed [cy-id="MediaCard"]:hover [cy-id="covers-area"], html.nh-abs3-themed [cy-id="card"]:hover {',
    '  transform: translateY(-4px) !important;',
    '  box-shadow: 0 16px 38px rgba(0, 0, 0, 0.55), 0 0 0 1px ' + accentBorder + ' !important;',
    '}',
    'html.nh-abs3-themed [cy-id="playButton"]:hover { color: ' + accent + ' !important; }',
    'html.nh-abs3-themed [cy-id="progressBar"], html.nh-abs3-themed [cy-id="seriesProgressBar"] { background-color: ' + accent + ' !important; }',
    'html.nh-abs3-themed a:focus-visible, html.nh-abs3-themed button:focus-visible, html.nh-abs3-themed input:focus-visible {',
    '  outline: 2px solid ' + accent + ' !important; outline-offset: 2px !important;',
    '}',
    'html.nh-abs3-themed input, html.nh-abs3-themed select, html.nh-abs3-themed textarea {',
    '  background-color: ' + palette.raised + ' !important; border-color: ' + palette.border + ' !important; color: #f4efe6 !important;',
    '}',
    'html.nh-abs3-themed ::-webkit-scrollbar { width: 8px; height: 8px; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-track { background: ' + palette.rail + '; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-thumb { background: ' + palette.border + '; border-radius: 999px; }',
    'html.nh-abs3-themed ::-webkit-scrollbar-thumb:hover { background: ' + accent + '; }',
    'html.nh-abs3-themed .nh-abs3-brand-text { color: ' + accent + ' !important; font-weight: 700 !important; letter-spacing: 0.02em !important; }',
    'html.nh-abs3-themed .nh-abs3-brand-logo { width: 34px !important; height: 34px !important; min-width: 34px !important; object-fit: contain !important; border-radius: 8px !important; }',
    'html.nh-abs3-themed .nh-abs3-signin {',
    '  display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0;',
    '  padding: 6px 14px; margin-left: 8px; border-radius: 999px; font-size: 0.78rem; font-weight: 600;',
    '  color: ' + accent + ' !important; background: ' + accentSoft + ' !important;',
    '  border: 1px solid ' + accentBorder + ' !important; text-decoration: none !important; white-space: nowrap;',
    '  transition: background-color 0.15s ease;',
    '}',
    'html.nh-abs3-themed .nh-abs3-signin:hover { background: ' + accentGlow + ' !important; }',
    /* Hide private Playlists tab for public guest sessions (pure CSS, React-safe) */
    'html.nh-abs3-themed.nh-abs3-guest nav > a[href$="/playlists"] { display: none !important; }',
    /* Hero Carousel (mounted on document.body, outside React tree to avoid removeChild crashes) */
    'html.nh-abs3-hero-on [cy-id="library-toolbar"] + div {',
    '  padding-top: var(--nh-hero-offset, 280px) !important;',
    '}',
    '.nh-hero-wrap {',
    '  position: fixed; z-index: 25; border-radius: 18px; overflow: hidden;',
    '  border: 1px solid ' + palette.border + '; background: ' + palette.rail + ';',
    '  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.48); min-height: 244px;',
    '  box-sizing: border-box; will-change: transform;',
    '}',
    '.nh-hero-bg {',
    '  position: absolute; inset: -24px; background-size: cover; background-position: center;',
    '  filter: blur(28px) saturate(1.25); opacity: 0.42; transform: scale(1.08);',
    '  transition: background-image 0.5s ease, opacity 0.4s ease; pointer-events: none;',
    '}',
    '.nh-hero-scrim {',
    '  position: absolute; inset: 0; pointer-events: none;',
    '  background: linear-gradient(95deg, rgba(' + palette.rgb + ', 0.94) 0%, rgba(' + palette.rgb + ', 0.78) 52%, rgba(' + palette.rgb + ', 0.42) 100%);',
    '}',
    '.nh-hero-inner {',
    '  position: relative; z-index: 2; display: flex; align-items: center; gap: 26px;',
    '  padding: 26px 32px; min-height: 250px;',
    '}',
    '.nh-hero-cover {',
    '  width: 170px; height: 170px; min-width: 170px; border-radius: 14px; object-fit: cover;',
    '  box-shadow: 0 18px 36px rgba(0, 0, 0, 0.62); border: 1px solid rgba(255,255,255,0.10);',
    '}',
    '.nh-hero-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px; }',
    '.nh-hero-kicker {',
    '  display: inline-flex; align-self: flex-start; padding: 3px 10px; border-radius: 999px;',
    '  font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;',
    '  color: ' + accent + '; background: ' + accentSoft + '; border: 1px solid ' + accentBorder + ';',
    '}',
    '.nh-hero-title {',
    '  margin: 0; font-size: clamp(1.25rem, 2.3vw, 1.95rem); font-weight: 800; line-height: 1.18;',
    '  color: #f8f3ea; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;',
    '}',
    '.nh-hero-sub { font-size: 0.9rem; color: ' + accent + '; font-weight: 600; }',
    '.nh-hero-desc {',
    '  margin: 0; font-size: 0.88rem; line-height: 1.45; color: #d6ccbc; max-width: 68ch;',
    '  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;',
    '}',
    '.nh-hero-actions { display: flex; align-items: center; gap: 12px; margin-top: 6px; flex-wrap: wrap; }',
    '.nh-hero-cta {',
    '  display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 999px;',
    '  background: ' + accent + '; color: #16130f !important; font-weight: 700; font-size: 0.88rem;',
    '  text-decoration: none !important; transition: transform 0.15s ease, filter 0.15s ease;',
    '}',
    '.nh-hero-cta:hover { transform: translateY(-1px); filter: brightness(1.06); }',
    '.nh-hero-nav {',
    '  position: absolute; top: 50%; transform: translateY(-50%); z-index: 3;',
    '  width: 34px; height: 34px; border-radius: 999px; border: 1px solid ' + accentBorder + ';',
    '  background: rgba(' + palette.rgb + ', 0.72); color: ' + accent + '; font-size: 1.2rem;',
    '  cursor: pointer; display: flex; align-items: center; justify-content: center;',
    '}',
    '.nh-hero-nav:hover { background: ' + accentSoft + '; }',
    '.nh-hero-prev { left: 10px; } .nh-hero-next { right: 10px; }',
    '.nh-hero-dots {',
    '  position: absolute; bottom: 12px; right: 20px; z-index: 3; display: flex; gap: 6px;',
    '}',
    '.nh-hero-dot {',
    '  width: 8px; height: 8px; border-radius: 999px; border: 0; padding: 0; cursor: pointer;',
    '  background: rgba(255,255,255,0.28); transition: width 0.2s ease, background-color 0.2s ease;',
    '}',
    '.nh-hero-dot.active { width: 22px; background: ' + accent + '; }',
    '@media (max-width: 720px) {',
    '  .nh-hero-wrap { margin: 12px 12px 4px; }',
    '  .nh-hero-inner { flex-direction: column; align-items: flex-start; padding: 18px 20px 32px; gap: 14px; }',
    '  .nh-hero-cover { width: 112px; height: 112px; min-width: 112px; }',
    '  .nh-hero-nav { display: none; }',
    '}',
    /* Theme Customizer Panel (admin / non-guest only, mounted on document.body) */
    '#nh-abs3-theme-btn {',
    '  position: fixed; right: 18px; bottom: 68px; z-index: 90;',
    '  display: inline-flex; align-items: center; gap: 6px;',
    '  padding: 8px 14px; border-radius: 999px; cursor: pointer;',
    '  font-size: 0.78rem; font-weight: 700; letter-spacing: 0.02em;',
    '  color: ' + accent + '; background: ' + palette.rail + ';',
    '  border: 1px solid ' + accentBorder + ';',
    '  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);',
    '  transition: transform 0.15s ease, background-color 0.15s ease;',
    '}',
    '#nh-abs3-theme-btn:hover { transform: translateY(-2px); background: ' + palette.raised + '; }',
    '#nh-abs3-theme-panel {',
    '  position: fixed; right: 18px; bottom: 114px; z-index: 95;',
    '  width: 310px; max-width: calc(100vw - 36px); max-height: calc(100vh - 160px);',
    '  overflow-y: auto; padding: 16px; border-radius: 16px;',
    '  background: ' + palette.rail + '; color: #f4efe6;',
    '  border: 1px solid ' + palette.border + ';',
    '  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);',
    '  display: flex; flex-direction: column; gap: 12px;',
    '  font-size: 0.84rem;',
    '}',
    '.nh-tp-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid ' + palette.border + '; padding-bottom: 8px; }',
    '.nh-tp-title { margin: 0; font-size: 0.95rem; font-weight: 700; color: ' + accent + '; }',
    '.nh-tp-close { background: transparent; border: 0; color: #c8beae; font-size: 1.2rem; cursor: pointer; padding: 0 4px; }',
    '.nh-tp-close:hover { color: #f4efe6; }',
    '.nh-tp-field { display: flex; flex-direction: column; gap: 5px; }',
    '.nh-tp-field label { font-size: 0.74rem; color: #c8beae; font-weight: 600; }',
    '.nh-tp-field input[type="text"], .nh-tp-field input[type="number"], .nh-tp-field select {',
    '  width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 8px;',
    '  border: 1px solid ' + palette.border + '; background: ' + palette.raised + '; color: #f4efe6; font-size: 0.82rem;',
    '}',
    '.nh-tp-row { display: flex; align-items: center; gap: 8px; }',
    '.nh-tp-check { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #f4efe6; cursor: pointer; }',
    '.nh-tp-actions { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-top: 6px; border-top: 1px solid ' + palette.border + '; }',
    '.nh-tp-save {',
    '  padding: 8px 16px; border-radius: 999px; border: 0; cursor: pointer;',
    '  background: ' + accent + '; color: #16130f; font-weight: 700; font-size: 0.8rem;',
    '}',
    '.nh-tp-save:hover { filter: brightness(1.06); }',
    '.nh-tp-all[hidden] { display: none; }',
    '.nh-tp-status { font-size: 0.74rem; color: #c8beae; min-height: 1em; }'
  ].join('\n');
  }

  function applyThemeStyles() {
    var styleEl = document.getElementById('nh-abs3-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'nh-abs3-style';
      (document.head || root).appendChild(styleEl);
    }
    styleEl.textContent = buildCss();
  }

  applyThemeStyles();

  // Capture Bearer token only from ABS 3's own same-origin API requests
  var rawFetch = (typeof window.fetch === 'function') ? window.fetch.bind(window) : null;
  var capturedToken = '';
  function readAuthHeader(headers) {
    if (!headers) return '';
    if (typeof headers.get === 'function') return headers.get('Authorization') || headers.get('authorization') || '';
    if (Array.isArray(headers)) {
      for (var i = 0; i < headers.length; i++) {
        if (headers[i] && String(headers[i][0]).toLowerCase() === 'authorization') return String(headers[i][1] || '');
      }
      return '';
    }
    var keys = Object.keys(headers);
    for (var j = 0; j < keys.length; j++) {
      if (keys[j].toLowerCase() === 'authorization') return String(headers[keys[j]] || '');
    }
    return '';
  }
  try {
    if (rawFetch) {
      window.fetch = function (input, init) {
        var urlStr = '';
        var isSameOriginApi = false;
        var isLogout = false;
        try {
          urlStr = (typeof input === 'string') ? input : ((input && input.url) || '');
          var parsed = new URL(urlStr, location.origin);
          var bp = getBasePath();
          isSameOriginApi = (parsed.origin === location.origin) && (parsed.pathname.indexOf(bp + '/api/') === 0);
          isLogout = (parsed.origin === location.origin) && /\/logout\/?$/.test(parsed.pathname);
          if (isLogout) {
            capturedToken = '';
            USR = {};
            prefsSynced = false;
          } else if (isSameOriginApi) {
            var auth = readAuthHeader(init && init.headers) || readAuthHeader(input && input.headers);
            if (/^Bearer\s+/i.test(auth)) capturedToken = auth.replace(/^Bearer\s+/i, '').trim();
          }
        } catch (e) {}
        return rawFetch.apply(window, arguments).then(function (resp) {
          if (isSameOriginApi && resp && (resp.status === 401 || resp.status === 403)) {
            capturedToken = '';
          }
          return resp;
        });
      };
    }
  } catch (e) {}

  function applyFavicon() {
    if (!faviconUrl) return;
    var head = document.head || root;
    var existing = head.querySelectorAll('link[rel*="icon"]');
    if (existing.length > 0) {
      // Never removeChild React-managed <link> tags in <head>, or Next.js App Router
      // crashes with "Cannot read properties of null (reading 'removeChild')" on navigation.
      for (var i = 0; i < existing.length; i++) {
        if (existing[i].getAttribute('href') !== faviconUrl) {
          existing[i].setAttribute('href', faviconUrl);
        }
      }
      return;
    }
    var fav = document.getElementById('nh-favicon');
    if (!fav) {
      fav = document.createElement('link');
      fav.id = 'nh-favicon';
      fav.rel = 'icon';
      fav.type = 'image/png';
      head.appendChild(fav);
    }
    if (fav.getAttribute('href') !== faviconUrl) fav.setAttribute('href', faviconUrl);
  }

  var lastBrandedTitle = '';
  function applyBranding() {
    if (appName && typeof document.title === 'string' && document.title !== lastBrandedTitle) {
      if (/\b(audiobookshelf|abs)\b/i.test(document.title) && document.title.indexOf(appName) === -1) {
        var nextTitle = document.title.replace(/\b(audiobookshelf|abs)\b/gi, appName);
        if (nextTitle !== document.title) { lastBrandedTitle = nextTitle; document.title = nextTitle; }
      } else if (!document.title.trim()) {
        lastBrandedTitle = appName; document.title = appName;
      } else {
        lastBrandedTitle = document.title;
      }
    }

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
      var verLine1 = document.createElement('span');
      verLine1.textContent = 'NanoHive';
      var verLine2 = document.createElement('span');
      verLine2.textContent = themeVersion;
      verLink.appendChild(verLine1);
      verLink.appendChild(verLine2);
      verLink.title = 'NanoHive ' + themeVersion;
      footer.appendChild(verLink);
    }

    var header = document.querySelector('header[cy-id="appbar"], header');
    if (!header) return;

    var isLoginPage = /\/login\/?$/.test(location.pathname);
    var guestUser = String(pick('guestUsername') || 'guest').toLowerCase();
    var acctBtn = header.querySelector('button[aria-label="Account Menu"]');
    var acctLabel = acctBtn ? (acctBtn.querySelector('span.truncate') || acctBtn) : null;
    var acctName = acctLabel ? (acctLabel.textContent || '').trim().toLowerCase() : '';
    var isGuestSession = isPub && (!acctName || acctName === guestUser);
    root.classList.toggle('nh-abs3-guest', isGuestSession);
    syncCustomizerVisibility(isGuestSession || isLoginPage);
    if (isPub && !isLoginPage && !document.getElementById('nh-abs3-signin')) {
      var a = document.createElement('a');
      a.id = 'nh-abs3-signin';
      a.className = 'nh-abs3-signin';
      a.href = '/_nh/admin-login';
      a.textContent = 'Connexion';
      header.appendChild(a);
    }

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
          if (this.src.indexOf('/_nh/favicon.png') === -1) this.src = '/_nh/favicon.png';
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
              if (node.parentElement && showLogoText) node.parentElement.classList.add('nh-abs3-brand-text');
            }
          }
        }
      }
    }
  }

  // --- Hero Carousel (ABS 3 API powered, mounted on document.body outside React tree) ---
  var heroState = { libId: '', slides: [], idx: 0, timer: null, loading: false, paused: false, failedLibId: '', failedAt: 0, scroller: null, scrollHandler: null };

  function apiFetch(url, opts) {
    return rawFetch ? rawFetch(url, opts) : fetch(url, opts);
  }

  // Sync user's saved NanoHive preferences from /_nh/api/prefs (restores red/black theme, etc.)
  var prefsSynced = false;
  function syncRemotePrefs(tok) {
    if (prefsSynced || !tok) return;
    prefsSynced = true;
    apiFetch('/_nh/api/prefs', { headers: { Authorization: 'Bearer ' + tok }, credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.settings && typeof d.settings === 'object') {
          USR = d.settings;
          recomputeThemeVars();
          applyThemeStyles();
          try { applyFavicon(); } catch (e) {}
          try { applyBranding(); } catch (e) {}
        }
      })
      .catch(function () {});
  }

  function resolveToken() {
    if (capturedToken) { syncRemotePrefs(capturedToken); return Promise.resolve(capturedToken); }
    if (!isPub) return Promise.resolve('');
    return apiFetch('/_nh/api/guest-session?abs3=1', { credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var t = (d && d.ok && d.session && d.session.token) ? d.session.token : '';
        if (t) syncRemotePrefs(t);
        return t;
      })
      .catch(function () { return ''; });
  }

  function fetchHeroSlides(libId) {
    var bp = getBasePath();
    return resolveToken().then(function (tok) {
      var headers = tok ? { Authorization: 'Bearer ' + tok } : {};
      return apiFetch(bp + '/api/libraries/' + encodeURIComponent(libId) + '/recent-episodes?limit=6', { headers: headers, credentials: 'same-origin' })
        .then(function (r) {
          if (r.status === 401 || r.status === 403) { capturedToken = ''; return { unauthorized: true }; }
          return r.ok ? r.json() : null;
        })
        .then(function (d) {
          if (d && d.unauthorized) return [];
          var eps = (d && Array.isArray(d.episodes)) ? d.episodes : [];
          if (eps.length > 0) {
            return eps.map(function (ep) {
              var itemId = ep.libraryItemId || '';
              return {
                kicker: 'Dernier épisode',
                title: ep.title || 'Sans titre',
                sub: (ep.podcast && ep.podcast.metadata && ep.podcast.metadata.title) || formatDuration(ep.duration),
                desc: stripHtml(ep.description),
                duration: formatDuration(ep.duration),
                cover: bp + '/api/items/' + encodeURIComponent(itemId) + '/cover?width=600',
                href: bp + '/item/' + encodeURIComponent(itemId)
              };
            });
          }
          return apiFetch(bp + '/api/libraries/' + encodeURIComponent(libId) + '/items?limit=6&sort=addedAt&desc=1', { headers: headers, credentials: 'same-origin' })
            .then(function (r2) {
              if (r2.status === 401 || r2.status === 403) { capturedToken = ''; return null; }
              return r2.ok ? r2.json() : null;
            })
            .then(function (d2) {
              var items = (d2 && Array.isArray(d2.results)) ? d2.results : [];
              return items.map(function (it) {
                var md = (it.media && it.media.metadata) || {};
                return {
                  kicker: 'Ajout récent',
                  title: md.title || 'Sans titre',
                  sub: md.authorName || md.author || '',
                  desc: stripHtml(md.description),
                  duration: formatDuration(it.media && it.media.duration),
                  cover: bp + '/api/items/' + encodeURIComponent(it.id) + '/cover?width=600',
                  href: bp + '/item/' + encodeURIComponent(it.id)
                };
              });
            });
        })
        .catch(function () { return []; });
    });
  }

  function clearHeroTimer() {
    if (heroState.timer) { clearInterval(heroState.timer); heroState.timer = null; }
  }

  function renderHero(container) {
    if (!container || !heroState.slides.length) return;
    var slide = heroState.slides[heroState.idx] || heroState.slides[0];
    while (container.firstChild) container.removeChild(container.firstChild);

    var bg = document.createElement('div');
    bg.className = 'nh-hero-bg';
    bg.style.backgroundImage = 'url("' + slide.cover.replace(/"/g, '%22') + '")';
    container.appendChild(bg);

    var scrim = document.createElement('div');
    scrim.className = 'nh-hero-scrim';
    container.appendChild(scrim);

    var inner = document.createElement('div');
    inner.className = 'nh-hero-inner';

    var img = document.createElement('img');
    img.className = 'nh-hero-cover';
    img.src = slide.cover;
    img.alt = slide.title;
    inner.appendChild(img);

    var meta = document.createElement('div');
    meta.className = 'nh-hero-meta';

    var kicker = document.createElement('span');
    kicker.className = 'nh-hero-kicker';
    kicker.textContent = slide.duration ? (slide.kicker + ' • ' + slide.duration) : slide.kicker;
    meta.appendChild(kicker);

    var title = document.createElement('h2');
    title.className = 'nh-hero-title';
    title.textContent = slide.title;
    meta.appendChild(title);

    if (slide.sub) {
      var sub = document.createElement('div');
      sub.className = 'nh-hero-sub';
      sub.textContent = slide.sub;
      meta.appendChild(sub);
    }

    if (slide.desc) {
      var desc = document.createElement('p');
      desc.className = 'nh-hero-desc';
      desc.textContent = slide.desc;
      meta.appendChild(desc);
    }

    var actions = document.createElement('div');
    actions.className = 'nh-hero-actions';
    var cta = document.createElement('a');
    cta.className = 'nh-hero-cta';
    cta.href = slide.href;
    cta.textContent = 'Écouter';
    actions.appendChild(cta);
    meta.appendChild(actions);

    inner.appendChild(meta);
    container.appendChild(inner);

    if (heroState.slides.length > 1) {
      var prev = document.createElement('button');
      prev.type = 'button';
      prev.className = 'nh-hero-nav nh-hero-prev';
      prev.setAttribute('aria-label', 'Précédent');
      prev.textContent = '\u2039';
      prev.onclick = function () {
        heroState.idx = (heroState.idx - 1 + heroState.slides.length) % heroState.slides.length;
        renderHero(container);
      };
      container.appendChild(prev);

      var next = document.createElement('button');
      next.type = 'button';
      next.className = 'nh-hero-nav nh-hero-next';
      next.setAttribute('aria-label', 'Suivant');
      next.textContent = '\u203a';
      next.onclick = function () {
        heroState.idx = (heroState.idx + 1) % heroState.slides.length;
        renderHero(container);
      };
      container.appendChild(next);

      var dots = document.createElement('div');
      dots.className = 'nh-hero-dots';
      heroState.slides.forEach(function (_, idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'nh-hero-dot' + (idx === heroState.idx ? ' active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.onclick = function () { heroState.idx = idx; renderHero(container); };
        dots.appendChild(dot);
      });
      container.appendChild(dots);
    }
  }

  function hideHero() {
    root.classList.remove('nh-abs3-hero-on');
    var el = document.getElementById('nh-abs3-hero');
    if (el) el.style.display = 'none';
    if (heroState.scroller && heroState.scrollHandler) {
      try { heroState.scroller.removeEventListener('scroll', heroState.scrollHandler); } catch (e) {}
      heroState.scroller = null;
      heroState.scrollHandler = null;
    }
    clearHeroTimer();
  }

  function positionHero(el, toolbar, scroller) {
    if (!el || !toolbar || !scroller) return;
    var tbRect = toolbar.getBoundingClientRect();
    var scRect = scroller.getBoundingClientRect();
    var hMargin = window.innerWidth <= 720 ? 12 : 20;
    var topMargin = 16;
    var scrollTop = scroller.scrollTop || 0;
    var topPx = tbRect.bottom + topMargin - scrollTop;
    var widthPx = Math.max(240, scRect.width - hMargin * 2);
    el.style.left = (scRect.left + hMargin) + 'px';
    el.style.width = widthPx + 'px';
    el.style.top = topPx + 'px';
    // Clip the hero cleanly below the toolbar as the user scrolls down
    var overlap = Math.max(0, tbRect.bottom - topPx);
    if (overlap > 0) {
      el.style.clipPath = 'inset(' + overlap + 'px 0 0 0 round 18px)';
    } else {
      el.style.clipPath = 'none';
    }
    var h = el.offsetHeight || 250;
    if (overlap >= h + 8) {
      el.style.visibility = 'hidden';
    } else {
      el.style.visibility = 'visible';
    }
    root.style.setProperty('--nh-hero-offset', (h + topMargin + 8) + 'px');
  }

  function ensureHero() {
    if (!showHero) { hideHero(); return; }
    var m = location.pathname.match(/\/library\/([A-Za-z0-9-]+)\/?$/);
    if (!m) {
      hideHero();
      return;
    }
    var libId = m[1];
    var toolbar = document.querySelector('[cy-id="library-toolbar"]');
    if (!toolbar || !toolbar.nextElementSibling || !document.body) return;
    var scroller = toolbar.nextElementSibling;

    var existing = document.getElementById('nh-abs3-hero');
    if (existing && existing.dataset.libId === libId && heroState.slides.length > 0) {
      existing.style.display = 'block';
      root.classList.add('nh-abs3-hero-on');
      positionHero(existing, toolbar, scroller);
      if (heroState.scroller !== scroller) {
        if (heroState.scroller && heroState.scrollHandler) {
          try { heroState.scroller.removeEventListener('scroll', heroState.scrollHandler); } catch (e) {}
        }
        heroState.scroller = scroller;
        heroState.scrollHandler = function () { positionHero(existing, toolbar, scroller); };
        scroller.addEventListener('scroll', heroState.scrollHandler, { passive: true });
      }
      return;
    }
    if (heroState.loading && heroState.libId === libId) return;
    if (heroState.failedLibId === libId && (Date.now() - heroState.failedAt < 30000)) return;

    heroState.loading = true;
    heroState.libId = libId;
    fetchHeroSlides(libId).then(function (slides) {
      if (heroState.libId !== libId) return;
      heroState.loading = false;
      var curMatch = location.pathname.match(/\/library\/([A-Za-z0-9-]+)\/?$/);
      if (!curMatch || curMatch[1] !== libId) return;
      if (!slides.length || !document.body) {
        heroState.failedLibId = libId;
        heroState.failedAt = Date.now();
        return;
      }
      heroState.failedLibId = '';
      heroState.failedAt = 0;
      heroState.slides = slides;
      heroState.idx = 0;

      var el = document.getElementById('nh-abs3-hero');
      if (!el) {
        el = document.createElement('section');
        el.id = 'nh-abs3-hero';
        el.className = 'nh-hero-wrap';
        el.onmouseenter = function () { heroState.paused = true; };
        el.onmouseleave = function () { heroState.paused = false; };
        document.body.appendChild(el);
      }
      el.dataset.libId = libId;
      el.style.display = 'block';
      renderHero(el);
      root.classList.add('nh-abs3-hero-on');

      var tbNow = document.querySelector('[cy-id="library-toolbar"]');
      var scNow = tbNow && tbNow.nextElementSibling;
      if (tbNow && scNow) {
        positionHero(el, tbNow, scNow);
        if (heroState.scroller && heroState.scrollHandler) {
          try { heroState.scroller.removeEventListener('scroll', heroState.scrollHandler); } catch (e) {}
        }
        heroState.scroller = scNow;
        heroState.scrollHandler = function () { positionHero(el, tbNow, scNow); };
        scNow.addEventListener('scroll', heroState.scrollHandler, { passive: true });
      }

      clearHeroTimer();
      if (carouselSeconds > 0 && slides.length > 1) {
        heroState.timer = setInterval(function () {
          if (heroState.paused || el.style.display === 'none') return;
          heroState.idx = (heroState.idx + 1) % heroState.slides.length;
          renderHero(el);
        }, carouselSeconds * 1000);
      }
    });
  }

  window.addEventListener('resize', function () {
    var el = document.getElementById('nh-abs3-hero');
    var tb = document.querySelector('[cy-id="library-toolbar"]');
    var sc = tb && tb.nextElementSibling;
    if (el && el.style.display !== 'none' && tb && sc) positionHero(el, tb, sc);
  }, { passive: true });

  // Hide hero immediately on SPA navigation (never mutate React DOM nodes)
  try {
    ['pushState', 'replaceState'].forEach(function (fn) {
      var orig = history[fn];
      if (typeof orig === 'function') {
        history[fn] = function () {
          var ret = orig.apply(this, arguments);
          setTimeout(function () {
            if (!/\/library\/[A-Za-z0-9-]+\/?$/.test(location.pathname)) hideHero();
            scheduleApply();
          }, 0);
          return ret;
        };
      }
    });
    window.addEventListener('popstate', function () {
      if (!/\/library\/[A-Za-z0-9-]+\/?$/.test(location.pathname)) hideHero();
      scheduleApply();
    });
  } catch (e) {}

  // --- Server default (admin only). The server enforces the admin check on the
  // PUT itself; this only decides whether the button is shown.
  function checkAdmin(tok) {
    if (!tok) return Promise.resolve(false);
    return apiFetch(getBasePath() + '/api/me', { headers: { Authorization: 'Bearer ' + tok }, credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (me) { return !!me && (me.type === 'admin' || me.type === 'root'); })
      .catch(function () { return false; });
  }

  // server-config.json is inlined into a <script> on every page: a "<" in any
  // value (old or new) must never close that tag.
  function serializeForScript(value) {
    return JSON.stringify(value).replace(/</g, '\\u003c');
  }

  // Merge the look over the saved server defaults. A failed or malformed read
  // aborts: writing anyway would wipe publicMode, locks and other settings.
  function publishDefaults(look, statusEl) {
    var tok = capturedToken;
    statusEl.textContent = 'Publication…';
    apiFetch('/_nh/server-config.json', { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('read ' + r.status); return r.json(); })
      .then(function (current) {
        if (!current || typeof current !== 'object' || Array.isArray(current)) throw new Error('bad config');
        var merged = Object.assign({}, current, look);
        delete merged.themeVersion;
        delete merged.guestPassword; // this file is public
        return apiFetch('/_nh/data/server-config.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
          credentials: 'same-origin',
          body: serializeForScript(merged)
        }).then(function (r) {
          if (!r.ok) throw new Error('write ' + r.status);
          SRV = merged;
          statusEl.textContent = 'Appliqué à tout le monde';
        });
      })
      .catch(function (e) {
        console.warn('NanoHive: publishing server defaults failed', e);
        statusEl.textContent = 'Échec de la publication';
      });
  }

  // --- Theme Customizer Panel (non-guest only, zero innerHTML, mounted on document.body) ---
  var FONTS = ['system-ui', 'Spectral', 'Inter', 'Merriweather', 'Lora', 'Montserrat', 'Nunito', 'Ubuntu', 'Playfair Display', 'Fira Sans', 'Work Sans', 'Quicksand'];
  function savePrefs(nextSettings, statusEl) {
    USR = nextSettings;
    recomputeThemeVars();
    applyThemeStyles();
    try { applyFavicon(); } catch (e) {}
    try { applyBranding(); } catch (e) {}
    try { ensureHero(); } catch (e) {}

    var savedKey = 'nh-settings';
    try {
      var tok = capturedToken || localStorage.getItem('token') || '';
      if (tok) {
        var part = tok.split('.')[1];
        if (part) {
          var dec = atob(part.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((part.length + 3) % 4));
          var m = /"(?:userId|sub|id)"\s*:\s*"([^"]+)"/.exec(dec);
          if (m) savedKey = 'nh-settings:' + m[1];
        }
      }
      localStorage.setItem(savedKey, JSON.stringify(nextSettings));
    } catch (e) {}

    if (capturedToken) {
      apiFetch('/_nh/api/prefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + capturedToken },
        credentials: 'same-origin',
        body: JSON.stringify({ ts: Date.now(), settings: nextSettings })
      }).then(function (r) {
        if (statusEl) statusEl.textContent = r.ok ? 'Enregistré sur le serveur' : 'Enregistré en local';
      }).catch(function () {
        if (statusEl) statusEl.textContent = 'Enregistré en local';
      });
    } else if (statusEl) {
      statusEl.textContent = 'Enregistré en local';
    }
  }

  function toggleThemePanel() {
    var existing = document.getElementById('nh-abs3-theme-panel');
    if (existing) { existing.parentNode.removeChild(existing); return; }
    if (!document.body) return;

    var panel = document.createElement('div');
    panel.id = 'nh-abs3-theme-panel';

    var head = document.createElement('div');
    head.className = 'nh-tp-head';
    var h = document.createElement('h3');
    h.className = 'nh-tp-title';
    h.textContent = 'Thème NanoHive';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'nh-tp-close';
    closeBtn.setAttribute('aria-label', 'Fermer');
    closeBtn.textContent = '\u00d7';
    closeBtn.onclick = function () { if (panel.parentNode) panel.parentNode.removeChild(panel); };
    head.appendChild(h);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    function makeField(labelText) {
      var wrap = document.createElement('div');
      wrap.className = 'nh-tp-field';
      var lbl = document.createElement('label');
      lbl.textContent = labelText;
      wrap.appendChild(lbl);
      panel.appendChild(wrap);
      return wrap;
    }

    var themeWrap = makeField('Palette de base');
    var themeSel = document.createElement('select');
    Object.keys(THEMES).forEach(function (k) {
      var opt = document.createElement('option');
      opt.value = k;
      opt.textContent = k;
      if (k === baseThemeKey) opt.selected = true;
      themeSel.appendChild(opt);
    });
    themeWrap.appendChild(themeSel);

    var accWrap = makeField('Couleur d\'accent');
    var accRow = document.createElement('div');
    accRow.className = 'nh-tp-row';
    var accPick = document.createElement('input');
    accPick.type = 'color';
    accPick.value = accent;
    var accTxt = document.createElement('input');
    accTxt.type = 'text';
    accTxt.value = accent;
    accPick.oninput = function () { accTxt.value = accPick.value; };
    accTxt.oninput = function () { if (/^#[a-f\d]{6}$/i.test(accTxt.value.trim())) accPick.value = accTxt.value.trim(); };
    accRow.appendChild(accPick);
    accRow.appendChild(accTxt);
    accWrap.appendChild(accRow);

    var nameWrap = makeField('Nom affiché');
    var nameInp = document.createElement('input');
    nameInp.type = 'text';
    nameInp.value = appName;
    nameWrap.appendChild(nameInp);

    var fontWrap = makeField('Police principale');
    var fontSel = document.createElement('select');
    // Keep a font set elsewhere (2.x panel, NH_MAIN_FONT) selectable, so saving
    // or publishing never silently replaces it with the first entry.
    var listed = FONTS.some(function (f) { return f.toLowerCase() === mainFont.toLowerCase(); });
    (listed ? FONTS : FONTS.concat(mainFont)).forEach(function (f) {
      var opt = document.createElement('option');
      opt.value = f;
      opt.textContent = f;
      if (f.toLowerCase() === mainFont.toLowerCase()) opt.selected = true;
      fontSel.appendChild(opt);
    });
    fontWrap.appendChild(fontSel);

    var scaleWrap = makeField('Taille du texte (0.8 - 1.3)');
    var scaleInp = document.createElement('input');
    scaleInp.type = 'number';
    scaleInp.min = '0.8';
    scaleInp.max = '1.3';
    scaleInp.step = '0.05';
    scaleInp.value = String(fontScaleNum);
    scaleWrap.appendChild(scaleInp);

    var heroLbl = document.createElement('label');
    heroLbl.className = 'nh-tp-check';
    var heroChk = document.createElement('input');
    heroChk.type = 'checkbox';
    heroChk.checked = showHero;
    var heroSpan = document.createElement('span');
    heroSpan.textContent = 'Afficher le carrousel Hero';
    heroLbl.appendChild(heroChk);
    heroLbl.appendChild(heroSpan);
    panel.appendChild(heroLbl);

    var delayWrap = makeField('Délai du carrousel (secondes, 0 = manuel)');
    var delayInp = document.createElement('input');
    delayInp.type = 'number';
    delayInp.min = '0';
    delayInp.max = '120';
    delayInp.step = '1';
    delayInp.value = String(carouselSeconds);
    delayWrap.appendChild(delayInp);

    var actions = document.createElement('div');
    actions.className = 'nh-tp-actions';
    var status = document.createElement('span');
    status.className = 'nh-tp-status';
    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'nh-tp-save';
    saveBtn.textContent = 'Enregistrer';
    function readForm() {
      return {
        baseTheme: Object.prototype.hasOwnProperty.call(THEMES, themeSel.value) ? themeSel.value : 'warm',
        accentColor: safeHex(accTxt.value, accent),
        appName: String(nameInp.value || '').trim(),
        mainFont: safeFont(fontSel.value),
        fontScale: Math.min(1.3, Math.max(0.8, parseFloat(scaleInp.value) || 1.0)),
        showHeroCarousel: !!heroChk.checked,
        carouselTiming: Math.min(120, Math.max(0, parseInt(delayInp.value, 10) || 0))
      };
    }
    saveBtn.onclick = function () {
      savePrefs(Object.assign({}, USR, { _v: 2 }, readForm()), status);
    };
    var allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'nh-tp-save nh-tp-all';
    allBtn.textContent = 'Appliquer à tout le monde';
    allBtn.title = 'Réglage par défaut du serveur. Les comptes ayant leur propre thème le gardent.';
    allBtn.hidden = true;
    allBtn.onclick = function () {
      var look = readForm();
      if (customLogoUrl) look.logoUrl = customLogoUrl;
      savePrefs(Object.assign({}, USR, { _v: 2 }, look), null);
      publishDefaults(look, status);
    };
    checkAdmin(capturedToken).then(function (ok) { allBtn.hidden = !ok; });
    actions.appendChild(status);
    actions.appendChild(saveBtn);
    panel.appendChild(actions);
    panel.appendChild(allBtn);

    document.body.appendChild(panel);
  }

  function syncCustomizerVisibility(hide) {
    if (!document.body) return;
    var btn = document.getElementById('nh-abs3-theme-btn');
    var panel = document.getElementById('nh-abs3-theme-panel');
    if (hide) {
      if (btn) btn.style.display = 'none';
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
      return;
    }
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'nh-abs3-theme-btn';
      btn.textContent = 'Thème';
      btn.onclick = toggleThemePanel;
      document.body.appendChild(btn);
    }
    btn.style.display = 'inline-flex';
  }

  var pendingTimer = null;
  function scheduleApply() {
    if (pendingTimer) return;
    pendingTimer = setTimeout(function () {
      pendingTimer = null;
      try { applyFavicon(); } catch (e) {}
      try { applyBranding(); } catch (e) {}
      try { ensureHero(); } catch (e) {}
    }, 180);
  }

  function startObserver() {
    scheduleApply();
    var target = document.body || root;
    var observer = new MutationObserver(scheduleApply);
    observer.observe(target, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver, { once: true });
  } else {
    startObserver();
  }
})();
