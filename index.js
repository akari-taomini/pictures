import { showVerification } from './verify.js?v=0.1.5';
import { api, bufferAudio } from './netease.js?v=0.1.5';
(() => {
  'use strict';
  const KEY = '__taominiMusic';
  const version = '0.1.5';
  window[KEY]?.destroy?.();

  const host = document.createElement('div');
  host.id = 'taomini-music-root';
  host.style.cssText = 'position:fixed!important;inset:0!important;width:auto!important;height:auto!important;display:block!important;z-index:2147483647!important;pointer-events:none!important;isolation:isolate!important;transform:none!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;max-width:none!important;max-height:none!important';
  const root = host.attachShadow({ mode: 'open' });

  // Ultra-lightweight static SVG grain texture (cached once, zero runtime blur/filter cost)
  const GRAIN_SVG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='0.048'/%3E%3C/svg%3E\")";

  // Unified editorial hairline SVG icon set
  const ICONS = {
    play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.8 2.9L13.1 8l-8.3 5.1V2.9z"/></svg>',
    pause: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" aria-hidden="true"><path d="M5.4 3.2v9.6M10.6 3.2v9.6"/></svg>',
    prev: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M3.4 3.5v9M12.4 3.6L6.1 8l6.3 4.4V3.6z"/></svg>',
    next: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M12.6 3.5v9M3.6 3.6L9.9 8l-6.3 4.4V3.6z"/></svg>',
    queue: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="square" aria-hidden="true"><path d="M2.5 4h11M2.5 8h7.4M2.5 12h5.2"/><circle cx="12.6" cy="11.4" r="1.4" fill="currentColor" stroke="none"/></svg>',
    settings: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><circle cx="8" cy="8" r="2.3"/><path d="M8 1.6v2.1M8 12.3v2.1M1.6 8h2.1M12.3 8h2.1M3.5 3.5l1.5 1.5M11 11l1.5 1.5M12.5 3.5L11 5M5 11l-1.5 1.5"/></svg>',
    sun: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><circle cx="8" cy="8" r="2.7"/><path d="M8 1.8v1.7M8 12.5v1.7M1.8 8h1.7M12.5 8h1.7M3.6 3.6l1.2 1.2M11.2 11.2l1.2 1.2M12.4 3.6l-1.2 1.2M4.8 11.2l-1.2 1.2"/></svg>',
    moon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.15" aria-hidden="true"><path d="M12.4 9.9A5.2 5.2 0 0 1 6.1 3.6a5.4 5.4 0 1 0 6.3 6.3z"/><circle cx="11.6" cy="4.2" r="0.8" fill="currentColor" stroke="none"/></svg>',
    back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true"><path d="M10.1 3.2L5.3 8l4.8 4.8"/></svg>',
    close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square" aria-hidden="true"><path d="M3.8 3.8l8.4 8.4M12.2 3.8l-8.4 8.4"/></svg>',
    search: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><circle cx="7.2" cy="7.2" r="4.6"/><path d="M10.7 10.7L14 14" stroke-linecap="square"/></svg>',
    refresh: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.4-3.5M13 2.8v2.6h-2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // Side view: one upright wing, one foreshortened wing, two fine tail streamers.
  const SWALLOW_SVG = [
    '<path d="M-.5 2 .35 .65Q.65-1.9 3.1-1.85C3.9-5.6 1.7-8.2 3.6-11.8Q5.8-16.5 10.1-19.2L9.5-17.3 10.3-17.8 9.1-15.4 9.9-15.9Q7.6-11.6 8.7-4.1C14.2-8.8 24-8 30-11.3Q29.4-9.9 24.8-8.6L20.5-6.4 21.4-6.4 16.6-4.5 17.5-4.4Q12.6-2.8 9.6 1.2C11.9 6.4 18.3 12 26.2 15.6Q19 13.8 11.3 7.3C10.4 6.7 10.3 7.4 10.8 8.6L14.6 19.8Q13.6 19 9.4 8.7C8 5.1 3.3 5.1 .8 2Z"/>',
    '<path d="M2.8 3.3Q5 4 5.3 1.1Q5.4-.9 8.7-3.8C6.9-.8 7.2 2.1 4.6 3.7ZM9.3-3.9Q14.3-7.1 22-8L12.2-4.9Q10.5-4 9.2-.6Z" fill="var(--bg)" stroke="none" opacity=".88"/>',
  ].join('');

  // A petal has a cupped base, a folded lip and veins that fan out from the calyx.
  function blossom(kind) {
    const peach = kind === 'peach';
    const rim = peach ? '#b86179' : '#8e7467';
    const heart = peach ? '#bd435e' : '#a96749';
    const petals = peach
      ? [[-24,1,1.14],[49,.91,1.26],[119,1.08,1.13],[189,.87,.96],[259,1.06,1.1]]
      : [[-42,1,.99],[29,1.02,1.08],[105,.87,.98],[182,1.05,.75],[248,1.07,.9]];
    const contour = peach
      ? 'M0 1C-3-2-7-6-5-10Q-3.8-13-1-12L.25-10.9Q3.5-14.3 5.1-10C7-6 3.5-2 0 1Z'
      : 'M0 1C-1-1-6-2-6.2-6.6C-6.7-10-3.3-12.5-.7-11.7C2.4-12.9 6.4-10 5.7-6.7Q5-2 0 1Z';
    const tips = [];
    const filaments = [];
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4, r = 3 + i % 4 + (peach ? 1 : 0);
      const x = (Math.cos(a) * r).toFixed(1), y = (Math.sin(a) * r * .82 - .7).toFixed(1);
      filaments.push('M0 1Q' + x * .25 + ' ' + (y - .6).toFixed(1) + ' ' + x + ' ' + y);
      tips.push('M' + x + ' ' + y + 'l.22-.1');
    }
    return petals.map(([angle,w,h], i) =>
      '<g transform="rotate(' + angle + ') scale(' + w + ' ' + h + ')" stroke="' + rim + '" stroke-width=".37">' +
        '<path d="' + contour + '" fill="url(#tm-' + kind + '-petal)"/>' +
        '<path d="M0 0Q-3-4-2-8M0 0Q.8-4 .25-9M0 0Q3-5 4-6" fill="none" opacity=".32"/>' +
        (i % 2 ? '<path d="M0 0Q4-4 4.9-9Q5.8-4 0 0" fill="' + heart + '" opacity=".24" stroke="none"/>'
          : '<path d="M-5-7Q-4.7-11-1.8-10.7Q-4-9-5-7" fill="white" stroke="none"/>') +
      '</g>').join('') +
      '<ellipse cy=".5" rx="2" ry="1.6" fill="' + heart + '"/>' +
      '<path d="' + filaments.join('') + '" stroke="' + heart + '" stroke-width=".4" fill="none"/>' +
      '<path d="' + tips.join('') + '" stroke="#ce893d" stroke-width="1.05" stroke-linecap="round"/>';
  }

  // All particles in a layer share one path. No per-particle DOM nodes or frame callbacks.
  let dustArtwork;
  function starDust() {
    if (dustArtwork) return dustArtwork;
    let seed = 327;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const point = (x,y) => 'M' + x.toFixed(1) + ' ' + y.toFixed(1);
    const layers = [];
    for (const side of ['a','b']) {
      const dust = [[],[],[]], stars = [], rain = [], drops = [];
      for (let i = 0; i < 380; i++) {
        const a = random() * Math.PI * 2;
        const r = 86 + (random() - random()) * (i % 3 ? 6 : 23);
        const pos = point(120 + r * Math.cos(a),120 + r * Math.sin(a));
        if (i % 59 === 0) stars.push(pos + 'm0-3q.3 2.8 2.4 3-2.1.2-2.4 3-.3-2.8-2.4-3 2.1-.2 2.4-3Z');
        else dust[i % 3].push(pos + 'h.08');
      }
      layers.push('<g class="glitter-ring-' + side + '" stroke-linecap="round">',
        ...dust.map((d,i) => '<path stroke="' + (i === 1 ? '#c3d8ff' : '#fff') + '" opacity="' + [.32,.58,.9][i] + '" stroke-width="' + [.62,.82,1.06][i] + '" d="' + d.join('') + '"/>'),
        '<path fill="#fff" d="' + stars.join('') + '"/></g>');
      for (let i = 0; i < 15; i++) {
        const x = 58 + i * 8.4 + random() * 4 + (side === 'b' ? 3 : 0);
        const y = 120 + Math.sqrt(86 ** 2 - (x-120) ** 2);
        const length = 8 + (1 - Math.abs(x-120)/74) * (18 + random() * 52);
        rain.push(point(x,y) + 'v' + length.toFixed(1));
        drops.push(point(x,y+length*.75) + 'v.4');
      }
      layers.push('<g class="rain-' + side + '" stroke-linecap="round"><path stroke="url(#tm-rain-grad)" stroke-width=".69" stroke-dasharray=".2 2 .45 3.4" d="' + rain.join('') + '"/><path stroke="#ecf5ff" stroke-width="1.15" d="' + drops.join('') + '"/></g>');
    }
    dustArtwork = layers.join('');
    return dustArtwork;
  }


  // Dedicated, cohesive architectural & artistic SVG backdrops for every theme
  // Inactive layers are display:none so the browser only renders the active artwork.
  const BACKDROP_SVG = [
    '<svg class="art-backdrop" viewBox="0 0 376 632" preserveAspectRatio="xMidYMid slice" aria-hidden="true">',
      // Shared Bookplate Frame + Corner Registration Marks
      '<g class="art-frame" fill="none">',
        '<rect x="9" y="9" width="358" height="614" stroke="var(--frame-line)" stroke-width="0.7"/>',
        '<path d="M9 22V9h13M354 9h13v13M9 610v13h13M354 623h13v-13" stroke="var(--frame-mark)" stroke-width="1.05"/>',
        '<polygon points="188,6.5 190.5,9 188,11.5 185.5,9" fill="var(--accent)" opacity="0.55"/>',
        '<polygon points="188,620.5 190.5,623 188,625.5 185.5,623" fill="var(--accent)" opacity="0.45"/>',
      '</g>',

      // 1. Paper Gallery (纸本画廊 — 12-Petal Gothic Rose Window, Klein Swallows & Fluted Colonnade)
      '<g class="art-layer art-paper" fill="none">',
        '<g transform="translate(322 104)" opacity="0.64">',
          '<circle r="78" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<circle r="72" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<circle r="48" stroke="var(--art-stroke)" stroke-width="0.58"/>',
          '<circle r="20" stroke="var(--art-accent)" stroke-width="0.75" opacity="0.48"/>',
          '<circle r="9" stroke="var(--art-accent)" stroke-width="0.55" opacity="0.38"/>',
          '<g stroke="var(--art-accent)" stroke-width=".64" opacity=".34">',
          '<path id="tm-lancet" d="M0-21Q-19-48 0-71Q19-48 0-21ZM0-32Q-10-46 0-57Q10-46 0-32Z"/>',
          '<use href="#tm-lancet" transform="rotate(30)"/><use href="#tm-lancet" transform="rotate(60)"/><use href="#tm-lancet" transform="rotate(90)"/>',
          '<use href="#tm-lancet" transform="rotate(120)"/><use href="#tm-lancet" transform="rotate(150)"/><use href="#tm-lancet" transform="rotate(180)"/>',
          '<use href="#tm-lancet" transform="rotate(210)"/><use href="#tm-lancet" transform="rotate(240)"/><use href="#tm-lancet" transform="rotate(270)"/>',
          '<use href="#tm-lancet" transform="rotate(300)"/><use href="#tm-lancet" transform="rotate(330)"/>',
          '</g>',
          '<path d="M20.0 0.0L72.0 0.0 M17.3 10.0L62.4 36.0 M10.0 17.3L36.0 62.4 M0.0 20.0L0.0 72.0 M-10.0 17.3L-36.0 62.4 M-17.3 10.0L-62.4 36.0 M-20.0 0.0L-72.0 0.0 M-17.3 -10.0L-62.4 -36.0 M-10.0 -17.3L-36.0 -62.4 M-0.0 -20.0L-0.0 -72.0 M10.0 -17.3L36.0 -62.4 M17.3 -10.0L62.4 -36.0" stroke="var(--art-stroke-soft)" stroke-width="0.5"/><path d="M48.0 1.7Q67.6 18.1 42.4 22.5 M40.7 25.4Q49.5 49.5 25.4 40.7 M22.5 42.4Q18.1 67.6 1.7 48.0 M-1.7 48.0Q-18.1 67.6 -22.5 42.4 M-25.4 40.7Q-49.5 49.5 -40.7 25.4 M-42.4 22.5Q-67.6 18.1 -48.0 1.7 M-48.0 -1.7Q-67.6 -18.1 -42.4 -22.5 M-40.7 -25.4Q-49.5 -49.5 -25.4 -40.7 M-22.5 -42.4Q-18.1 -67.6 -1.7 -48.0 M1.7 -48.0Q18.1 -67.6 22.5 -42.4 M25.4 -40.7Q49.5 -49.5 40.7 -25.4 M42.4 -22.5Q67.6 -18.1 48.0 -1.7" stroke="var(--art-stroke)" stroke-width="0.68"/><circle cx="60.9" cy="16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="44.5" cy="44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="16.3" cy="60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-16.3" cy="60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-44.5" cy="44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-60.9" cy="16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-60.9" cy="-16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-44.5" cy="-44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="-16.3" cy="-60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="16.3" cy="-60.9" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="44.5" cy="-44.5" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/><circle cx="60.9" cy="-16.3" r="3.4" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<g fill="var(--art-accent)">',
            '<g transform="translate(-63 31) scale(.85)" opacity=".6">', SWALLOW_SVG, '</g>',
            '<g transform="translate(-39 49) rotate(-13) scale(.57)" opacity=".44">', SWALLOW_SVG, '</g>',
            '<g transform="translate(-76 51) rotate(12) scale(.42)" opacity=".34">', SWALLOW_SVG, '</g>',
          '</g>',
        '</g>',
        // Classical Gallery Colonnade Arches with Capitals & Archivolts
        '<g opacity="0.58">',
          '<path d="M18 623V460A64 64 0 0 1 146 460V623" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M26 623V462A56 56 0 0 1 138 462V623" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<path d="M124 623V486A64 64 0 0 1 252 486V623" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
          '<path d="M230 623V460A64 64 0 0 1 358 460V623" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M238 623V462A56 56 0 0 1 350 462V623" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          // Fluted pillar capitals & entablature hairline
          '<path d="M14 460h18M134 460h22M220 460h22M344 460h18" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          '<line x1="18" y1="454" x2="358" y2="454" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<polygon points="82,392 85,396 82,400 79,396" fill="var(--art-accent)" opacity="0.45"/>',
          '<polygon points="294,392 297,396 294,400 291,396" fill="var(--art-accent)" opacity="0.45"/>',
        '</g>',
        // Precision right-edge architectural vernier scale
        '<g stroke="var(--art-stroke)" stroke-width="0.6" opacity="0.45">',
          '<path d="M359 196h8M362 208h5M362 220h5M362 232h5M362 244h5M359 256h8M362 268h5M362 280h5M362 292h5M362 304h5M359 316h8"/>',
        '</g>',
      '</g>',

      // 2. Nocturne Astrolabe (暗夜星穹 — Engraved 36-Tick Armillary Sphere & Lunar Crest)
      '<g class="art-layer art-astrolabe" fill="none">',
        '<g transform="translate(188 264)" opacity="0.62">',
          '<circle r="158" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<circle r="150" stroke="var(--art-stroke-soft)" stroke-width="0.5" stroke-dasharray="1.8 4.8"/>',
          '<circle r="114" stroke="var(--art-stroke)" stroke-width="0.68"/>',
          '<circle r="108" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<g transform="rotate(-24)" stroke="var(--art-accent)" stroke-width=".7">',
          '<path d="M-165 0h25M140 0h25M0-165v24M0 141v24M-135-56l14-13 28 4 14-21 14 4M99 68l16-1 21-19 8 3"/>',
          '<path d="M-135-56h.1M-121-69h.1M-93-65h.1M-79-86h.1M-65-82h.1M99 68h.1M115 67h.1M136 48h.1M144 51h.1" stroke-width="3.2" stroke-linecap="round"/>',
          '</g>',
          '<path d="M150.0 0.0L158.0 0.0 M151.7 26.7L155.6 27.4 M144.7 52.7L148.5 54.0 M129.9 75.0L136.8 79.0 M118.0 99.0L121.0 101.6 M99.0 118.0L101.6 121.0 M75.0 129.9L79.0 136.8 M52.7 144.7L54.0 148.5 M26.7 151.7L27.4 155.6 M0.0 150.0L0.0 158.0 M-26.7 151.7L-27.4 155.6 M-52.7 144.7L-54.0 148.5 M-75.0 129.9L-79.0 136.8 M-99.0 118.0L-101.6 121.0 M-118.0 99.0L-121.0 101.6 M-129.9 75.0L-136.8 79.0 M-144.7 52.7L-148.5 54.0 M-151.7 26.7L-155.6 27.4 M-150.0 0.0L-158.0 0.0 M-151.7 -26.7L-155.6 -27.4 M-144.7 -52.7L-148.5 -54.0 M-129.9 -75.0L-136.8 -79.0 M-118.0 -99.0L-121.0 -101.6 M-99.0 -118.0L-101.6 -121.0 M-75.0 -129.9L-79.0 -136.8 M-52.7 -144.7L-54.0 -148.5 M-26.7 -151.7L-27.4 -155.6 M-0.0 -150.0L-0.0 -158.0 M26.7 -151.7L27.4 -155.6 M52.7 -144.7L54.0 -148.5 M75.0 -129.9L79.0 -136.8 M99.0 -118.0L101.6 -121.0 M118.0 -99.0L121.0 -101.6 M129.9 -75.0L136.8 -79.0 M144.7 -52.7L148.5 -54.0 M151.7 -26.7L155.6 -27.4" stroke="var(--art-accent)" stroke-width="0.65" opacity="0.45"/>',
          '<ellipse rx="154" ry="52" transform="rotate(-24)" stroke="var(--art-stroke-soft)" stroke-width="0.68"/>',
          '<ellipse rx="154" ry="52" transform="rotate(24)" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<polygon points="0,-114 98.7,57 -98.7,57" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<polygon points="0,114 98.7,-57 -98.7,-57" stroke="var(--art-stroke-soft)" stroke-width="0.42" opacity="0.7"/>',
          '<circle cx="139" cy="-62" r="2.6" fill="var(--art-accent)" opacity="0.68"/>',
          '<circle cx="-132" cy="70" r="1.8" fill="#ffffff" opacity="0.52"/>',
        '</g>',
        '<g class="astro-lunar" transform="translate(188 518)" opacity="0.48">',
          '<line x1="-120" y1="0" x2="120" y2="0" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<circle cx="-86" cy="0" r="5" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<path d="M-43-5a5 5 0 0 1 0 10a3.4 5 0 0 0 0-10z" fill="var(--art-accent)" opacity="0.58"/>',
          '<circle cx="0" cy="0" r="7" stroke="var(--art-accent)" stroke-width="0.8"/>',
          '<circle cx="0" cy="0" r="3.8" fill="var(--art-accent)" opacity="0.72"/>',
          '<path d="M43-5a5 5 0 0 0 0 10a3.4 5 0 0 1 0-10z" fill="var(--art-accent)" opacity="0.58"/>',
          '<circle cx="86" cy="0" r="5" stroke="var(--art-stroke)" stroke-width="0.75"/>',
        '</g>',
        '<g opacity="0.58">',
          '<path d="M44 92L72 114L104 100L124 116" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<path d="M330 98L302 120L334 142" fill="none" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<circle cx="44" cy="92" r="1.4" fill="var(--art-accent)"/><circle cx="72" cy="114" r="1.1" fill="var(--art-accent)"/><circle cx="104" cy="100" r="1.3" fill="var(--art-accent)"/><circle cx="124" cy="116" r="0.9" fill="var(--art-accent)"/>',
          '<circle cx="330" cy="98" r="1.4" fill="var(--art-accent)"/><circle cx="302" cy="120" r="1" fill="var(--art-accent)"/><circle cx="334" cy="142" r="1.2" fill="var(--art-accent)"/>',
        '</g>',
      '</g>',

      // 3. Celadon Song Scroll (天青汝瓷 — Baimiao Plum Blossom Branch, Ink-Wash Peaks & Ru Ice-Crackle)
      '<g class="art-layer art-celadon" fill="none">',
        '<defs>',
          '<linearGradient id="tm-celadon-mtn1" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#5a7f8a" stop-opacity="0.16"/>',
            '<stop offset="100%" stop-color="#5a7f8a" stop-opacity="0"/>',
          '</linearGradient>',
          '<linearGradient id="tm-celadon-mtn2" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#365963" stop-opacity="0.12"/>',
            '<stop offset="100%" stop-color="#365963" stop-opacity="0"/>',
          '</linearGradient>',
          '<radialGradient id="tm-plum-petal" cx=".5" cy="1" r=".94">',
            '<stop stop-color="#d7bab0"/><stop offset=".52" stop-color="#f6ebe3"/><stop offset="1" stop-color="#fffdf7"/>',
          '</radialGradient>',
          '<g id="tm-plum-open">',
            blossom('plum'),
          '</g>',
          '<g id="tm-plum-profile">',
            '<path d="M0 2C-5 1-10-1-10-4C-10-8-5-8-2-6C-1-9 3-10 5-7C6-6 6-5 6-4C9-6 12-4 11-1C10 2 4 4 0 2Z" fill="url(#tm-plum-petal)" stroke="#806e68" stroke-width=".55"/>',
            '<path d="M0 2Q-4-1-5-4M0 2Q2-1 2-5M0 2Q5 1 7-2" fill="none" stroke="#aa7666" stroke-width=".53"/>',
            '<path d="M-9-4Q-6-4-4-1Q1-4 3-2T10-2C7 4-5 4-9-4Z" fill="#fff9ee" stroke="#96776d" stroke-width=".45"/>',
            '<path d="M-5-5h.2M2-6h.2M5-4h.2" stroke="#c18134" stroke-width="1.42"/>',
            '<path d="M-4 2Q-1 5 1 7Q2 4 5 2Q1 3-4 2Z" fill="#905d54" opacity=".8"/>',
          '</g>',
          '<g id="tm-plum-bud">',
            '<path d="M0 2C-4 0-4-5-1-6C3-7 4-3 2 0Z" fill="url(#tm-plum-petal)" stroke="#947771" stroke-width=".55"/>',
            '<path d="M-2-1Q0 1 2-1L0 3Z" fill="#926258"/>',
          '</g>',
        '</defs>',
        '<circle cx="306" cy="108" r="44" fill="rgba(255,255,255,0.44)" stroke="var(--art-stroke-soft)" stroke-width=".65"/>',
        '<g stroke-linecap="round" stroke-linejoin="round">',
          '<path d="M362 74C343 78 340 88 323 93C307 99 314 105 293 114C276 124 262 125 244 139C261 123 275 122 292 112C310 102 306 98 322 92C338 85 343 75 362 71Z" fill="#66665b" opacity=".68"/>',
          '<path d="M320 94Q310 83 304 76Q302 73 303 69M294 113Q285 106 284 99M277 121Q263 116 247 114M260 130Q256 128 253 128M284 118Q288 126 284 138" fill="none" stroke="#78776a" stroke-width="1.05" opacity=".8"/>',
          '<path d="M345 80q-6 4-7 7m-31 19-8 6m-25 10-7 4" stroke="#b6aea0" stroke-width=".75" opacity=".7"/>',
          '<path d="M360 74Q347 75 339 84L331 86 325 92 317 94M313 99Q303 107 300 111L288 115M283 100l-7-7-7 1M305 80l-8-1-6-6M255 129l-10 2-7-4" stroke="#5f5142" stroke-width=".78"/>',
          '<path d="M340 84l6-3m-28 13-5 3m-38 26-6 2" stroke="#443b31" stroke-width="1.65"/>',
          '<use href="#tm-plum-bud" transform="translate(291 73) rotate(-48) scale(.78)"/>',
          '<use href="#tm-plum-bud" transform="translate(269 94) rotate(-98) scale(.63)"/>',
          '<use href="#tm-plum-open" transform="translate(284 101) rotate(-15)" opacity=".98"/>',
          '<use href="#tm-plum-open" transform="translate(327 88) rotate(27) scale(.68 .8)" opacity=".86"/>',
          '<use href="#tm-plum-profile" transform="translate(253 125) rotate(-20) scale(.86)"/>',
          '<use href="#tm-plum-profile" transform="translate(286 133) rotate(116) scale(.64)"/>',
          '<use href="#tm-plum-bud" transform="translate(303 70) rotate(-20) scale(.83)"/>',
          '<use href="#tm-plum-bud" transform="translate(248 114) rotate(-67) scale(.7)"/>',
        '</g>',
        // Whisper-soft translucent ink-wash mountain ranges along bottom horizon
        '<path d="M10 622 V516 Q72 466 138 498 Q208 530 282 478 Q326 452 366 488 V622 Z" fill="url(#tm-celadon-mtn1)"/>',
        '<path d="M10 622 V546 Q96 504 184 536 Q268 564 366 518 V622 Z" fill="url(#tm-celadon-mtn2)"/>',
        '<path d="M10 516 Q72 466 138 498 Q208 530 282 478 Q326 452 366 488" stroke="var(--art-stroke-soft)" stroke-width="0.68"/>',
        // Authentic Ru-ware ice-crackle glaze network on upper-left margin
        '<path d="M10 152 L38 172 L24 206 L44 232 M38 172 L64 162 L78 184 M24 206 L10 218" stroke="var(--art-stroke-soft)" stroke-width="0.52" opacity="0.62"/>',
        // Miniature Song cinnabar seal mark in lower-right margin
        '<g opacity="0.46">',
          '<rect x="334" y="454" width="13" height="24" stroke="#b64b3c" stroke-width="0.8"/>',
          '<path d="M337.5 460h6M340.5 460v12M337.5 466h6M337.5 472h6" stroke="#b64b3c" stroke-width="0.6"/>',
        '</g>',
      '</g>',

      // 4. Velvet Baroque Gothic (暗红丝绒 — Cathedral Lancet Arch, Rose Vines & Thorns)
      '<g class="art-layer art-velvet" fill="none">',
        '<defs>',
          '<linearGradient id="tm-rose-wash" x2=".3" y2="1">',
            '<stop stop-color="#b86d78"/><stop offset=".55" stop-color="#8b394d"/><stop offset="1" stop-color="#461f30"/>',
          '</linearGradient>',
          '<g id="tm-velvet-rose" stroke="#d1949b" stroke-width=".58" stroke-linecap="round" stroke-linejoin="round">',
            '<path d="M-10-4C-13-9-7-12-3-10C1-13 7-11 8-8C14-8 14-2 10 1C9 6 3 9-2 7C-8 7-13 3-12-1Q-12-3-10-4Z" fill="url(#tm-rose-wash)"/>',
            '<path d="M-10-4C-6-6-7-9-2-9C2-10 5-6 8-8M-12-1C-6 4-1 3 2 1C7-2 9-1 10 1M-8 4C-3 3-2 7 4 4M-6-2C-4-5 2-7 5-4C7-2 2 1-1 0C-4-1-1-4 2-3" opacity=".83"/>',
            '<path d="M-12-2Q-7 0-6-6C-4-3-1-1 4-2Q-4 5-12-2Z" fill="#833747"/>',
            '<path d="M10-6Q7-1 4-2C1 0-1 4-5 3C0 8 11 3 10-6Z" fill="#5b1e30"/>',
            '<path d="M-5-6Q-3-10 2-7Q5-7 6-4C3-6-1-5-2-3Q-3-5-5-6Z" fill="#a14e5d"/>',
            '<path d="M-1-3Q-4-2-2 0Q1 1 3-3Q1-1-1-3Z" fill="#531729"/>',
            '<path d="M-3 8Q-12 3-16 9Q-11 13-3 8M1 8Q11 9 14 3Q6 2 1 8" fill="#574037" stroke="#bc976e"/>',
            '<path d="M-3 8L-13 9M2 8L11 4" stroke="#dfb681"/>',
            '<path d="M-6 5Q-2 9-2 12Q1 8 6 5Q1 7-6 5Z" fill="#846657" stroke="#b38a78"/>',
          '</g>',
        '</defs>',
        '<g opacity="0.66">',
          '<path d="M24 622 V232 Q24 84 188 26 Q352 84 352 232 V622" stroke="var(--art-stroke)" stroke-width="0.82"/>',
          '<path d="M36 622 V236 Q36 98 188 42 Q340 98 340 236 V622" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          // Pointed cusped cathedral tracery at apex (kept cleanly above Now Playing index)
          '<g class="velvet-apex" opacity="0.54">',
            '<circle cx="188" cy="68" r="15" stroke="var(--art-stroke)" stroke-width="0.62"/>',
            '<path d="M188 48 L190.4 65.6 L208 68 L190.4 70.4 L188 88 L185.6 70.4 L168 68 L185.6 65.6 Z" stroke="var(--art-accent)" stroke-width="0.62" opacity="0.68"/>',
            '<circle cx="188" cy="68" r="1.9" fill="var(--art-accent)" opacity="0.75"/>',
          '</g>',
          // Symmetrical creeping thorny rose vines hugging lower-left & lower-right gothic pillars
          '<g opacity="0.58">',
            '<path d="M24 548 Q42 512 30 472 Q18 436 34 398 M30 472 L46 462 M34 522 L48 516 M32 531Q40 527 42 521" stroke="var(--art-accent)" stroke-width="0.72"/>',
            '<path d="M46 462 Q58 454 54 444 Q44 448 46 462 Z M48 516 Q60 510 56 500 Q46 504 48 516 Z" stroke="var(--art-stroke)" stroke-width="0.6"/>',
            '<use href="#tm-velvet-rose" transform="translate(42 514) rotate(14)"/>',
            // Mirrored right thorny rose vine
            '<g transform="translate(376 0) scale(-1 1)">',
              '<path d="M24 548 Q42 512 30 472 Q18 436 34 398 M30 472 L46 462 M34 522 L48 516 M28 464Q36 447 41 442" stroke="var(--art-accent)" stroke-width="0.72"/>',
              '<path d="M46 462 Q58 454 54 444 Q44 448 46 462 Z M48 516 Q60 510 56 500 Q46 504 48 516 Z" stroke="var(--art-stroke)" stroke-width="0.6"/>',
              '<use href="#tm-velvet-rose" transform="translate(42 435) rotate(19) scale(.8)"/>',
            '</g>',
          '</g>',
        '</g>',
        // Symmetrical Baroque filigree crest near bottom border
        '<g transform="translate(188 552)" opacity="0.56">',
          '<path d="M-112 0 Q-56 -20 0 0 Q56 -20 112 0" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M-112 0 Q-56 20 0 0 Q56 20 112 0" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<polygon points="0,-13 8.5,0 0,13 -8.5,0" stroke="var(--art-accent)" stroke-width="0.75" opacity="0.75"/>',
          '<circle cx="0" cy="0" r="2.1" fill="var(--art-accent)" opacity="0.8"/>',
          '<circle cx="-56" cy="0" r="1.4" fill="var(--art-accent)" opacity="0.5"/>',
          '<circle cx="56" cy="0" r="1.4" fill="var(--art-accent)" opacity="0.5"/>',
        '</g>',
      '</g>',

      // 5. Summer Peach Glasshouse (盛夏白桃 — Botanical Peach Blossom Sprig, Ripples & Conservatory Dome)
      '<g class="art-layer art-peach" fill="none">',
        '<defs>',
          '<radialGradient id="tm-peach-petal" cx=".5" cy="1" r=".98">',
            '<stop stop-color="#e09baa"/><stop offset=".56" stop-color="#f6c7d0"/><stop offset="1" stop-color="#ffedeb"/>',
          '</radialGradient>',
          '<g id="tm-peach-open">',
            blossom('peach'),
          '</g>',
          '<g id="tm-peach-profile">',
            '<path d="M0 3C-6 2-10-1-9-5C-8-8-5-8-3-6C-3-10 3-11 5-7C6-6 6-5 6-4C10-7 13-3 11 0C9 3 3 5 0 3Z" fill="url(#tm-peach-petal)" stroke="#af6b79" stroke-width=".52"/>',
            '<path d="M0 3Q-1 1-5-3M0 3Q2 0 2-5M0 3Q4 2 8-1" stroke="#b56779" stroke-width=".5" fill="none"/>',
            '<path d="M-8-3Q-4-5 1 0Q6-4 10-2C8 4-6 5-8-3Z" stroke="#b55b70" stroke-width=".48" fill="#fce0df"/>',
            '<path d="M-5-4h.1M2-6h.1M8-2h.1" stroke="#c47430" stroke-linecap="round" stroke-width="1.3"/>',
            '<path d="M-4 2Q-1 4 0 7Q2 4 5 3Q1 4-4 2Z" fill="#826b50"/>',
          '</g>',
          '<g id="tm-peach-leaf">',
            '<path d="M0 0C5-4 14-5 24-2C15-1 12 7 0 0Z" fill="#8f9f78" fill-opacity=".36" stroke="#7b895f" stroke-width=".54"/>',
            '<path d="M0 0Q10 0 20-2M7 0l3-2m1 2 3 1" fill="none" stroke="#7b895f" stroke-width=".48" opacity=".74"/>',
            '<path d="M1 0Q11-2 23-2Q12 5 1 0" fill="#698b55" opacity=".4"/>',
            '<path d="M5 0l4 2M10-1l4-2M14-1l3 1" stroke="#687f5f" stroke-width=".36"/>',
          '</g>',
        '</defs>',
        '<g opacity="0.72">',
          // Sunlit pool ripples in upper right
          '<g transform="translate(314 114)">',
            '<circle r="88" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
            '<circle r="66" stroke="var(--art-stroke)" stroke-width="0.7"/>',
            '<circle r="44" stroke="var(--art-accent)" stroke-width="0.6" stroke-dasharray="2.2 4.2" opacity="0.52"/>',
          '</g>',
          '<g transform="translate(8 -14)">',
            '<path d="M350 79C327 88 328 98 303 107C282 116 272 129 241 135M331 92Q325 84 315 82M293 112Q290 102 281 98M274 123Q278 133 285 140" fill="none" stroke="#897561" stroke-width="1.15" stroke-linecap="round"/>',
            '<use href="#tm-peach-leaf" transform="translate(329 94) rotate(63)"/>',
            '<use href="#tm-peach-leaf" transform="translate(279 124) rotate(110) scale(.74)"/>',
            '<use href="#tm-peach-leaf" transform="translate(256 132) rotate(158) scale(.69)"/>',
            '<use href="#tm-peach-open" transform="translate(301 104) rotate(-18)"/>',
            '<use href="#tm-peach-profile" transform="translate(265 125) rotate(-29) scale(.85)"/>',
            '<use href="#tm-peach-profile" transform="translate(317 82) rotate(33) scale(.62)"/>',
            '<path d="M282 99Q275 99 274 94Q278 91 282 95Z" fill="#d38799" stroke="#af6b79" stroke-width=".55"/>',
            '<path d="M229 148Q223 140 217 144C215 150 223 151 229 148M324 121Q331 127 334 119Q330 116 324 121" fill="url(#tm-peach-petal)" stroke="#bb697c" stroke-width=".55"/>',
            '<path d="M218 145Q221 148 228 148M326 121l7-2" stroke="#cc8090" stroke-width=".6"/>',
            '<path d="M247 148C246 144 250 143 252 145C254 147 250 150 247 148Z" fill="#d995a2" opacity=".64"/>',
          '</g>',
        '</g>',
        // Airy Victorian glass conservatory fanlight dome at bottom
        '<g opacity="0.62">',
          '<path d="M22 622 A166 144 0 0 1 354 622" stroke="var(--art-stroke)" stroke-width="0.78"/>',
          '<path d="M50 622 A138 118 0 0 1 326 622" stroke="var(--art-stroke-soft)" stroke-width="0.58"/>',
          '<path d="M84 622 A104 88 0 0 1 292 622" stroke="var(--art-stroke-soft)" stroke-width="0.48" stroke-dasharray="2 4"/>',
          '<line x1="188" y1="478" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<line x1="106" y1="504" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<line x1="270" y1="504" x2="188" y2="622" stroke="var(--art-stroke-soft)" stroke-width="0.45"/>',
          '<circle cx="188" cy="478" r="2.2" fill="var(--art-accent)" opacity="0.55"/>',
        '</g>',
      '</g>',

      // 6. Silver Halide 35mm Film (银盐胶片 — Precision Rangefinder Grid, Frame Marks & Sprockets)
      '<g class="art-layer art-film" fill="none">',
      '<g stroke="var(--art-accent)" stroke-width=".75" opacity=".65" transform="translate(303 93) rotate(-19)">',
      '<circle r="36" stroke-dasharray="1.2 2.57"/><circle r="30"/>',
      '<path d="M-29-8L8-18 21-11M-8-29L18-8 18 8M29-8L8 18-8 18M8 29L-18 8-18-8M-29 8L-8-18 8-18"/>',
      '</g>',
        '<g stroke="var(--art-stroke)" stroke-width="0.6" opacity="0.44">',
          '<rect x="13" y="88" width="5" height="9" rx="1"/><rect x="13" y="138" width="5" height="9" rx="1"/>',
          '<rect x="13" y="188" width="5" height="9" rx="1"/><rect x="13" y="238" width="5" height="9" rx="1"/>',
          '<rect x="13" y="288" width="5" height="9" rx="1"/><rect x="13" y="338" width="5" height="9" rx="1"/>',
          '<rect x="13" y="388" width="5" height="9" rx="1"/><rect x="13" y="438" width="5" height="9" rx="1"/>',
          '<rect x="13" y="488" width="5" height="9" rx="1"/><rect x="13" y="538" width="5" height="9" rx="1"/>',
          '<rect x="358" y="88" width="5" height="9" rx="1"/><rect x="358" y="138" width="5" height="9" rx="1"/>',
          '<rect x="358" y="188" width="5" height="9" rx="1"/><rect x="358" y="238" width="5" height="9" rx="1"/>',
          '<rect x="358" y="288" width="5" height="9" rx="1"/><rect x="358" y="338" width="5" height="9" rx="1"/>',
          '<rect x="358" y="388" width="5" height="9" rx="1"/><rect x="358" y="438" width="5" height="9" rx="1"/>',
          '<rect x="358" y="488" width="5" height="9" rx="1"/><rect x="358" y="538" width="5" height="9" rx="1"/>',
        '</g>',
        '<g stroke="var(--art-stroke-soft)" stroke-width="0.5" stroke-dasharray="2 6" opacity="0.65">',
          '<line x1="130" y1="54" x2="130" y2="578"/><line x1="246" y1="54" x2="246" y2="578"/>',
          '<line x1="26" y1="224" x2="350" y2="224"/><line x1="26" y1="408" x2="350" y2="408"/>',
        '</g>',
        '<g fill="var(--art-stroke)" font-family="ui-monospace,monospace" font-size="6.5" opacity="0.48">',
          '<text x="24" y="134">34A</text><text x="24" y="334">35A</text><text x="24" y="534">36A</text>',
        '</g>',
        '<g transform="translate(188 544)" opacity="0.58">',
          '<line x1="-84" y1="0" x2="84" y2="0" stroke="var(--art-stroke-soft)" stroke-width="0.6"/>',
          '<path d="M-84-4v8M-63-2v4M-42-3.5v7M-21-2v4M0-5.5v11M21-2v4M42-3.5v7M63-2v4M84-4v8" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<polygon points="0,-10 3.2,-5.5 -3.2,-5.5" fill="var(--art-accent)" opacity="0.9"/>',
        '</g>',
      '</g>',

      // 7. Misty Silver Lace (雾霭银蕾 — Rococo Star Drapery, Filigree Rails & Ornate Domed Birdcage)
      '<g class="art-layer art-lace" fill="none">',
        '<defs>',
          '<g id="silver-swag" fill="none">',
            '<path d="M48 144V82 Q48 69 63 69 H146 Q159 69 170 79 M49 79 C72 121 126 119 153 76" stroke="var(--art-stroke)" stroke-width="0.8"/>',
            '<path d="M52 76 C86 106 119 109 151 74" stroke="var(--art-accent)" stroke-width="0.64" opacity="0.56"/>',
            '<path d="M54 79 C82 127 129 122 153 79" stroke="var(--art-accent)" stroke-width="0.83" stroke-dasharray="0.2 2.6" stroke-linecap="round" opacity="0.52"/>',
            '<path d="M68 92v23 M94 104v30 M125 103v16 M146 86v17 M50 112v13" stroke="var(--art-accent)" stroke-width="0.55" stroke-dasharray="0.4 1.5" stroke-linecap="round" opacity="0.58"/>',
            '<g fill="var(--art-accent)">',
              '<path d="M94 130l1.2 3.6 3.6 1.2-3.6 1.2-1.2 3.6-1.2-3.6-3.6-1.2 3.6-1.2Z" opacity="0.85"/>',
              '<path d="M68 114l1.8 2.8-1.8 2.8-1.8-2.8ZM125 118l1.4 2.4-1.4 2.4-1.4-2.4Z" opacity="0.7"/>',
              '<circle cx="146" cy="104" r="1.3" opacity="0.72"/><circle cx="50" cy="126" r="1.05" opacity="0.7"/>',
              '<path d="M57 75l1.1 3.5 3.5 1.1-3.5 1.1-1.1 3.5-1.1-3.5-3.5-1.1 3.5-1.1Z" opacity="0.9"/>',
            '</g>',
          '</g>',
        '</defs>',
        '<g opacity="0.8">',
          '<use href="#silver-swag"/><use href="#silver-swag" transform="translate(376 0) scale(-1 1)"/>',
          '<path d="M173 72Q188 99 203 72 M176 74Q188 91 200 74" stroke="var(--art-accent)" stroke-width="0.6" opacity="0.58" stroke-dasharray="0.4 2.2" stroke-linecap="round"/>',
          '<path d="M188 66l1.3 4.7 4.7 1.3-4.7 1.3-1.3 4.7-1.3-4.7-4.7-1.3 4.7-1.3Z" fill="var(--art-accent)"/>',
        '</g>',
        // Finely detailed Victorian wrought-iron domed birdcage veiled in lower-right mist
        '<g class="lace-cage" transform="translate(284 404)" opacity="0.46">',
          // Hanging chain & scroll finial hook
          '<line x1="32" y1="-26" x2="32" y2="-4" stroke="var(--art-stroke-soft)" stroke-width="0.55" stroke-dasharray="1.8 2.2"/>',
          '<circle cx="32" cy="-2" r="3" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          '<path d="M24 5 Q32 -1 40 5" stroke="var(--art-stroke)" stroke-width="0.7"/>',
          // Ornate domed cage body & curved ribs
          '<path d="M6 38 C6 14 20 5 32 5 C44 5 58 14 58 38 V92 H6 Z" stroke="var(--art-stroke)" stroke-width="0.85"/>',
          '<path d="M15 15 C15 24 15 38 15 92 M24 8 V92 M32 5 V92 M40 8 V92 M49 15 V92" stroke="var(--art-stroke-soft)" stroke-width="0.52"/>',
          // Horizontal ornate fretwork bands
          '<line x1="6" y1="38" x2="58" y2="38" stroke="var(--art-stroke)" stroke-width="0.75"/>',
          '<path d="M6 42 Q12.5 46 19 42 Q25.5 46 32 42 Q38.5 46 45 42 Q51.5 46 58 42" stroke="var(--art-stroke-soft)" stroke-width="0.55"/>',
          '<line x1="6" y1="78" x2="58" y2="78" stroke="var(--art-stroke)" stroke-width="0.65"/>',
          // Arched cage door & tiny perched bird silhouette
          '<path d="M23 78 V60 A9 9 0 0 1 41 60 V78" stroke="var(--art-stroke)" stroke-width="0.72"/>',
          '<path d="M29 66 Q33 62 37 64 Q35 68 30 69 L27 71" stroke="var(--art-accent)" stroke-width="0.65" opacity="0.72"/>',
          // Base pedestal & misty water reflection
          '<path d="M3 92 H61 L58 96 H6 Z" stroke="var(--art-stroke)" stroke-width="0.65"/>',
          '<ellipse cx="32" cy="100" rx="38" ry="4.5" stroke="var(--art-stroke-soft)" stroke-width="0.52"/>',
        '</g>',
        // Soft drifting mist ripples along lower horizon
        '<g opacity="0.34">',
          '<path d="M18 524 Q104 510 192 526 T358 518" stroke="var(--art-stroke-soft)" stroke-width="0.65"/>',
          '<path d="M18 544 Q132 534 238 548 T358 540" stroke="var(--art-stroke-soft)" stroke-width="0.5"/>',
          '<circle cx="42" cy="464" r="1.4" fill="var(--art-accent)" opacity="0.6"/>',
          '<circle cx="64" cy="492" r="1" fill="var(--art-accent)" opacity="0.45"/>',
        '</g>',
      '</g>',

      // 8. Starlight Glitter (点亮星光 · 小翅膀与星尘)
      '<g class="art-layer art-stardust" fill="none">',
        '<defs>',
          '<g id="starlight-wing" stroke-linejoin="round" stroke-linecap="round">',
            '<path d="M32 19C34 10 24 10 17 8Q8 6 4 1C.7-.9-1 6 3 10Q5 13 10 14C8 18 11 21 16 20C16 25 22 26 26 23Q32 25 32 19Z" stroke="#eff7ff" stroke-width="1.15" fill="#ccddff" fill-opacity=".12"/>',
            '<path d="M4 5C6 10 14 11 18 12M10 14Q16 14 19 17M16 20Q19 18 21 20M26 23C19 23 19 14 25 14C30 14 30 20 26 20Q24 20 25 18" stroke="#dbedff" stroke-width=".9"/>',
            '<path d="M39 12Q39 18 44 18Q39 18 39 24Q39 18 34 18Q39 18 39 12Z" fill="#fff"/>',
          '</g>',
        '</defs>',
        '<g class="stardust-wings">',
          '<use href="#starlight-wing" transform="translate(55 78) scale(0.88)"/>',
          '<use href="#starlight-wing" transform="translate(321 78) scale(-0.88 0.88)"/>',
        '</g>',
        '<g fill="#ffffff">',
          '<circle cx="34" cy="60" r="0.95" opacity="0.6"/><circle cx="114" cy="66" r="0.75" opacity="0.45"/>',
          '<circle cx="262" cy="62" r="0.88" opacity="0.52"/><circle cx="342" cy="68" r="1.05" opacity="0.64"/>',
          '<circle cx="26" cy="186" r="0.85" opacity="0.48"/><circle cx="350" cy="198" r="1" opacity="0.54"/>',
          '<circle cx="34" cy="342" r="1.05" opacity="0.45"/><circle cx="344" cy="358" r="0.9" opacity="0.5"/>',
          '<circle cx="48" cy="476" r="0.95" opacity="0.44"/><circle cx="328" cy="488" r="1.15" opacity="0.48"/>',
          '<circle cx="94" cy="540" r="0.75" opacity="0.38"/><circle cx="288" cy="534" r="0.85" opacity="0.42"/>',
          '<path d="M340 278 L341.2 281.4 L344.6 282.6 L341.2 283.8 L340 287.2 L338.8 283.8 L335.4 282.6 L338.8 281.4 Z" opacity="0.6"/>',
          '<path d="M36 266 L37.2 269.4 L40.6 270.6 L37.2 271.8 L36 275.2 L34.8 271.8 L31.4 270.6 L34.8 269.4 Z" opacity="0.54"/>',
        '</g>',
      '</g>',
      '<g class="art-layer art-netease" fill="none">',
      '<g stroke="var(--art-stroke)" stroke-width=".82">',
      '<circle cx="298" cy="119" r="58"/><circle cx="298" cy="119" r="62" stroke-dasharray=".8 3.1"/>',
      '<path id="tm-tide" d="M-4 485Q26 466 52 485T108 485T164 485T220 485T276 485T332 485T388 485M-4 489Q26 470 52 489T108 489T164 489T220 489T276 489T332 489T388 489"/>',
      '<use href="#tm-tide" transform="translate(-18 14)"/><use href="#tm-tide" transform="translate(0 28)"/>',
      '<path d="M249 113h34q8 0 8-6t-8-6q-3-10-15-5m28 33h32q5-12 15-4h23M33 105h55m-66 6h47"/>',
      '</g>',
      '<g transform="translate(320 87) rotate(6)" opacity=".56" stroke="var(--accent)" stroke-linejoin="round">',
      '<rect x="-13" y="-15" width="26" height="30" rx="2" stroke-width="1.6"/>',
      '<path d="M-9-5Q0-9 0-12Q3-7 9-6M-5-5H5M0-4V3H-3M-9-1H9M-5 0L-9 3M5 0L9 3M-9 6H9M-5 4V6M5 4V6M-7 9H7V12H-7Z" stroke-width="1.4"/>',
      '</g></g>',
      '<g class="art-layer art-tavern" opacity=".46" fill="none" stroke="var(--art-accent)" stroke-width=".85">',
      '<g id="tm-corner" transform="translate(22 64)">',
      '<path d="M0 68V0H68M4 52V4H52M4 40C5 21 31 28 23 13S3 15 12 18Q17 18 16 14M38 4Q29 24 13 29"/>',
      '<path d="M4 40Q22 37 26 23Q14 25 4 40M26 21Q41 21 45 7Q32 8 26 21" fill="var(--art-accent)"/>',
      '</g>',
      '<use href="#tm-corner" transform="translate(376 0) scale(-1 1)"/>',
      '<use href="#tm-corner" transform="translate(0 632) scale(1 -1)"/>',
      '<use href="#tm-corner" transform="translate(376 632) scale(-1 -1)"/>',
      '</g>',
    '</svg>'
  ].join('');

  const CSS = `
    :host {
      --font-serif: "Baskerville", "Palatino Linotype", "Georgia", "Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif;
      --font-sans: var(--music-font, var(--mainFontFamily, -apple-system, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif));
      --font-mono: ui-monospace, "SF Mono", "Cascadia Mono", "Menlo", monospace;
      font: 12.5px/1.55 var(--font-sans);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;

      /* ========== Theme 1: Atelier Paper & Klein Blue (纸本画廊) ========== */
      --bg: #f3f0e8;
      --bg-elevated: rgba(243, 240, 232, 0.92);
      --bg-surface: rgba(27, 29, 34, 0.028);
      --bg-card: rgba(255, 254, 250, 0.58);
      --fg: #1a1c22;
      --muted: #696b73;
      --faint: rgba(26, 28, 34, 0.42);
      --line: rgba(26, 28, 34, 0.12);
      --line-strong: rgba(26, 28, 34, 0.28);
      --accent: #1a3fd8;
      --accent-soft: rgba(26, 63, 216, 0.085);
      --accent-glow: rgba(26, 63, 216, 0.16);
      --accent-fg: #f6f4ee;
      --soft: rgba(26, 28, 34, 0.048);
      --error: #b8332a;
      --veil:
        linear-gradient(128deg, rgba(255, 253, 247, 0.72) 0%, rgba(255, 253, 247, 0) 42%),
        radial-gradient(ellipse 75% 48% at 88% 8%, rgba(26, 63, 216, 0.065), transparent 65%),
        radial-gradient(ellipse 85% 55% at 15% 96%, rgba(168, 152, 124, 0.11), transparent 70%);
      --frame-line: rgba(26, 28, 34, 0.09);
      --frame-mark: rgba(26, 28, 34, 0.36);
      --art-stroke: rgba(26, 28, 34, 0.15);
      --art-stroke-soft: rgba(26, 28, 34, 0.08);
      --art-accent: #1a3fd8;
      --ball-bg: rgba(244, 241, 234, 0.96);
      --panel-shadow: 0 22px 58px rgba(18, 22, 34, 0.18), 0 2px 10px rgba(18, 22, 34, 0.06);
      color: var(--fg);
    }

    /* ========== Theme 2: Nocturne Mist & Silver Astrolabe (暗夜星穹) ========== */
    :host([data-skin="astrolabe"]) {
      --bg: #111219;
      --bg-elevated: rgba(17, 18, 25, 0.93);
      --bg-surface: rgba(236, 234, 246, 0.036);
      --bg-card: rgba(26, 27, 38, 0.56);
      --fg: #edeaf4;
      --muted: #8f8da0;
      --faint: rgba(237, 234, 244, 0.38);
      --line: rgba(237, 234, 244, 0.12);
      --line-strong: rgba(237, 234, 244, 0.28);
      --accent: #cbc6f0;
      --accent-soft: rgba(203, 198, 240, 0.11);
      --accent-glow: rgba(203, 198, 240, 0.22);
      --accent-fg: #111219;
      --soft: rgba(237, 234, 244, 0.06);
      --error: #e89090;
      --veil:
        radial-gradient(ellipse 80% 54% at 20% 14%, rgba(132, 124, 176, 0.22), transparent 62%),
        radial-gradient(ellipse 74% 58% at 86% 78%, rgba(82, 92, 134, 0.19), transparent 64%),
        radial-gradient(ellipse 56% 40% at 50% 42%, rgba(186, 180, 224, 0.07), transparent 66%),
        linear-gradient(180deg, rgba(24, 24, 34, 0.55) 0%, rgba(13, 14, 20, 0.85) 100%);
      --frame-line: rgba(237, 234, 244, 0.09);
      --frame-mark: rgba(203, 198, 240, 0.42);
      --art-stroke: rgba(237, 234, 244, 0.16);
      --art-stroke-soft: rgba(237, 234, 244, 0.085);
      --art-accent: #cbc6f0;
      --ball-bg: rgba(18, 19, 27, 0.94);
      --panel-shadow: 0 26px 64px rgba(0, 0, 0, 0.58), 0 0 0 1px rgba(237, 234, 244, 0.14);
    }

    /* ========== Theme 3: Song Ru-Ware Celadon (天青汝瓷 · 烟雨瓷白) ========== */
    :host([data-skin="celadon"]) {
      --bg: #eef1f0;
      --bg-elevated: rgba(238, 241, 240, 0.94);
      --bg-surface: rgba(31, 43, 48, 0.028);
      --bg-card: rgba(252, 254, 253, 0.68);
      --fg: #1f2a2e;
      --muted: #6c7a7e;
      --faint: rgba(31, 42, 46, 0.42);
      --line: rgba(31, 42, 46, 0.11);
      --line-strong: rgba(31, 42, 46, 0.25);
      --accent: #3d6b76;
      --accent-soft: rgba(61, 107, 118, 0.085);
      --accent-glow: rgba(61, 107, 118, 0.16);
      --accent-fg: #f6f9f9;
      --soft: rgba(31, 42, 46, 0.045);
      --error: #b64b3c;
      --veil:
        linear-gradient(135deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0) 48%),
        radial-gradient(ellipse 74% 50% at 86% 12%, rgba(124, 162, 174, 0.14), transparent 64%),
        radial-gradient(ellipse 84% 48% at 14% 94%, rgba(154, 176, 176, 0.16), transparent 68%);
      --frame-line: rgba(31, 42, 46, 0.085);
      --frame-mark: rgba(61, 107, 118, 0.42);
      --art-stroke: rgba(31, 42, 46, 0.14);
      --art-stroke-soft: rgba(31, 42, 46, 0.085);
      --art-accent: #3d6b76;
      --ball-bg: rgba(240, 243, 242, 0.96);
      --panel-shadow: 0 22px 58px rgba(22, 34, 38, 0.15), 0 2px 10px rgba(22, 34, 38, 0.05);
    }

    /* ========== Theme 4: Velvet Baroque Gothic (暗红丝绒) ========== */
    :host([data-skin="velvet"]) {
      --bg: #130c0f;
      --bg-elevated: rgba(19, 12, 15, 0.94);
      --bg-surface: rgba(240, 228, 218, 0.036);
      --bg-card: rgba(34, 19, 24, 0.56);
      --fg: #f2e8df;
      --muted: #9e8a87;
      --faint: rgba(242, 232, 223, 0.38);
      --line: rgba(212, 175, 122, 0.15);
      --line-strong: rgba(212, 175, 122, 0.34);
      --accent: #d4af7a;
      --accent-soft: rgba(212, 175, 122, 0.12);
      --accent-glow: rgba(176, 48, 66, 0.28);
      --accent-fg: #170d10;
      --soft: rgba(242, 232, 223, 0.06);
      --error: #e87a7a;
      --veil:
        radial-gradient(ellipse 76% 52% at 50% 10%, rgba(146, 34, 52, 0.26), transparent 64%),
        radial-gradient(ellipse 72% 54% at 85% 84%, rgba(112, 24, 42, 0.22), transparent 66%),
        radial-gradient(ellipse 56% 42% at 18% 72%, rgba(212, 175, 122, 0.075), transparent 64%),
        linear-gradient(180deg, rgba(28, 14, 19, 0.5) 0%, rgba(13, 8, 10, 0.88) 100%);
      --frame-line: rgba(212, 175, 122, 0.12);
      --frame-mark: rgba(212, 175, 122, 0.5);
      --art-stroke: rgba(212, 175, 122, 0.19);
      --art-stroke-soft: rgba(212, 175, 122, 0.095);
      --art-accent: #d4af7a;
      --ball-bg: rgba(21, 13, 16, 0.95);
      --panel-shadow: 0 28px 66px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(212, 175, 122, 0.18);
    }

    /* ========== Theme 5: Summer Peach Glasshouse (盛夏白桃) ========== */
    :host([data-skin="peach"]) {
      --bg: #faf2f0;
      --bg-elevated: rgba(250, 242, 240, 0.93);
      --bg-surface: rgba(58, 34, 38, 0.028);
      --bg-card: rgba(255, 251, 250, 0.68);
      --fg: #2f2023;
      --muted: #8a7074;
      --faint: rgba(47, 32, 35, 0.4);
      --line: rgba(168, 96, 106, 0.14);
      --line-strong: rgba(168, 96, 106, 0.3);
      --accent: #d45d6e;
      --accent-soft: rgba(212, 93, 110, 0.095);
      --accent-glow: rgba(212, 93, 110, 0.18);
      --accent-fg: #fff8f7;
      --soft: rgba(212, 93, 110, 0.055);
      --error: #c73848;
      --veil:
        linear-gradient(132deg, rgba(255, 252, 251, 0.78) 0%, rgba(255, 252, 251, 0) 46%),
        radial-gradient(ellipse 76% 52% at 88% 12%, rgba(244, 152, 162, 0.18), transparent 64%),
        radial-gradient(ellipse 84% 52% at 14% 90%, rgba(248, 198, 174, 0.22), transparent 68%);
      --frame-line: rgba(168, 96, 106, 0.11);
      --frame-mark: rgba(212, 93, 110, 0.46);
      --art-stroke: rgba(168, 96, 106, 0.18);
      --art-stroke-soft: rgba(168, 96, 106, 0.095);
      --art-accent: #d45d6e;
      --ball-bg: rgba(252, 245, 243, 0.96);
      --panel-shadow: 0 22px 58px rgba(84, 38, 46, 0.14), 0 2px 10px rgba(84, 38, 46, 0.05);
    }

    /* ========== Theme 6: Silver Halide 35mm Film (银盐胶片) ========== */
    :host([data-skin="film"]) {
      --bg: #141517;
      --bg-elevated: rgba(20, 21, 23, 0.94);
      --bg-surface: rgba(240, 242, 245, 0.035);
      --bg-card: rgba(30, 32, 36, 0.58);
      --fg: #edf0f2;
      --muted: #8b9098;
      --faint: rgba(237, 240, 242, 0.36);
      --line: rgba(237, 240, 242, 0.12);
      --line-strong: rgba(237, 240, 242, 0.28);
      --accent: #e05a3a;
      --accent-soft: rgba(224, 90, 58, 0.13);
      --accent-glow: rgba(224, 90, 58, 0.24);
      --accent-fg: #fdf9f7;
      --soft: rgba(237, 240, 242, 0.06);
      --error: #f0745a;
      --veil:
        radial-gradient(ellipse 76% 52% at 50% 42%, rgba(255, 255, 255, 0.05), transparent 66%),
        radial-gradient(ellipse 68% 48% at 88% 10%, rgba(224, 90, 58, 0.08), transparent 60%),
        linear-gradient(180deg, rgba(26, 28, 31, 0.5) 0%, rgba(14, 15, 17, 0.88) 100%);
      --frame-line: rgba(237, 240, 242, 0.1);
      --frame-mark: rgba(237, 240, 242, 0.42);
      --art-stroke: rgba(237, 240, 242, 0.16);
      --art-stroke-soft: rgba(237, 240, 242, 0.08);
      --art-accent: #e05a3a;
      --ball-bg: rgba(20, 21, 23, 0.95);
      --panel-shadow: 0 26px 64px rgba(0, 0, 0, 0.62), 0 0 0 1px rgba(237, 240, 242, 0.12);
    }

    /* ========== Theme 9: Misty Silver Lace (雾霭银蕾 · 银丝蝶影) ========== */
    :host([data-skin="lace"]) {
      --bg: #262b36;
      --bg-elevated: rgba(34, 39, 50, 0.93);
      --bg-surface: rgba(235, 241, 250, 0.045);
      --bg-card: rgba(46, 53, 66, 0.56);
      --fg: #eef2f8;
      --muted: #a6b0c2;
      --faint: rgba(238, 242, 248, 0.42);
      --line: rgba(216, 228, 245, 0.16);
      --line-strong: rgba(216, 228, 245, 0.34);
      --accent: #c5dcf5;
      --accent-soft: rgba(197, 220, 245, 0.13);
      --accent-glow: rgba(185, 212, 245, 0.26);
      --accent-fg: #1d222c;
      --soft: rgba(238, 242, 248, 0.07);
      --error: #f09c9c;
      --veil:
        radial-gradient(ellipse 84% 52% at 50% 100%, rgba(164, 174, 192, 0.34), transparent 68%),
        radial-gradient(ellipse 68% 48% at 50% 34%, rgba(197, 220, 245, 0.11), transparent 64%),
        linear-gradient(180deg, rgba(28, 32, 42, 0.86) 0%, rgba(46, 52, 66, 0.72) 56%, rgba(84, 92, 108, 0.72) 100%);
      --frame-line: rgba(216, 228, 245, 0.13);
      --frame-mark: rgba(216, 228, 245, 0.48);
      --art-stroke: rgba(226, 236, 250, 0.28);
      --art-stroke-soft: rgba(226, 236, 250, 0.15);
      --art-accent: #d8e9fc;
      --ball-bg: rgba(34, 39, 50, 0.94);
      --panel-shadow: 0 26px 64px rgba(10, 14, 24, 0.56), 0 0 0 1px rgba(216, 228, 245, 0.18);
    }

    /* ========== Theme 10: Starlight Glitter (点亮星光 · 漫天星尘) ========== */
    :host([data-skin="stardust"]) {
      --bg: #0c1226;
      --bg-elevated: rgba(12, 18, 38, 0.93);
      --bg-surface: rgba(224, 234, 255, 0.042);
      --bg-card: rgba(20, 30, 60, 0.56);
      --fg: #f1f5ff;
      --muted: #93a2c4;
      --faint: rgba(241, 245, 255, 0.4);
      --line: rgba(198, 218, 255, 0.15);
      --line-strong: rgba(198, 218, 255, 0.34);
      --accent: #d9e7ff;
      --accent-soft: rgba(217, 231, 255, 0.13);
      --accent-glow: rgba(164, 200, 255, 0.34);
      --accent-fg: #0c1226;
      --soft: rgba(241, 245, 255, 0.07);
      --error: #f09595;
      --veil:
        radial-gradient(ellipse 74% 48% at 50% 34%, rgba(104, 142, 232, 0.24), transparent 64%),
        radial-gradient(ellipse 76% 54% at 18% 82%, rgba(62, 86, 168, 0.24), transparent 66%),
        radial-gradient(ellipse 68% 46% at 84% 16%, rgba(124, 152, 224, 0.16), transparent 62%),
        linear-gradient(180deg, rgba(11, 17, 36, 0.72) 0%, rgba(18, 29, 62, 0.65) 54%, rgba(8, 12, 26, 0.92) 100%);
      --frame-line: rgba(198, 218, 255, 0.11);
      --frame-mark: rgba(217, 231, 255, 0.48);
      --art-stroke: rgba(217, 231, 255, 0.26);
      --art-stroke-soft: rgba(217, 231, 255, 0.13);
      --art-accent: #e8f1ff;
      --ball-bg: rgba(13, 20, 42, 0.95);
      --panel-shadow: 0 28px 66px rgba(0, 4, 18, 0.68), 0 0 0 1px rgba(198, 218, 255, 0.18);
    }

    /* ========== Theme 7: Tavern Editorial (跟随酒馆构成) ========== */
    :host([data-skin="tavern"]) {
      --bg: var(--SmartThemeBlurTintColor, #1e1f26);
      --bg-elevated: var(--SmartThemeBlurTintColor, #1e1f26);
      --bg-surface: color-mix(in srgb, var(--fg) 4%, transparent);
      --bg-card: color-mix(in srgb, var(--fg) 5.5%, transparent);
      --fg: var(--SmartThemeBodyColor, #ececef);
      --muted: color-mix(in srgb, var(--fg) 56%, transparent);
      --faint: color-mix(in srgb, var(--fg) 36%, transparent);
      --line: color-mix(in srgb, var(--fg) 14%, transparent);
      --line-strong: color-mix(in srgb, var(--fg) 30%, transparent);
      --accent: var(--SmartThemeQuoteColor, #9fb4ff);
      --accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);
      --accent-glow: color-mix(in srgb, var(--accent) 22%, transparent);
      --accent-fg: var(--bg);
      --soft: color-mix(in srgb, var(--fg) 6.5%, transparent);
      --error: #ef9090;
      --veil: radial-gradient(ellipse 72% 48% at 82% 14%, color-mix(in srgb, var(--accent) 11%, transparent), transparent 64%);
      --frame-line: color-mix(in srgb, var(--fg) 10%, transparent);
      --frame-mark: color-mix(in srgb, var(--accent) 48%, transparent);
      --art-stroke: color-mix(in srgb, var(--fg) 15%, transparent);
      --art-stroke-soft: color-mix(in srgb, var(--fg) 8%, transparent);
      --art-accent: var(--accent);
      --ball-bg: var(--bg);
      --panel-shadow: 0 22px 54px rgba(0, 0, 0, 0.36);
    }

    /* ========== Theme 8: Crimson Editorial Paper (复古朱砂纸本) ========== */
    :host([data-skin="netease"]) {
      --bg: #f6f2eb;
      --bg-elevated: rgba(246, 242, 235, 0.93);
      --bg-surface: rgba(36, 26, 24, 0.028);
      --bg-card: rgba(255, 252, 246, 0.6);
      --fg: #231b19;
      --muted: #786b66;
      --faint: rgba(35, 27, 25, 0.42);
      --line: rgba(35, 27, 25, 0.12);
      --line-strong: rgba(35, 27, 25, 0.28);
      --accent: #bf3028;
      --accent-soft: rgba(191, 48, 40, 0.085);
      --accent-glow: rgba(191, 48, 40, 0.16);
      --accent-fg: #f7f3ec;
      --soft: rgba(35, 27, 25, 0.048);
      --error: #bf3028;
      --veil:
        linear-gradient(128deg, rgba(255, 251, 245, 0.72) 0%, rgba(255, 251, 245, 0) 44%),
        radial-gradient(ellipse 72% 48% at 88% 10%, rgba(191, 48, 40, 0.06), transparent 64%),
        radial-gradient(ellipse 80% 52% at 15% 94%, rgba(176, 146, 120, 0.12), transparent 68%);
      --frame-line: rgba(35, 27, 25, 0.09);
      --frame-mark: rgba(191, 48, 40, 0.4);
      --art-stroke: rgba(35, 27, 25, 0.14);
      --art-stroke-soft: rgba(35, 27, 25, 0.075);
      --art-accent: #bf3028;
      --ball-bg: rgba(246, 242, 235, 0.96);
      --panel-shadow: 0 22px 58px rgba(36, 20, 18, 0.18);
    }

    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button, input, select { font: inherit; color: inherit; }
    button {
      cursor: pointer;
      background: transparent;
      border: 0;
      border-radius: 2px;
      padding: 6px 8px;
      transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.18s ease, opacity 0.18s ease;
    }
    button:hover { background: var(--soft); }
    button:active { opacity: 0.74; }
    button:disabled { opacity: 0.4; cursor: default; }
    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 1px solid var(--accent);
      outline-offset: 1px;
    }
    svg { display: block; }

    /* Pause animations inside closed panel to save battery & GPU */
    .panel:not([open]) * { animation-play-state: paused !important; }

    /* ========== Theme-Synchronized Bespoke Floating Charms (9 Artisan SVG Styles) ========== */
    .ball {
      position: absolute;
      z-index: 2;
      pointer-events: auto !important;
      touch-action: none;
      user-select: none;
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--fg);
      padding: 0;
      overflow: visible;
      transition: width 0.22s ease, height 0.22s ease, transform 0.2s ease;
    }
    .ball:hover { background: transparent; transform: scale(1.06); }
    .ball:active { opacity: 0.88; transform: scale(0.95); }

    .ball-shell {
      position: relative;
      width: 100%;
      height: 100%;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: var(--ball-bg);
      border: 1px solid var(--line-strong);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.24), 0 0 0 1px rgba(255, 255, 255, 0.09) inset;
      transition: border-color 0.22s ease, box-shadow 0.22s ease, border-radius 0.22s ease;
    }
    .ball.playing .ball-shell {
      border-color: var(--accent);
      box-shadow: 0 6px 22px var(--accent-glow), 0 4px 14px rgba(0, 0, 0, 0.26);
    }

    /* Bespoke Theme Charm SVG Frame (exclusive active layer via display:none) */
    .ball-frame {
      position: absolute;
      inset: -11px;
      width: calc(100% + 22px);
      height: calc(100% + 22px);
      pointer-events: none;
      overflow: visible;
    }
    .ball-prog {
      transform: rotate(-90deg);
      transform-origin: 27px 27px;
      stroke-dasharray: 141.4;
      stroke-dashoffset: calc(141.4 - 141.4 * var(--ball-prog, 0));
      transition: stroke-dashoffset 0.25s linear;
    }
    .ball-charm { display: none; }
    .ball[data-ball-charm="swallow"] .bc-swallow { display: inline; }
    .ball[data-ball-charm="astrolabe"] .bc-astrolabe { display: inline; }
    .ball[data-ball-charm="lace"] .bc-lace { display: inline; }
    .ball[data-ball-charm="wings"] .bc-wings { display: inline; }
    .ball[data-ball-charm="jade"] .bc-jade { display: inline; }
    .ball[data-ball-charm="watch"] .bc-watch { display: inline; }
    .ball[data-ball-charm="blossom"] .bc-blossom { display: inline; }
    .ball[data-ball-charm="lens"] .bc-lens { display: inline; }
    .ball[data-ball-charm="seal"] .bc-seal { display: inline; }

    /* Subtle GPU animations per charm when playing */
    .ball-frame .bc-spin { transform-origin: 27px 27px; }
    .ball.playing .ball-frame .bc-spin {
      animation: spin-record 24s linear infinite;
      will-change: transform;
    }
    .ball-frame .bc-sway { transform-origin: 27px 50px; }
    .ball.playing .ball-frame .bc-sway {
      animation: gentle-sway 4s ease-in-out infinite;
    }
    .ball-frame .bc-float { transform-origin: 27px 27px; }
    .ball.playing .ball-frame .bc-float {
      animation: butterfly-float 3.2s ease-in-out infinite;
    }
    .ball.playing .ball-frame .bc-blink {
      animation: led-blink 1.6s ease-in-out infinite;
    }

    /* Miniature rotating album art cameo inside the ball */
    .ball-art {
      position: relative;
      width: 31px;
      height: 31px;
      border-radius: 50%;
      overflow: hidden;
      border: 1px solid var(--line-strong);
      display: grid;
      place-items: center;
      background: var(--bg-surface);
    }
    .ball-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      display: block;
    }
    .ball.has-art.playing .ball-art img {
      animation: spin-record 18s linear infinite;
      will-change: transform;
    }
    .ball.has-art .ball-art::after {
      content: '';
      position: absolute;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--bg);
      border: 1.8px solid var(--accent);
      pointer-events: none;
    }
    .ball-sigil {
      width: 20px;
      height: 20px;
      color: var(--accent);
    }
    .ball.has-art .ball-sigil { display: none; }

    /* Special Jade Begonia square-softened shell accent */
    .ball[data-ball-charm="jade"] .ball-shell {
      border-radius: 13px;
    }
    .ball[data-ball-charm="lens"] .ball-shell {
      background: #141518;
      border-color: rgba(237, 240, 242, 0.34);
    }

    /* Live mini eq inside ball (Capsule mode + Edge Dock) */
    .ball-eq {
      display: none;
      align-items: flex-end;
      gap: 2px;
      height: 11px;
    }
    .ball-eq i {
      width: 1.8px;
      height: 100%;
      background: var(--accent);
      border-radius: 1px;
      transform-origin: bottom;
      transform: scaleY(0.35);
    }
    .ball.playing .ball-eq i:nth-child(1) { animation: eq-bar 0.85s ease-in-out infinite; }
    .ball.playing .ball-eq i:nth-child(2) { animation: eq-bar 0.68s ease-in-out 0.18s infinite; }
    .ball.playing .ball-eq i:nth-child(3) { animation: eq-bar 0.98s ease-in-out 0.1s infinite; }

    /* Optional Sleek Pill Capsule Charm */
    .ball[data-ball-charm="capsule"] {
      width: 66px;
      height: 36px;
      border-radius: 999px;
    }
    .ball[data-ball-charm="capsule"] .ball-shell {
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 3px 10px 3px 4px;
      gap: 6px;
    }
    .ball[data-ball-charm="capsule"] .ball-frame { display: none; }
    .ball[data-ball-charm="capsule"] .ball-art {
      width: 27px;
      height: 27px;
      flex-shrink: 0;
    }
    .ball[data-ball-charm="capsule"] .ball-eq {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      height: 18px;
      margin-right: -4px;
      border: 1px solid var(--line);
      border-radius: 5px;
      background: var(--accent-soft);
    }

    /* Docked Edge Bookmark Ribbon (Clean & Elegant for ALL Charms!) */
    .ball.dock-left,
    .ball.dock-right {
      width: 20px !important;
      height: 46px !important;
    }
    .ball.dock-left .ball-shell {
      border-radius: 0 11px 11px 0 !important;
      border-left: 0 !important;
      transform: none !important;
      padding: 0 !important;
      display: grid !important;
      place-items: center !important;
      background: var(--ball-bg) !important;
      box-shadow: 4px 4px 16px rgba(0, 0, 0, 0.22) !important;
    }
    .ball.dock-right .ball-shell {
      border-radius: 11px 0 0 11px !important;
      border-right: 0 !important;
      transform: none !important;
      padding: 0 !important;
      display: grid !important;
      place-items: center !important;
      background: var(--ball-bg) !important;
      box-shadow: -4px 4px 16px rgba(0, 0, 0, 0.22) !important;
    }
    .ball.dock-left .ball-frame,
    .ball.dock-right .ball-frame,
    .ball.dock-left .ball-art,
    .ball.dock-right .ball-art { display: none !important; }
    .ball.dock-left .ball-eq,
    .ball.dock-right .ball-eq {
      display: inline-flex !important;
      height: 14px;
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
    }

    @keyframes gentle-pulse {
      0%, 100% { opacity: 0.22; transform: scale(0.96); }
      50% { opacity: 0.65; transform: scale(1.03); }
    }

    /* ========== Dialog Panel & Theme-Specific Art Backdrops ========== */
    .panel::backdrop { background: rgba(10, 11, 18, 0.34); }
    .panel {
      pointer-events: auto !important;
      z-index: 3;
      position: fixed;
      inset: 0;
      margin: auto;
      padding: 0;
      width: min(376px, 90vw);
      height: min(632px, 82vh);
      height: min(632px, 82dvh);
      max-width: calc(100vw - 22px);
      max-height: calc(100dvh - 34px);
      min-width: 0;
      min-height: 0;
      background-color: var(--bg);
      background-image: var(--music-wallpaper, var(--veil));
      background-position: center;
      background-size: cover;
      color: var(--fg);
      border: 1px solid var(--line-strong);
      border-radius: 4px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      overscroll-behavior: none;
      touch-action: pan-y;
      box-shadow: var(--panel-shadow);
      isolation: isolate;
    }
    .panel.custom-wallpaper {
      --fg: #f5f4f9;
      --muted: rgba(245, 244, 249, 0.72);
      --faint: rgba(245, 244, 249, 0.45);
      --line: rgba(245, 244, 249, 0.2);
      --line-strong: rgba(245, 244, 249, 0.42);
      --soft: rgba(245, 244, 249, 0.12);
      --bg-surface: rgba(14, 16, 26, 0.36);
      --bg-card: rgba(14, 16, 26, 0.46);
      --bg-elevated: rgba(14, 16, 26, 0.76);
      --accent: #ffffff;
      --accent-soft: rgba(255, 255, 255, 0.16);
      --accent-glow: rgba(255, 255, 255, 0.24);
      --accent-fg: #12141c;
      --frame-line: rgba(255, 255, 255, 0.16);
      --frame-mark: rgba(255, 255, 255, 0.48);
    }
    .panel::before {
      content: '';
      position: absolute;
      inset: 0;
      z-index: 0;
      pointer-events: none;
      background-image: ${GRAIN_SVG};
      background-size: 140px 140px;
      opacity: 0.92;
    }
    .panel.custom-wallpaper::before { opacity: 0.22; }
    .panel > * { min-width: 0; max-width: 100%; position: relative; z-index: 1; }

    .panel.opening {
      animation: panel-unfold 0.3s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes panel-unfold {
      from { opacity: 0; transform: translateY(10px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .art-backdrop {
      position: absolute !important;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: 0 !important;
      pointer-events: none;
      overflow: hidden;
      transition: opacity 0.3s ease;
    }
    .art-layer { display: none; }
    .stardust-wings { filter: drop-shadow(0 0 2px #a7c9ff) drop-shadow(0 0 5px #7f9edc); }
    :host([data-skin="paper"]) .art-paper { display: inline; }
    :host([data-skin="netease"]) .art-netease { display: inline; }
    :host([data-skin="tavern"]) .art-tavern { display: inline; }
    :host(:not([data-skin])) .art-paper { display: inline; }
    :host([data-skin="astrolabe"]) .art-astrolabe { display: inline; }
    :host([data-skin="celadon"]) .art-celadon { display: inline; }
    :host([data-skin="velvet"]) .art-velvet { display: inline; }
    :host([data-skin="peach"]) .art-peach { display: inline; }
    :host([data-skin="film"]) .art-film { display: inline; }
    :host([data-skin="lace"]) .art-lace { display: inline; }
    :host([data-skin="stardust"]) .art-stardust { display: inline; }

    .panel[data-page="home"] .art-layer,
    .panel[data-page="search"] .art-layer,
    .panel[data-page="lists"] .art-layer,
    .panel[data-page="queue"] .art-layer { opacity: 0.65; }
    .panel[data-page="now"] .velvet-apex { opacity: 0.28; }
    .panel[data-page="now"] .astro-lunar { opacity: 0.22; }
    .panel[data-page="settings"] .art-layer,
    .panel[data-page="lyrics"] .art-layer { opacity: 0.34; }
    .panel.custom-wallpaper .art-layer { opacity: 0.22; }



    /* ========== Editorial Masthead Header ========== */
    .head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 48px;
      padding: 10px 14px 9px;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(to bottom, var(--bg-elevated) 70%, transparent);
    }
    .head-brand {
      min-width: 0;
      flex: 1;
      display: flex;
      align-items: baseline;
      gap: 7px;
      overflow: hidden;
    }
    .head-vol {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.14em;
      color: var(--accent);
      flex-shrink: 0;
      text-transform: uppercase;
    }
    .head strong {
      min-width: 0;
      font-family: var(--font-serif);
      font-weight: 600;
      font-size: 14.5px;
      letter-spacing: 0.06em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .head .account {
      min-width: 0;
      border:1px solid var(--line);
      border-radius:20px;
      padding:5px 7px;
      background:var(--bg-card);
      max-width: 28%;
      flex: 0 1 auto;
      text-align: right;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--muted);
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 11px;
      padding-right: 2px;
    }
    .head .icon-btn {
      flex-shrink: 0;
      width: 28px;
      height: 28px;
      padding: 0;
      display: grid;
      place-items: center;
      color: var(--fg);
      border: 1px solid transparent;
      border-radius: 50%;
    }
    .head .icon-btn:hover {
      border-color: var(--line-strong);
      background: var(--soft);
    }
    .head .icon-btn svg { width: 14px; height: 14px; }
    .head .theme-toggle {
      color: var(--accent);
      border-color: var(--line);
      background: var(--bg-surface);
    }
    .head .theme-toggle:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
    }

    /* ========== Body & Scrollbar ========== */
    .body {
      width: 100%;
      min-width: 0;
      min-height: 0;
      flex: 1;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior-x: none;
      overscroll-behavior-y: contain;
      touch-action: pan-y;
      padding: 14px 16px 18px;
      scrollbar-width: thin;
      scrollbar-color: var(--line-strong) transparent;
    }
    .body > * { min-width: 0; max-width: 100%; }
    .body::-webkit-scrollbar { width: 3px; }
    .body::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 3px; }
    .body::-webkit-scrollbar-track { background: transparent; }

    /* ========== Status Message ========== */
    .message {
      flex-shrink: 0;
      padding: 4px 16px 6px;
      font-size: 11px;
      font-family: var(--font-serif);
      color: var(--muted);
      max-height: 52px;
      overflow-x: hidden;
      overflow-y: auto;
      overflow-wrap: anywhere;
      letter-spacing: 0.03em;
    }
    .message:empty { display: none; }
    .error { color: var(--error); }

    /* ========== Shared Editorial Components ========== */
    .small {
      color: var(--muted);
      font-size: 11px;
      line-height: 1.65;
      overflow-wrap: anywhere;
    }
    .meta-tag {
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.14em;
      color: var(--muted);
      text-transform: uppercase;
    }

    .primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      background: var(--bg-card);
      padding: 7px 16px;
      font-family: var(--font-serif);
      font-size: 12px;
      letter-spacing: 0.06em;
    }
    .primary::after {
      content: '';
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--accent);
      flex-shrink: 0;
    }
    .primary:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--fg);
    }

    .more {
      width: 100%;
      border: 1px dashed var(--line-strong);
      border-radius: 2px;
      padding: 9px 12px;
      margin: 10px 0 4px;
      font-family: var(--font-serif);
      font-size: 12px;
      letter-spacing: 0.08em;
      color: var(--muted);
      background: var(--bg-surface);
    }
    .more:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }

    .section-head {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 20px 0 11px;
    }
    .section-head .roman {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 12px;
      color: var(--accent);
      flex-shrink: 0;
    }
    .section-head .title {
      font-family: var(--font-serif);
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }
    .section-head .rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(to right, var(--line-strong), var(--line) 60%, transparent);
    }
    .section-head .en {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 9.5px;
      letter-spacing: 0.12em;
      color: var(--faint);
      flex-shrink: 0;
    }

    /* ========== Login Exhibition Prologue ========== */
    .login {
      text-align: center;
      padding: 20px 8px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .login-emblem {
      width: 44px;
      height: 44px;
      margin-bottom: 2px;
      color: var(--accent);
    }
    .login-eyebrow {
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.2em;
      color: var(--muted);
    }
    .login h3 {
      margin: 0;
      font-family: var(--font-serif);
      font-weight: 500;
      font-size: 22px;
      letter-spacing: 0.06em;
      line-height: 1.3;
    }
    .login-sub {
      margin: -4px 0 4px;
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 11.5px;
      color: var(--muted);
      letter-spacing: 0.05em;
    }
    .qr-frame {
      position: relative;
      padding: 13px;
      border: 1px solid var(--line-strong);
      margin: 8px auto;
      background: var(--bg-card);
    }
    .qr-frame::before, .qr-frame::after {
      content: '';
      position: absolute;
      width: 10px;
      height: 10px;
      border-color: var(--accent);
      border-style: solid;
    }
    .qr-frame::before { top: -3px; left: -3px; border-width: 1.5px 0 0 1.5px; }
    .qr-frame::after { bottom: -3px; right: -3px; border-width: 0 1.5px 1.5px 0; }
    .login img {
      display: block;
      width: 158px;
      height: 158px;
      background: #fff;
      padding: 6px;
    }

    /* ========== Home View (Magazine Masthead & Gallery) ========== */
    .home-banner {
      position: relative;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      padding: 2px 0 13px;
      border-bottom: 1px solid var(--line-strong);
      margin-bottom: 14px;
    }
    .home-banner::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -3px;
      height: 1px;
      background: var(--line);
    }
    .home-banner-main {
      font-family: var(--font-serif);
      font-size: 20px;
      font-weight: 500;
      line-height: 1.2;
      letter-spacing: 0.04em;
    }
    .home-banner-main em {
      display: block;
      font-size: 10px;
      font-style: italic;
      color: var(--muted);
      letter-spacing: 0.14em;
      margin-top: 4px;
    }
    .home-banner-meta {
      text-align: right;
      font-family: var(--font-mono);
      font-size: 9px;
      line-height: 1.55;
      color: var(--muted);
      letter-spacing: 0.1em;
      flex-shrink: 0;
    }
    .home-banner-meta b { color: var(--accent); font-weight: 600; }

    .home-tiles {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .tile {
      position: relative;
      min-width: 0;
      min-height: 88px;
      text-align: left;
      background: var(--bg-card);
      border: 1px solid var(--line);
      border-radius: 3px;
      padding: 11px 12px 12px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 6px;
      overflow: hidden;
      overflow-wrap: anywhere;
    }
    .tile::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 24px;
      height: 1.5px;
      background: var(--accent);
      opacity: 0.7;
      transition: width 0.24s ease;
    }
    .tile:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }
    .tile:hover::before { width: 100%; }
    .tile-motif {
      position: absolute;
      right: -6px;
      bottom: -8px;
      width: 54px;
      height: 54px;
      color: var(--accent);
      opacity: 0.12;
      pointer-events: none;
      transition: opacity 0.22s ease, transform 0.28s ease;
    }
    .tile:hover .tile-motif { opacity: 0.24; transform: scale(1.06); }
    .tile-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.12em;
      color: var(--muted);
    }
    .tile-top .arrow { color: var(--accent); font-size: 11px; }
    .tile strong {
      font-family: var(--font-serif);
      font-size: 14.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
    }
    .tile small {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
    }

    /* Curated Playlist Exhibition Plates */
    .shelf {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      align-items: start;
      gap: 13px 10px;
      width: 100%;
      min-width: 0;
    }
    .shelf button {
      width: 100%;
      min-width: 0;
      padding: 0;
      text-align: left;
      position: relative;
      border-radius: 0;
    }
    .shelf button:hover { background: transparent; }
    .shelf button:hover .shelf-frame { border-color: var(--accent); }
    .shelf button:hover .shelf-img { transform: scale(1.045); }
    .shelf-frame {
      position: relative;
      padding: 3.5px;
      border: 1px solid var(--line);
      background: var(--bg-card);
      transition: border-color 0.2s ease;
    }
    .shelf-crop {
      width: 100%;
      aspect-ratio: 1;
      overflow: hidden;
      background: var(--soft);
    }
    .shelf .shelf-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .shelf-idx {
      position: absolute;
      bottom: 6px;
      right: 6px;
      padding: 1px 4px;
      font-family: var(--font-mono);
      font-size: 8px;
      letter-spacing: 0.08em;
      background: var(--bg-elevated);
      color: var(--fg);
      border: 1px solid var(--line);
    }
    .shelf .shelf-title {
      font-family: var(--font-serif);
      font-size: 11px;
      line-height: 1.45;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      overflow-wrap: anywhere;
      margin-top: 6px;
      color: var(--fg);
    }

    /* ========== Track List (Editorial Index + Live Equalizer Bars) ========== */
    .list { display: flex; flex-direction: column; min-width: 0; }
    .item {
      display: flex;
      align-items: center;
      width: 100%;
      min-width: 0;
      text-align: left;
      gap: 10px;
      min-height: 52px;
      border-bottom: 1px solid var(--line);
      border-radius: 0;
      padding: 7px 4px;
      overflow: hidden;
      position: relative;
    }
    .item:hover { background: var(--soft); }
    .item-idx {
      flex: 0 0 22px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.04em;
      color: var(--faint);
      text-align: center;
      font-variant-numeric: tabular-nums;
      display: grid;
      place-items: center;
    }
    .eq {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 11px;
    }
    .eq i {
      display: block;
      width: 1.8px;
      height: 100%;
      background: var(--accent);
      transform-origin: bottom;
      transform: scaleY(0.35);
    }
    .eq.playing i:nth-child(1) { animation: eq-bar 0.9s ease-in-out infinite; }
    .eq.playing i:nth-child(2) { animation: eq-bar 0.72s ease-in-out 0.2s infinite; }
    .eq.playing i:nth-child(3) { animation: eq-bar 1.05s ease-in-out 0.1s infinite; }
    @keyframes eq-bar {
      0%, 100% { transform: scaleY(0.28); }
      50% { transform: scaleY(1); }
    }

    .item.current {
      background: linear-gradient(90deg, var(--accent-soft), transparent 92%);
      border-bottom-color: var(--accent);
    }
    .item.current .name { color: var(--accent); font-weight: 600; }
    .item .song-art, .item img {
      flex: 0 0 38px;
      width: 38px;
      height: 38px;
      object-fit: cover;
      border: 1px solid var(--line);
      padding: 1.5px;
      background: var(--bg-card);
    }
    .item.current .song-art { border-color: var(--accent); }
    .item .words { min-width: 0; flex: 1; }
    .item .name, .item .sub {
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .item .name {
      font-family: var(--font-serif);
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    .item .sub {
      font-size: 10.5px;
      color: var(--muted);
      margin-top: 1px;
    }
    .item .duration {
      flex-shrink: 0;
      font-family: var(--font-mono);
      font-size: 9.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .item .vip {
      display: inline-block;
      vertical-align: 1px;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.08em;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 0 3px;
      line-height: 1.35;
      margin-left: 5px;
    }

    /* ========== Search View (Editorial Listening Index) ========== */
    .search {
      display: flex;
      align-items: center;
      gap: 7px;
      margin-bottom: 14px;
      padding: 5px 8px 5px 10px;
      border: 1px solid var(--line-strong);
      border-radius: 3px;
      background: var(--bg-card);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .search-ic {
      width: 14px;
      height: 14px;
      color: var(--muted);
      flex-shrink: 0;
    }
    .search input {
      min-width: 0;
      flex: 1;
      padding: 5px 2px;
      border: 0;
      background: transparent;
      font-family: var(--font-serif);
      font-size: 13px;
      letter-spacing: 0.03em;
    }
    .search input::placeholder { color: var(--faint); font-style: italic; }
    .search input:focus-visible { outline: none; }
    .search:focus-within {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent-soft);
    }
    .search-clear {
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: var(--muted);
      font-size: 13px;
      flex-shrink: 0;
    }
    .search .primary { padding: 4px 12px; font-size: 11px; flex-shrink: 0; }

    /* Curated Empty Search Lounge */
    .search-lounge {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding-top: 2px;
    }
    .search-section-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .search-section-top .link-btn {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.1em;
      color: var(--muted);
      padding: 2px 6px;
    }
    .search-section-top .link-btn:hover { color: var(--accent); }
    .chip-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }
    .tag-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 5px 11px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--bg-card);
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.04em;
      color: var(--fg);
    }
    .tag-chip .chip-num {
      font-family: var(--font-mono);
      font-size: 8.5px;
      color: var(--accent);
      opacity: 0.85;
    }
    .tag-chip:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }
    .search-colophon {
      margin-top: 8px;
      padding: 18px 14px;
      border: 1px dashed var(--line-strong);
      border-radius: 3px;
      background: var(--bg-surface);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
    }
    .search-colophon svg {
      width: 34px;
      height: 34px;
      color: var(--accent);
      opacity: 0.72;
    }
    .search-colophon strong {
      font-family: var(--font-serif);
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.12em;
    }
    .search-colophon small {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      letter-spacing: 0.04em;
    }

    /* ========== Profile & Playlists (Editorial Ex-Libris Collector Card) ========== */
    .crumb {
      display: flex;
      align-items: center;
      gap: 9px;
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--line);
    }
    .crumb button {
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 3px 11px;
      font-size: 11px;
      flex-shrink: 0;
      background: var(--bg-card);
    }
    .crumb span {
      font-family: var(--font-serif);
      font-size: 14.5px;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .playlist-meta-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .playlist-meta-bar .primary { padding: 5px 13px; font-size: 11px; }

    /* Redesigned Ex-Libris Collector Pass */
    .profile-card {
      position: relative;
      border: 1px solid var(--line-strong);
      background: var(--bg-card);
      border-radius: 3px;
      margin-bottom: 10px;
      overflow: hidden;
    }
    .profile-card::before, .profile-card::after {
      content: '';
      position: absolute;
      width: 9px;
      height: 9px;
      border-color: var(--accent);
      border-style: solid;
      opacity: 0.65;
      pointer-events: none;
    }
    .profile-card::before { top: 4px; left: 4px; border-width: 1px 0 0 1px; }
    .profile-card::after { top: 4px; right: 4px; border-width: 1px 1px 0 0; }
    .profile-banner-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 12px 6px;
      border-bottom: 1px dashed var(--line);
      font-family: var(--font-mono);
      font-size: 8.5px;
      letter-spacing: 0.16em;
      color: var(--muted);
    }
    .profile-banner-top b { color: var(--accent); font-weight: 600; }
    .profile-main {
      position: relative;
      display: flex;
      align-items: center;
      gap: 13px;
      padding: 13px 13px 12px;
      text-align: left;
    }
    .profile-ornament {
      position: absolute;
      right: -12px;
      top: -12px;
      width: 96px;
      height: 96px;
      color: var(--accent);
      opacity: 0.11;
      pointer-events: none;
    }
    .avatar-ring {
      position: relative;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      width: 64px;
      height: 64px;
      border: 1px solid var(--line-strong);
      border-radius: 50%;
      padding: 4px;
      background: var(--bg);
      box-shadow: 0 0 0 3px var(--bg-surface);
    }
    .avatar-ring::before {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1px dashed var(--line);
      pointer-events: none;
    }
    .avatar-ring::after {
      content: '';
      position: absolute;
      top: 2px;
      right: 2px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 2px var(--bg);
    }
    .profile-card img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .profile-info {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .profile-card strong {
      display: block;
      font-family: var(--font-serif);
      font-size: 16.5px;
      font-weight: 600;
      letter-spacing: 0.05em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .profile-sub {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      letter-spacing: 0.05em;
    }
    .profile-stats {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 4px;
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.08em;
      color: var(--muted);
    }
    .profile-stats b { color: var(--fg); font-weight: 600; }
    .profile-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border-top: 1px solid var(--line);
      background: var(--bg-surface);
    }
    .profile-actions button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 0;
      padding: 9px 8px;
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.06em;
      color: var(--fg);
    }
    .profile-actions button:first-child {
      border-right: 1px solid var(--line);
    }
    .profile-actions button svg {
      width: 12.5px;
      height: 12.5px;
      color: var(--accent);
      flex-shrink: 0;
    }
    .profile-actions button:hover {
      background: var(--accent-soft);
      color: var(--accent);
    }

    /* ========================================================================
       NOW PLAYING — 6 DISTINCT PHYSICAL STAGE MODES (Zero Monotony!)
       1. gallery (画册展框)   2. jewel (透光 CD 盒)    3. film (35mm 胶片画幅)
       4. scroll  (宋韵团扇)   5. orb   (悬浮星仪)      6. vinyl (典藏黑胶)
    ======================================================================== */
    .panel[data-page="now"] .mini,
    .panel[data-page="lyrics"] .mini,
    .panel[data-page="now"] .nav,
    .panel[data-page="lyrics"] .nav { display: none; }
    .panel[data-page="now"] .full-controls,
    .panel[data-page="lyrics"] .full-controls { display: block; }
    .panel[data-page="now"] .body {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 10px 18px 8px;
      text-align: center;
    }

    .now-index {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.2em;
      color: var(--muted);
      margin-bottom: 10px;
      flex-shrink: 0;
    }
    .now-index b { color: var(--accent); font-weight: 600; }

    .now-stage {
      position: relative;
      margin: 2px auto 15px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      cursor: pointer;
    }

    @keyframes spin-record { to { transform: rotate(360deg); } }
    @keyframes spin-reverse { to { transform: rotate(-360deg); } }
    @keyframes gentle-sway {
      0%, 100% { transform: rotate(-3.2deg); }
      50% { transform: rotate(3.2deg); }
    }
    @keyframes plumb-breathe {
      0%, 100% { opacity: 0.45; transform: translateY(0); }
      50% { opacity: 0.95; transform: translateY(3px); }
    }
    @keyframes led-blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }

    /* ---------- Stage Mode 1: VINYL (典藏黑胶 · 留声星盘) ---------- */
    .stage-vinyl {
      width: min(82%, 226px, 35dvh);
      aspect-ratio: 1;
    }
    .stage-vinyl::before {
      content: '';
      position: absolute;
      inset: 8%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 72%);
      opacity: 0.55;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-vinyl.is-playing::before { opacity: 0.9; }
    .stage-geo {
      position: absolute;
      inset: -3%;
      width: 106%;
      height: 106%;
      pointer-events: none;
      overflow: visible;
    }
    .stage-geo .astro-ring {
      transform-origin: 120px 120px;
      animation: spin-record 76s linear infinite;
      animation-play-state: paused;
    }
    .stage-geo.playing .astro-ring {
      animation-play-state: running;
      will-change: transform;
    }
    .record {
      position: relative;
      width: 68%;
      height: 68%;
      border-radius: 50%;
      padding: 11%;
      border: 1px solid var(--line-strong);
      background:
        conic-gradient(from 28deg, transparent 2%, #d6dfff38 8%, transparent 14% 48%, #ffebd926 56%, transparent 65%),
        radial-gradient(closest-side, transparent 74%, #080912 75%, transparent 76% 92%, #0009 93%, transparent 94%),
        repeating-radial-gradient(circle, #101119 0 1.1px, #292b33 1.32px, #0f1016 1.7px 2.35px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.24), 0 0 0 4px var(--bg), 0 0 0 5px var(--line);
      display: grid;
      place-items: center;
      animation: spin-record 26s linear infinite;
      animation-play-state: paused;
    }
    .record.playing {
      animation-play-state: running;
      will-change: transform;
      border-color: var(--accent);
      box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28), 0 0 0 4px var(--bg), 0 0 0 5px var(--accent);
    }
    .record img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.16);
      display: block;
    }
    .record::after {
      content: '';
      position: absolute;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--bg);
      border: 2.5px solid var(--accent);
      box-shadow: 0 0 0 2px rgba(16, 17, 22, 0.72);
      pointer-events: none;
    }
    .record-needle {
      position: absolute;
      right: 1%;
      top: -1%;
      width: 34%;
      height: 46%;
      overflow: visible;
      transform-origin: 80% 11%;
      transform: rotate(19deg);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }
    .record-needle.playing { transform: rotate(0deg); }

    /* ---------- Stage Mode 2: GALLERY (画册展框 · 纸本构成，完全不转圈) ---------- */
    .stage-gallery {
      width: min(74%, 206px, 34dvh);
      padding: 10px 10px 24px;
      background: var(--bg-card);
      border: 1px solid var(--line-strong);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.12);
    }
    .gallery-mount {
      position: absolute;
      inset: -11px;
      width: calc(100% + 22px);
      height: calc(100% + 22px);
      pointer-events: none;
      overflow: visible;
    }
    .stage-gallery.is-playing {
      border-color: var(--accent);
      box-shadow: 0 14px 36px var(--accent-glow);
    }
    .gallery-crop {
      position: relative;
      width: 100%;
      aspect-ratio: 1;
      overflow: hidden;
      border: 1px solid var(--line);
      background: var(--soft);
    }
    .gallery-crop img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .stage-gallery:hover .gallery-crop img { transform: scale(1.035); }
    .gallery-caption {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 8px;
      letter-spacing: 0.14em;
      color: var(--muted);
    }
    .gallery-caption b { color: var(--accent); font-weight: 600; }
    .gallery-plumb {
      position: absolute;
      right: -22px;
      top: 8px;
      width: 14px;
      height: 82%;
      pointer-events: none;
    }
    .gallery-plumb.playing {
      animation: plumb-breathe 3.2s ease-in-out infinite;
    }

    /* ---------- Stage Mode 3: JEWEL (透明亚克力 CD 盒 + 探出的炫光 CD 碟) ---------- */
    .stage-jewel {
      width: min(88%, 248px);
      height: min(192px, 31dvh);
      display: flex;
      align-items: center;
      justify-content: flex-start;
      padding-left: 4%;
    }
    .jewel-case {
      position: relative;
      z-index: 2;
      height: 100%;
      aspect-ratio: 1;
      display: flex;
      border-radius: 3px;
      padding: 3px 4px 4px 0;
      background: linear-gradient(155deg, rgba(255, 255, 255, 0.48), var(--bg-card) 43%, var(--accent-soft));
      border: 1px solid var(--line-strong);
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.18), 0 0 0 1px rgba(255, 255, 255, 0.32) inset;
      overflow: hidden;
    }
    /* Translucent acrylic ribbed spine */
    .jewel-spine {
      width: 14px;
      flex-shrink: 0;
      border-right: 1px solid var(--line-strong);
      box-shadow: 1px 0 rgba(255, 255, 255, 0.55);
      background:
        repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.22) 0px, rgba(255, 255, 255, 0.22) 1px, transparent 1px, transparent 3.5px),
        linear-gradient(to right, rgba(255, 255, 255, 0.16), rgba(0, 0, 0, 0.05));
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .jewel-spine span {
      writing-mode: vertical-rl;
      font-family: var(--font-mono);
      font-size: 7px;
      letter-spacing: 0.16em;
      color: var(--muted);
      opacity: 0.85;
    }
    .jewel-cover-wrap {
      position: relative;
      flex: 1;
      min-width: 0;
      height: 100%;
      overflow: hidden;
    }
    .jewel-cover-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    /* Crisp diagonal acrylic light sheen */
    .jewel-cover-wrap::after {
      content: '';
      position: absolute;
      inset: 0;
      border: 1px solid rgba(255, 255, 255, 0.4);
      box-shadow: inset -2px -2px 0 rgba(255, 255, 255, 0.28);
      background: linear-gradient(125deg, rgba(255, 255, 255, 0.25), transparent 36% 74%, rgba(255, 255, 255, 0.14));
      pointer-events: none;
    }
    /* Holographic metallic CD disc peeking cleanly out to the right */
    .cd-disc {
      position: absolute;
      z-index: 1;
      right: 3%;
      height: 88%;
      aspect-ratio: 1;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.45);
      background:
        conic-gradient(from 43deg, transparent 0 14%, #ffffffb5 17%, transparent 19% 61%, #ffffffa6 66%, transparent 70%),
        radial-gradient(circle closest-side, transparent 31%, rgba(255, 255, 255, 0.72) 32%, transparent 34% 91%, rgba(255, 255, 255, 0.54) 92%, transparent 95%),
        repeating-radial-gradient(circle, rgba(137, 122, 170, 0.15) 0 0.45px, transparent 0.75px 1.95px),
        conic-gradient(from 10deg, #eae0f3, #fff6f8 10%, #ffccd7 17%, #bbdff5 31%, #f9efd9 44%, #dedbf0 57%, #fff8fb 68%, #e9c7df 78%, #cbecf1 91%, #eae0f3);
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.18), inset 0 0 0 3px rgba(255, 255, 255, 0.26);
      display: grid;
      place-items: center;
      animation: spin-record 14s linear infinite;
      animation-play-state: paused;
    }
    .cd-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .cd-disc::after {
      content: '';
      width: 24%;
      height: 24%;
      border-radius: 50%;
      background: var(--bg);
      border: 3px solid var(--accent);
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.65);
    }

    /* ---------- Stage Mode 4: FILM (35mm 电影胶片取景框) ---------- */
    .stage-film {
      width: min(88%, 250px);
      padding: 17px 11px 22px;
      border-radius: 4px;
      background: #141518;
      border: 1px solid var(--line-strong);
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.3);
      color: #e4e6ea;
    }
    /* Rounded perforations on each edge of the negative. */
    .stage-film::before,
    .stage-film::after {
      content: '';
      position: absolute;
      left: 11px;
      right: 11px;
      height: 6px;
      background: #a4a5ac;
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='6'%3E%3Crect x='4' y='1' width='8' height='4' rx='1' fill='white'/%3E%3C/svg%3E") center / 16px 6px repeat-x;
      opacity: 0.46;
      pointer-events: none;
    }
    .stage-film::before { top: 5px; }
    .stage-film::after { bottom: 12px; }
    .film-window {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: #0c0d10;
      border: 1px solid rgba(255, 255, 255, 0.16);
    }
    .film-window::after {
      content: ''; position: absolute; inset: 0; pointer-events: none;
      background: radial-gradient(ellipse, transparent 49%, #21141236 92%, #100d1280),
        linear-gradient(96deg, #f584432b, transparent 13% 94%, #f8af7024);
      box-shadow: inset 0 0 0 1px #fff2, inset 0 1px 6px #120d0db0;
    }
    .film-window img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .film-hud {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(to bottom, rgba(0, 0, 0, 0.42) 0%, transparent 30%),
        radial-gradient(circle, transparent 58%, rgba(0, 0, 0, 0.32) 100%);
    }
    .film-brackets {
      position: absolute;
      inset: 22px 9px 9px;
      background:
        linear-gradient(currentColor 0 0) left top / 9px 1px,
        linear-gradient(currentColor 0 0) left top / 1px 9px,
        linear-gradient(currentColor 0 0) right top / 9px 1px,
        linear-gradient(currentColor 0 0) right top / 1px 9px,
        linear-gradient(currentColor 0 0) left bottom / 9px 1px,
        linear-gradient(currentColor 0 0) left bottom / 1px 9px,
        linear-gradient(currentColor 0 0) right bottom / 9px 1px,
        linear-gradient(currentColor 0 0) right bottom / 1px 9px;
      background-repeat: no-repeat;
      color: #f8ebd7;
      opacity: 0.68;
    }
    .film-hud-top {
      position: absolute;
      top: 6px;
      left: 8px;
      right: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.12em;
      color: rgba(255, 255, 255, 0.85);
      text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);
    }
    .film-led {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .film-led i {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--accent);
      display: inline-block;
      opacity: 0.45;
    }
    .film-led.playing i {
      opacity: 1;
      animation: led-blink 1.5s ease-in-out infinite;
    }
    .film-strip-meta {
      position: absolute;
      left: 11px;
      right: 11px;
      bottom: 2px;
      display: flex;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.12em;
      color: rgba(224, 152, 92, 0.82);
    }

    /* ---------- Stage Mode 5: SCROLL (宋画册页 · 绫裱圆窗 + 玉坠细绦) ---------- */
    .stage-scroll {
      width: min(74%, 212px, 34dvh);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-bottom: 24px;
    }
    .fan-mat {
      position: relative;
      width: 100%;
      aspect-ratio: 1;
      padding: 13%;
      background:
        repeating-linear-gradient(0deg, var(--line) 0 0.4px, transparent 0.4px 3px),
        repeating-linear-gradient(90deg, var(--accent-soft) 0 0.5px, transparent 0.5px 4px),
        linear-gradient(140deg, var(--bg), var(--accent-soft));
      border: 1px solid var(--line-strong);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.09);
      display: grid;
      place-items: center;
    }
    .fan-mat::before {
      content: '';
      position: absolute;
      inset: 5px;
      border: 1px solid var(--line);
      pointer-events: none;
    }
    .fan-face {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      border: 1px solid var(--line-strong);
      box-shadow: 0 0 0 3px var(--bg-card), 0 0 0 4px var(--line);
    }
    .stage-scroll.is-playing .fan-face {
      border-color: var(--accent);
    }
    .fan-face img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .fan-tracery {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .fan-face::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 50%;
      box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.14);
      pointer-events: none;
    }
    /* Song cinnabar seal tucked inside silk mat top-right corner */
    .fan-seal {
      position: absolute;
      top: 10px;
      right: 10px;
      padding: 3px 2.5px;
      writing-mode: vertical-rl;
      font-family: var(--font-serif);
      font-size: 8.5px;
      line-height: 1;
      letter-spacing: 0.1em;
      color: #b64b3c;
      border: 1px solid rgba(182, 75, 60, 0.72);
      background: var(--bg-card);
    }
    .fan-pendant {
      position: absolute;
      bottom: -5px;
      left: 50%;
      width: 26px;
      height: 34px;
      margin-left: -13px;
      transform-origin: 50% 0;
      pointer-events: none;
    }
    .fan-pendant.playing {
      animation: gentle-sway 4.8s ease-in-out infinite;
    }

    /* ---------- Stage Mode 6: ORB (悬浮月相星仪 · 无黑胶边框) ---------- */
    .stage-orb {
      width: min(82%, 226px, 35dvh);
      aspect-ratio: 1;
    }
    .stage-orb::before {
      content: '';
      position: absolute;
      inset: 12%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 72%);
      opacity: 0.65;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-orb.is-playing::before { opacity: 1; }
    .orb-rings {
      position: absolute;
      inset: -4%;
      width: 108%;
      height: 108%;
      pointer-events: none;
      overflow: visible;
    }
    .orb-rings .orb-cw {
      transform-origin: 120px 120px;
      animation: spin-record 36s linear infinite;
      animation-play-state: paused;
    }
    .orb-rings .orb-ccw {
      transform-origin: 120px 120px;
      animation: spin-reverse 54s linear infinite;
      animation-play-state: paused;
    }
    .orb-rings.playing .orb-cw,
    .orb-rings.playing .orb-ccw {
      animation-play-state: running;
      will-change: transform;
    }
    .orb-moon {
      position: relative;
      width: 63%;
      height: 63%;
      border-radius: 50%;
      padding: 4px;
      border: 1px solid var(--line-strong);
      background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.22), transparent 65%);
      box-shadow: 0 0 34px var(--accent-glow), 0 12px 28px rgba(0, 0, 0, 0.28);
      overflow: hidden;
    }
    .orb-moon::after {
      content: ''; position: absolute; inset: 3px; pointer-events: none; border-radius: 50%;
      box-shadow: inset 2px 2px 3px #fff5, inset -6px -8px 11px #0d103855;
      background: radial-gradient(ellipse at 27% 16%, #fff4, transparent 34%);
    }
    .orb-moon img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }


    @keyframes star-twinkle {
      0%, 100% { opacity: 0.28; }
      50% { opacity: 0.95; }
    }
    @keyframes butterfly-float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-2.5px); }
    }

    /* ---------- Stage Mode 7: FILIGREE (银蕾花环 · 丝带、银枝与蝶影) ---------- */
    .stage-filigree {
      width: min(86%, 240px, 37dvh);
      aspect-ratio: 1;
      margin-top: 2px;
    }
    .stage-filigree::before {
      content: '';
      position: absolute;
      inset: 8%;
      border-radius: 50%;
      background: radial-gradient(circle, var(--accent-glow) 0%, transparent 70%);
      opacity: 0.55;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-filigree.is-playing::before { opacity: 0.9; }
    .filigree-wreath {
      position: absolute;
      inset: -6%;
      width: 112%;
      height: 112%;
      pointer-events: none;
      overflow: visible;
    }
    .filigree-wreath .lace-spin {
      transform-origin: 120px 120px;
      animation: spin-record 96s linear infinite;
      animation-play-state: paused;
    }
    .filigree-wreath.playing .lace-spin {
      animation-play-state: running;
      will-change: transform;
    }
    .filigree-wreath .bfly-group { transform-origin: 120px 120px; }
    .filigree-wreath.playing .bfly-group {
      animation: butterfly-float 3.8s ease-in-out infinite;
    }
    .filigree-disc {
      position: relative;
      width: 59%;
      height: 59%;
      border-radius: 50%;
      padding: 3px;
      border: 1px solid var(--accent);
      background: var(--bg-card);
      box-shadow: 0 0 22px var(--accent-glow), 0 10px 26px rgba(0, 0, 0, 0.24);
      overflow: hidden;
      animation: spin-record 32s linear infinite;
      animation-play-state: paused;
    }
    .filigree-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .filigree-disc img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    /* Sleek hairline jeweled top tonearm (well above the ring, delicate needle) */
    .top-arm {
      position: absolute;
      left: 50%;
      top: -9%;
      width: 42%;
      height: 44%;
      margin-left: -21%;
      overflow: visible;
      transform-origin: 50% 9%;
      transform: rotate(-16deg);
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
      z-index: 3;
    }
    .top-arm.playing { transform: rotate(0deg); }

    /* ---------- Stage Mode 8: GLITTER (星光闪粉 · 柔光星云晕 + 无边框星尘 + 璀璨星雨) ---------- */
    .stage-glitter {
      width: min(86%, 242px, 37dvh);
      aspect-ratio: 1;
      margin-bottom: 24px;
    }
    /* Pure diffused soft-glow halo ring (NO hard plastic donut!) */
    .stage-glitter::before {
      content: '';
      position: absolute;
      inset: 2%;
      border-radius: 50%;
      background: radial-gradient(circle,
        transparent 38%,
        rgba(220, 236, 255, 0.14) 47%,
        rgba(240, 248, 255, 0.24) 55%,
        rgba(176, 208, 255, 0.14) 64%,
        transparent 74%);
      opacity: 0.82;
      pointer-events: none;
      transition: opacity 0.35s ease;
    }
    .stage-glitter.is-playing::before { opacity: 1; }
    .glitter-svg {
      position: absolute;
      inset: -8%;
      width: 116%;
      height: 130%;
      pointer-events: none;
      overflow: visible;
    }
    .glitter-svg .glitter-ring-a {
      transform-origin: 120px 120px;
      animation: spin-record 48s linear infinite;
      animation-play-state: paused;
    }
    .glitter-svg .glitter-ring-b {
      transform-origin: 120px 120px;
      animation: spin-reverse 70s linear infinite;
      animation-play-state: paused;
    }
    .glitter-svg.playing .glitter-ring-a,
    .glitter-svg.playing .glitter-ring-b {
      animation-play-state: running;
      will-change: transform;
    }
    .glitter-svg .rain-a { opacity: 0.78; }
    .glitter-svg .rain-b { opacity: 0.56; }
    .glitter-svg.playing .rain-a { animation: star-twinkle 2.8s ease-in-out infinite; }
    .glitter-svg.playing .rain-b { animation: star-twinkle 3.6s ease-in-out 1.1s infinite; }
    .glitter-disc {
      position: relative;
      z-index: 2;
      width: 57%;
      height: 57%;
      border-radius: 50%;
      padding: 2px;
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow: 0 0 28px rgba(180, 214, 255, 0.35), 0 0 10px rgba(255, 255, 255, 0.22);
      overflow: hidden;
      animation: spin-record 28s linear infinite;
      animation-play-state: paused;
    }
    .glitter-disc.playing {
      animation-play-state: running;
      will-change: transform;
    }
    .glitter-disc img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    /* ---------- Now Playing Metadata & Action Row ---------- */
    .now-title {
      width: 100%;
      font-family: var(--font-serif);
      font-size: 18px;
      font-weight: 600;
      letter-spacing: 0.05em;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .now-artist {
      width: 100%;
      font-family: var(--font-serif);
      font-style: italic;
      color: var(--muted);
      font-size: 12px;
      letter-spacing: 0.06em;
      margin: 4px 0 11px;
      overflow-wrap: anywhere;
    }
    .now-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .now-stage.stage-swap {
      animation: stage-fade-in 0.24s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes stage-fade-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .now-switch {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 32px;
      border: 1px solid var(--line-strong);
      border-radius: 999px;
      padding: 5px 14px;
      color: var(--muted);
      background: var(--bg-card);
      font-family: var(--font-serif);
      font-size: 11px;
      letter-spacing: 0.06em;
      touch-action: manipulation;
      user-select: none;
    }
    .now-switch:hover { border-color: var(--accent); color: var(--fg); background: var(--accent-soft); }
    .now-switch b { color: var(--accent); font-weight: 600; }

    /* ========== Lyrics View (Cinematic Masked Poetic Page + Bilingual) ========== */
    .panel[data-page="lyrics"] .body {
      display: flex;
      flex-direction: column;
      padding: 10px 16px 6px;
      overflow: hidden;
    }
    .lyrics-head {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 6px 12px 11px;
      border-bottom: 1px solid var(--line);
      cursor: pointer;
    }
    .lyrics-cover {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      object-fit: cover;
      border: 1px solid var(--line-strong);
      padding: 2px;
      flex-shrink: 0;
    }
    .lyrics-meta { min-width: 0; text-align: left; }
    .lyrics-heading {
      font-family: var(--font-serif);
      font-size: 13.5px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lyrics-sub {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 10.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .lyrics-scroll {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      overflow-x: hidden;
      overscroll-behavior-y: contain;
      scrollbar-width: none;
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 11%, #000 86%, transparent 100%);
      mask-image: linear-gradient(to bottom, transparent 0%, #000 11%, #000 86%, transparent 100%);
    }
    .lyrics-scroll::-webkit-scrollbar { display: none; }
    .lyrics {
      white-space: pre-wrap;
      text-align: center;
      font-family: var(--font-serif);
      font-size: 13px;
      line-height: 1.95;
      color: var(--muted);
      padding: 36px 8px 96px;
      letter-spacing: 0.04em;
    }
    .lyrics .lrc-line {
      min-height: 1.7em;
      padding: 5px 8px;
      cursor: pointer;
      overflow-wrap: anywhere;
      transition: color 0.24s ease, opacity 0.24s ease, transform 0.24s ease;
      opacity: 0.62;
    }
    .lyrics .lrc-line:hover { opacity: 0.95; color: var(--fg); }
    .lyrics .lrc-trans {
      display: block;
      font-style: italic;
      font-size: 11px;
      color: var(--muted);
      opacity: 0.85;
      margin-top: 1px;
    }
    .lyrics .lrc-line.now {
      color: var(--fg);
      opacity: 1;
      font-weight: 600;
      font-size: 14.5px;
    }
    .lyrics .lrc-line.now .lrc-main::before {
      content: '◆ ';
      font-size: 8px;
      vertical-align: 2px;
      color: var(--accent);
    }
    .lyrics .lrc-line.now .lrc-main::after {
      content: ' ◆';
      font-size: 8px;
      vertical-align: 2px;
      color: var(--accent);
    }
    .lyrics .lrc-line.now .lrc-trans {
      color: var(--accent);
      opacity: 0.88;
      font-weight: 400;
    }

    /* ========== Player Footer (Mini Strip with Live Hairline Progress + Full Controls) ========== */
    .player {
      order: 4;
      flex-shrink: 0;
      position: relative;
      border-top: 1px solid var(--line);
      padding: 8px 13px 8px;
      background: var(--bg-elevated);
    }
    .mini-progress {
      position: absolute;
      top: -1px;
      left: 0;
      height: 1.5px;
      width: var(--progress, 0%);
      background: var(--accent);
      pointer-events: none;
      transition: width 0.25s linear;
    }
    .panel[data-page="now"] .mini-progress,
    .panel[data-page="lyrics"] .mini-progress { display: none; }

    .mini {
      display: flex;
      align-items: center;
      gap: 9px;
      min-height: 40px;
    }
    .playing-info {
      display: flex;
      align-items: center;
      gap: 9px;
      flex: 1;
      min-width: 0;
      cursor: pointer;
    }
    .mini-disc {
      position: relative;
      width: 35px;
      height: 35px;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      padding: 2.5px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: #181920;
    }
    .mini-disc::after {
      content: '';
      position: absolute;
      width: 6.5px;
      height: 6.5px;
      border-radius: 50%;
      background: var(--bg);
      border: 1.5px solid var(--accent);
      pointer-events: none;
    }
    .playing-info .cover {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }
    .playing-info .mini-disc.playing {
      border-color: var(--accent);
      animation: spin-record 16s linear infinite;
      will-change: transform;
    }
    .trackinfo { min-width: 0; flex: 1; }
    .trackinfo strong, .trackinfo small {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .trackinfo strong {
      font-family: var(--font-serif);
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .trackinfo small {
      font-family: var(--font-serif);
      font-style: italic;
      color: var(--muted);
      font-size: 10.5px;
    }
    .mini .mini-play, .mini .mini-queue {
      width: 31px;
      height: 31px;
      padding: 0;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border-radius: 50%;
      border: 1px solid var(--line);
      background: var(--bg-card);
    }
    .mini .mini-play { border-color: var(--line-strong); color: var(--accent); }
    .mini .mini-play:hover, .mini .mini-queue:hover { border-color: var(--accent); background: var(--accent-soft); }
    .mini .mini-play svg, .mini .mini-queue svg { width: 13px; height: 13px; }

    .full-controls { display: none; }
    .panel[data-page="now"] .player,
    .panel[data-page="lyrics"] .player {
      border-top: 1px solid var(--line);
      padding: 11px 18px 16px;
      background: linear-gradient(to top, var(--bg-elevated) 78%, transparent);
    }
    .seekrow {
      display: flex;
      align-items: center;
      gap: 9px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.06em;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .seekrow input {
      min-width: 0;
      flex: 1;
      height: 18px;
      appearance: none;
      -webkit-appearance: none;
      background: transparent;
      cursor: pointer;
      touch-action: none;
    }
    .seekrow input::-webkit-slider-runnable-track {
      height: 1.5px;
      background: linear-gradient(to right, var(--accent) var(--progress, 0%), var(--line-strong) var(--progress, 0%));
    }
    .seekrow input::-webkit-slider-thumb {
      appearance: none;
      -webkit-appearance: none;
      height: 10px;
      width: 10px;
      margin-top: -4.25px;
      border-radius: 50%;
      background: var(--accent);
      box-shadow: 0 0 0 2.5px var(--bg), 0 0 0 3.5px var(--accent-glow);
    }
    .seekrow input::-moz-range-track { height: 1.5px; background: var(--line-strong); }
    .seekrow input::-moz-range-progress { height: 1.5px; background: var(--accent); }
    .seekrow input::-moz-range-thumb {
      height: 10px;
      width: 10px;
      border: 2px solid var(--bg);
      border-radius: 50%;
      background: var(--accent);
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 9px;
      gap: 4px;
    }
    .controls button {
      min-width: 34px;
      height: 34px;
      padding: 0 6px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      color: var(--fg);
    }
    .controls button svg { width: 15px; height: 15px; }
    .controls .mode {
      border-radius: 999px;
      height: 26px;
      padding: 0 10px;
      font-family: var(--font-mono);
      font-size: 9.5px;
      letter-spacing: 0.08em;
      color: var(--muted);
      border: 1px solid var(--line);
      background: var(--bg-card);
    }
    .controls .mode:hover { border-color: var(--accent); color: var(--fg); }
    .controls .play {
      width: 46px;
      height: 46px;
      border: 1px solid var(--accent);
      background: var(--accent);
      color: var(--accent-fg);
      box-shadow: 0 0 0 3px var(--bg), 0 0 0 4px var(--line-strong), 0 6px 18px var(--accent-glow);
    }
    .controls .play svg { width: 17px; height: 17px; }
    .controls .play:hover { opacity: 0.92; background: var(--accent); transform: scale(1.03); }

    /* ========== Bottom Editorial Navigation ========== */
    .nav {
      order: 5;
      flex-shrink: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      border-top: 1px solid var(--line);
      background: var(--bg-elevated);
      padding: 0 6px max(5px, env(safe-area-inset-bottom));
    }
    .nav button {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1px;
      padding: 8px 4px 7px;
      border-radius: 0;
      color: var(--muted);
    }
    .nav button:hover { background: var(--soft); color: var(--fg); }
    .nav .nav-roman {
      font-family: var(--font-serif);
      font-style: italic;
      font-size: 9.5px;
      letter-spacing: 0.16em;
      line-height: 1.2;
    }
    .nav .nav-label {
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.08em;
    }
    .nav .active {
      color: var(--fg);
      font-weight: 600;
    }
    .nav .active .nav-roman { color: var(--accent); }
    .nav .active::before {
      content: '';
      position: absolute;
      top: -1px;
      left: 26%;
      right: 26%;
      height: 1.5px;
      background: var(--accent);
    }
    .nav .active::after {
      content: '';
      position: absolute;
      top: -3px;
      left: 50%;
      width: 4px;
      height: 4px;
      margin-left: -2px;
      background: var(--accent);
      transform: rotate(45deg);
    }

    /* ========== Visual Settings View ========== */
    .settings { display: grid; gap: 11px; padding-top: 2px; }
    .settings-group-label {
      font-family: var(--font-serif);
      font-size: 11.5px;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-top: 4px;
    }
    .skin-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 7px;
    }
    .skin-card {
      display: flex;
      align-items: center;
      gap: 8px;
      text-align: left;
      padding: 8px 9px;
      border: 1px solid var(--line);
      border-radius: 3px;
      background: var(--bg-card);
      position: relative;
    }
    .skin-card.full-span { grid-column: 1 / -1; }
    .skin-card:hover { border-color: var(--line-strong); background: var(--soft); }
    .skin-card.active {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .skin-swatch {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      position: relative;
      overflow: hidden;
    }
    .skin-swatch.sw-auto { background: linear-gradient(135deg, #f3f0e8 50%, #111219 50%); }
    .skin-swatch.sw-paper { background: radial-gradient(circle at 62% 38%, #1a3fd8 26%, #f3f0e8 28%); }
    .skin-swatch.sw-astrolabe { background: radial-gradient(circle at 62% 38%, #cbc6f0 26%, #111219 28%); }
    .skin-swatch.sw-celadon { background: radial-gradient(circle at 62% 38%, #3d6b76 26%, #eef1f0 28%); }
    .skin-swatch.sw-velvet { background: radial-gradient(circle at 62% 38%, #d4af7a 26%, #331019 28%); }
    .skin-swatch.sw-peach { background: radial-gradient(circle at 62% 38%, #d45d6e 26%, #faf2f0 28%); }
    .skin-swatch.sw-film { background: radial-gradient(circle at 62% 38%, #e05a3a 26%, #16171a 28%); }
    .skin-swatch.sw-tavern { background: linear-gradient(135deg, var(--SmartThemeBlurTintColor, #333) 50%, var(--SmartThemeQuoteColor, #9fb4ff) 50%); }
    .skin-swatch.sw-netease { background: radial-gradient(circle at 62% 38%, #bf3028 26%, #f6f2eb 28%); }
    .skin-swatch.sw-lace { background: radial-gradient(circle at 62% 38%, #d8e9fc 26%, #333b4d 28%); }
    .skin-swatch.sw-stardust { background: radial-gradient(circle at 62% 38%, #e8f1ff 26%, #13214a 28%); }
    .skin-card-text { min-width: 0; flex: 1; }
    .skin-card-text strong {
      display: flex;
      align-items: center;
      gap: 4px;
      font-family: var(--font-serif);
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .skin-badge {
      font-family: var(--font-mono);
      font-size: 7.5px;
      letter-spacing: 0.06em;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 0 3px;
      line-height: 1.3;
      flex-shrink: 0;
    }
    .skin-card-text small {
      display: block;
      font-size: 9.5px;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Stage Mode pills grid in Settings */
    .stage-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .stage-pill {
      border: 1px solid var(--line);
      border-radius: 3px;
      padding: 7px 5px;
      text-align: center;
      background: var(--bg-card);
      color: var(--muted);
      font-family: var(--font-serif);
      font-size: 11px;
    }
    .stage-pill.full-span { grid-column: 1 / -1; }
    .stage-pill:hover { border-color: var(--line-strong); color: var(--fg); }
    .stage-pill.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }

    /* Segmented Quality Selector */
    .seg-group {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 6px;
    }
    .seg-btn {
      border: 1px solid var(--line);
      border-radius: 999px;
      padding: 6px 4px;
      font-family: var(--font-serif);
      font-size: 11px;
      text-align: center;
      background: var(--bg-card);
      color: var(--muted);
    }
    .seg-btn:hover { border-color: var(--line-strong); color: var(--fg); }
    .seg-btn.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }

    /* Editorial Toggle Switch Row */
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 11px;
      border: 1px solid var(--line);
      border-radius: 3px;
      background: var(--bg-card);
      cursor: pointer;
    }
    .toggle-row span { font-family: var(--font-serif); font-size: 12px; }
    .toggle-row input {
      appearance: none;
      -webkit-appearance: none;
      width: 34px;
      height: 18px;
      border-radius: 999px;
      border: 1px solid var(--line-strong);
      background: var(--bg-surface);
      position: relative;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.2s ease, border-color 0.2s ease;
    }
    .toggle-row input::after {
      content: '';
      position: absolute;
      top: 2px;
      left: 2px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--muted);
      transition: transform 0.2s ease, background-color 0.2s ease;
    }
    .toggle-row input:checked {
      border-color: var(--accent);
      background: var(--accent-soft);
    }
    .toggle-row input:checked::after {
      transform: translateX(16px);
      background: var(--accent);
    }

    .settings .wallpaper-file {
      width: 100%;
      max-width: 100%;
      font-size: 11px;
      padding: 8px 9px;
      border: 1px dashed var(--line-strong);
      border-radius: 3px;
      background: var(--bg-card);
    }
    .settings .primary { width: 100%; margin-top: 2px; }
    .settings-divider {
      height: 1px;
      background: var(--line);
      margin: 4px 0;
    }

    /* ========== Responsive & Reduced Motion ========== */
    @media (max-height: 460px) {
      .panel { height: 88vh; height: 88dvh; max-height: calc(100dvh - 22px); }
      .stage-vinyl, .stage-orb, .stage-filigree, .stage-glitter { width: min(72%, 148px, 37dvh); }
      .stage-gallery, .stage-scroll { width: min(66%, 142px, 34dvh); }
      .stage-jewel { height: min(142px, 31dvh); }
      .now-stage { margin: 2px auto 8px; }
      .panel[data-page="now"] .body { padding-top: 4px; }
    }
    @media (max-width: 315px) {
      .panel { width: 93vw; max-width: calc(100vw - 14px); }
      .shelf { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .skin-grid { grid-template-columns: 1fr; }
      .stage-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .head .account { max-width: 22%; }
      .tile { padding: 9px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .panel.opening, .record.playing, .cd-disc.playing, .ball.playing .ball-orbit, .ball.playing .ball-halo,
      .stage-geo.playing .astro-ring, .orb-rings.playing .orb-cw, .orb-rings.playing .orb-ccw,
      .fan-pendant.playing, .gallery-plumb.playing, .filigree-wreath.playing .lace-spin, .ball.playing .ball-frame .bc-spin, .ball.playing .ball-frame .bc-sway, .ball.playing .ball-frame .bc-float, .ball.playing .ball-frame .bc-blink, .ball.has-art.playing .ball-art img, .ball.playing .ball-eq i, .film-led.playing i, .mini-disc.playing, .eq.playing i,
      .filigree-disc.playing, .filigree-wreath.playing .bfly-group, .glitter-disc.playing,
      .glitter-svg.playing .glitter-ring-a, .glitter-svg.playing .glitter-ring-b,
      .glitter-svg.playing .rain-a, .glitter-svg.playing .rain-b {
        animation: none !important;
      }
    }
  `;

  root.innerHTML = [
    '<style>', CSS, '</style>',
    '<button part="ball" type="button" class="ball" data-ball-charm="swallow" aria-label="网易云音乐" title="桃桃 · 余音">',
      '<span class="ball-shell">',
        '<svg class="ball-frame" viewBox="-7 -7 68 68" fill="none" aria-hidden="true">',
        '<defs>',
        '<linearGradient id="tm-metal" x2=".8" y2="1"><stop stop-color="#ab7440"/><stop offset=".34" stop-color="#fff1c6"/><stop offset=".57" stop-color="#af8050"/><stop offset=".9" stop-color="#f6d597"/></linearGradient>',
        '<radialGradient id="tm-small-peach" cy=".87" r=".86"><stop stop-color="#b94260"/><stop offset=".47" stop-color="#f9aabb"/><stop offset="1" stop-color="#fff5ed"/></radialGradient>',
        '</defs>',
          // Live circular progress arc (shared across all round charms)
          '<circle class="ball-prog" cx="27" cy="27" r="22.5" stroke="var(--accent)" stroke-width="1.35" stroke-linecap="round"/>',

          // 1. Paper Gallery — 飞燕罗盘 (Drafting Compass + Klein-Blue Swallow)
          '<g class="ball-charm bc-swallow">',
            '<circle class="bc-spin" cx="27" cy="27" r="25.2" stroke="var(--line-strong)" stroke-width="0.65" stroke-dasharray="2 3.8"/>',
            '<path d="M27 -1.5v4.5M27 51v4.5M-1.5 27h4.5M51 27h4.5" stroke="var(--accent)" stroke-width="0.95"/>',
            '<path d="M3 20A25 25 0 0 1 20 3M34 51A25 25 0 0 0 51 34" stroke="var(--accent)" stroke-width=".85" opacity=".77"/>',
            '<g transform="translate(35 10.5) scale(.79)">',
              '<g class="bc-float" fill="var(--accent)" stroke="var(--bg)" stroke-width=".65" stroke-linejoin="round" paint-order="stroke">', SWALLOW_SVG, '</g>',
            '</g>',
            '<circle cx="8" cy="46" r="1.5" fill="var(--accent)" opacity="0.72"/>',
          '</g>',

          // 2. 浑天星仪
          '<g class="ball-charm bc-astrolabe">',
            '<circle cx="27" cy="27" r="24.7" stroke="var(--accent)" stroke-opacity=".48" stroke-width="1"/>',
            '<circle cx="27" cy="27" r="26.9" stroke="var(--accent)" stroke-opacity=".54" stroke-width=".8" stroke-dasharray=".8 3.9"/>',
            '<g class="bc-spin">',
              '<g transform="rotate(-32 27 27)">',
                '<ellipse cx="27" cy="27" rx="30.5" ry="13.2" stroke="var(--accent)" stroke-width="1"/>',
                '<circle cx="-3.5" cy="27" r="2.1" fill="var(--accent)" stroke="var(--bg)" stroke-width=".7"/>',
              '</g>',
            '</g>',
            '<path d="M48 0C44 4 47 9 52 8.3C48.6 12.4 42 10 42 5.7C42 2.8 44.4.4 48 0Z" fill="var(--accent)" stroke="var(--bg)" stroke-width=".85"/>',
            '<path d="M38 0v5m-2.5-2.5h5M53 12v4m-2-2h4" stroke="var(--accent)" stroke-width=".92"/>',
            '<path d="M7 45l1 2.7 2.7 1-2.7 1L7 52.4 6 49.7l-2.7-1 2.7-1Z" fill="#f4efff"/>',
          '</g>',

          // 3. 银蕾蝶框
          '<g class="ball-charm bc-lace">',
            '<circle cx="27" cy="27" r="23.8" stroke="var(--accent)" stroke-width="2.4" stroke-opacity=".24"/>',
            '<circle cx="27" cy="27" r="25" stroke="#e5f1fc" stroke-width="1.5" stroke-linecap="round" stroke-dasharray=".25 4.65" opacity=".9"/>',
            '<path d="M3.5 27C.5 21 4.5 16 9 14C11 8 16 5 22 6C27 2 33 4.5 37 8C43 8 47 12 47.6 17.2C52 21 53 27 49.9 32C51 38 47 43 42 45C39 50 33 51 27 48.6C22 52 16 50 12 45.5C6 45 3.5 40 4.5 34.7C1 32 1 30 3.5 27Z" stroke="#c8ddf3" stroke-width=".85" opacity=".82"/>',
            '<g transform="translate(9 9) rotate(-26)">',
              '<g class="bc-float" stroke="#edf6ff" stroke-width=".8" stroke-linejoin="round">',
                '<path d="M0 1C-5 1-10-2-9-7C-8-11-3-9 0-1C4-7 9-9 10-5C10-1 4 1 0 1Z" fill="#a5c7e3" fill-opacity=".78"/>',
                '<path d="M0 1C-5-1-9 2-7 5C-5 8-2 4 0 1C4 0 8 2 6 5C4 7 1 4 0 1Z" fill="#d6e8fa" fill-opacity=".63"/>',
                '<path d="M0 1Q-4-2-8-6M0 1Q6-1 9-5M0 1L-5 5M0 1L5 4" stroke="#688db8" stroke-width=".66"/>',
                '<path d="M0 4v-5q-1-2-2-3m2 3q1-2 2-3" stroke-linecap="round"/>',
              '</g>',
            '</g>',
            '<path d="M27 50v5" stroke="#dcecff" stroke-width=".8"/>',
            '<path d="M27 54 30 58 27 62 24 58Z" fill="#e8f3ff" stroke="#9bb7d4" stroke-width=".65"/>',
          '</g>',

          // 4. 羽翼星环
          '<g class="ball-charm bc-wings">',
            '<circle cx="27" cy="27" r="24.5" stroke="#acccff" stroke-width="1.1" opacity=".57"/>',
            '<g class="bc-float" stroke="#e8f3ff" stroke-width=".9" stroke-linejoin="round" stroke-linecap="round">',
              '<g id="tm-charm-wing">',
                '<path d="M9.5 25C10 20 4 20 .6 19.3C-2 18.7-4.4 16.2-5.4 16.7C-7.1 17.5-5 22-2.7 23C-4 25-1.6 27.5.7 27.2C.1 29.5 3 31.5 5.5 29.7C8 30.8 10.4 28.5 9.5 25Z" fill="#9ab9ed" fill-opacity=".4"/>',
                '<path d="M-4 20Q-1 22 4 22M1 25Q4 25 6 24" stroke="#fff" stroke-width=".68"/>',
                '<path d="M-2.7 23Q-.1 24 1.8 23.8M.7 27.2Q2.6 27.5 3.9 26.6M5.5 29.7C3.7 28.1 5.3 25 7.3 25.4" fill="none" stroke-opacity=".84"/>',
              '</g>',
              '<use href="#tm-charm-wing" transform="translate(54 0) scale(-1 1)"/>',
            '</g>',
            '<path class="bc-blink" d="M27-4l1.5 4.5L33 2l-4.5 1.5L27 8l-1.5-4.5L21 2l4.5-1.5Z" fill="#f0f7ff"/>',
            '<path d="M21 51h.1m5.9 3h.1m5.9-3h.1" stroke="#e2edff" stroke-width="1.6" stroke-linecap="round"/>',
          '</g>',

          // 5. 海棠玉佩
          '<g class="ball-charm bc-jade">',
            '<path d="M27 2C34 2 34.5 8 41.5 9C47 10 46 15 48.5 19C52.5 24 52.5 30 48.5 35C46 39 47 44 41.5 45C34.5 46 34 52 27 52C20 52 19.5 46 12.5 45C7 44 8 39 5.5 35C1.5 30 1.5 24 5.5 19C8 15 7 10 12.5 9C19.5 8 20 2 27 2Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.2"/>',
            '<circle cx="27" cy="27" r="21" stroke="var(--accent)" stroke-width=".7" opacity=".52"/>',
            '<path d="M5 21Q6 14 13 12M41 42Q47 39 48 33" stroke="#fffdf1" stroke-width="1.25" stroke-linecap="round"/>',
            '<path d="M27 3C24.8 2 22-.4 23.6-2.2C25-3.6 27-1.4 27 1C27-1.4 29-3.6 30.4-2.2C32-.4 29.2 2 27 3Z" fill="#a75549" stroke="var(--bg)" stroke-width=".45"/>',
            '<g class="bc-sway">',
              '<path d="M27 51v4m0 2.4-2.4 6m2.4-6V64m0-6.6 2.4 6" stroke="#a75549" stroke-width=".9" stroke-linecap="round"/>',
              '<path d="M27 53.5 29 56 27 58.5 25 56Z" fill="var(--bg)" stroke="var(--accent)" stroke-width=".85"/>',
            '</g>',
          '</g>',

          // 6. 哥特怀表
          '<g class="ball-charm bc-watch">',
            '<circle cx="27" cy="-2" r="3.7" fill="var(--bg)" stroke="#dac091" stroke-width="1.1"/>',
            '<rect x="23.6" y="1" width="6.8" height="4.4" rx="1.2" fill="#a78353" stroke="#f0ddb8" stroke-width=".65"/>',
            '<path d="M25.5 1.8v2.4m3-2.4v2.4" stroke="#795d42" stroke-width=".75"/>',
            '<circle cx="27" cy="27" r="25" stroke="url(#tm-metal)" stroke-width="2"/>',
            '<circle cx="27" cy="27" r="25.7" stroke="#f3dcad" stroke-width=".55" opacity=".85"/>',
            '<circle cx="27" cy="27" r="22.9" stroke="#dfc290" stroke-width=".85" stroke-dasharray=".6 2.4"/>',
            '<path d="M27 5.4v3.6M27 45v3.6M5.4 27H9m36 0h3.6" stroke="#ffe5b8" stroke-width="1.15"/>',
            '<path d="M11 11l2 2M41 41l2 2M11 43l2-2M41 13l2-2" stroke="#f1d89e" stroke-width="1.2"/>',
            '<path d="M27 52.3 29.5 56 27 59.7 24.5 56Z" fill="#b99964" stroke="#f6dca9" stroke-width=".7"/>',
          '</g>',

          // 7. 白桃繁花
          '<g class="ball-charm bc-blossom">',
            '<circle cx="27" cy="27" r="24.3" stroke="#c9667b" stroke-width=".95" opacity=".48"/>',
            '<path d="M5 42a26 26 0 0 0 35 9m-33-14a23.4 23.4 0 0 0 29 12" stroke="#c9667b" stroke-width=".8" stroke-linecap="round" opacity=".62"/>',
            '<path d="M43 13C39 9 32 10 29 5C35 3 41 5 43 13ZM47 16C51 15 55 17 56 22C51 22 48 20 47 16Z" fill="#adc195" stroke="#768957" stroke-width=".65"/>',
            '<path d="M32 5q6 2 10 6m7 6 5 3" stroke="#768957" stroke-width=".55"/>',
            '<g transform="translate(45 9) rotate(13) scale(1.22)" stroke="#a75d71" stroke-width=".48" stroke-linejoin="round">',
              '<g fill="url(#tm-small-peach)" stroke-width=".52">',
                '<path d="M0 0C-7-2-5-7-3-7L-2-6C1-8 2-3 0 0Z"/>',
                '<path d="M0 0C0-5 5-8 6-5Q8-1 0 0Z"/>',
                '<path d="M0 0C6-3 9 1 7 3Q4 6 0 0Z"/>',
                '<path d="M0 0C5 3 3 8 1 7Q-4 7 0 0Z"/>',
                '<path d="M0 0Q-4 7-7 3C-9-1-4-3 0 0Z"/>',
              '</g>',
              '<path d="M0 0l-2-3M0 0l3-3M0 0l4 2M0 0v4M0 0l-4 1" stroke="#a34350" stroke-width=".7"/>',
              '<circle r="1.25" fill="#f1bc6d"/>',
            '</g>',
            '<path d="M8 46C6 43 8 40 11 41C13 43 11 45 8 46Z" fill="#d78297"/>',
          '</g>',

          // 8. 35mm 镜头
          '<g class="ball-charm bc-lens">',
            '<circle cx="27" cy="27" r="25.5" stroke="#9da5ae" stroke-width="2.6" stroke-opacity=".62"/>',
            '<circle cx="27" cy="27" r="26.3" stroke="#e3e6eb" stroke-width="1.15" stroke-dasharray=".75 2.24" opacity=".83"/>',
            '<circle cx="27" cy="27" r="22.8" stroke="#d1d6df" stroke-width=".75" opacity=".57"/>',
            '<path d="M3 26A24 24 0 0 1 26 3M28 51A24 24 0 0 0 51 28" stroke="#fbfcff" stroke-width=".95"/>',
            '<path d="M7.5 23.5v-3m0 13v-3m39-7v-3m0 13v-3M24 6.5h6m-6 41h6" stroke="#e0ddd7" stroke-width="1" stroke-linecap="round"/>',
            '<rect x="42" y="5.3" width="9.1" height="5.6" rx="1.4" fill="#201b1c" stroke="#b78e7b" stroke-width=".8"/>',
            '<circle class="bc-blink" cx="46.55" cy="8.1" r="1.7" fill="#fa7753"/>',
          '</g>',

          // 9. 朱砂印盘
          '<g class="ball-charm bc-seal">',
            '<path d="M27 1.2C31 .3 34 3.6 38 3C42 3 44 7 47 9C51 11 50 15 52 19C54 22 52 25 53 29C53.8 33 50.2 35 50 39C49.5 43 46 44 43 47C39 51 35.5 49.5 32.5 52C29.5 54 26 52 23 52C19 53 17 50 13 49C9 48 8 44 5.3 42C2.7 39 4 35 2.4 31C.5 27 3 24.5 2.6 20.7C2 16.7 6 15 7 11C8 7 12.5 7 15.5 4C18.5 1 22.5 3 27 1.2Z" fill="#a74138" fill-opacity=".2" stroke="#a74138" stroke-width="1.4"/>',
            '<circle cx="27" cy="27" r="23.1" stroke="#a74138" stroke-width=".75"/>',
            '<path d="M6 19A22 22 0 0 1 19 6M35 48A22 22 0 0 0 48 35" stroke="#ffbd94" stroke-width="1" stroke-linecap="round"/>',
            '<path d="M27 3.8 29.7 6.5 27 9.2 24.3 6.5Zm0 41 2.7 2.7-2.7 2.7-2.7-2.7Z" fill="#a74138"/>',
          '</g>',
        '</svg>',
        '<span class="ball-art">',
          '<img class="ball-cover" hidden alt="">',
          '<svg class="ball-sigil" viewBox="0 0 24 24" fill="none" aria-hidden="true">',
            '<path d="M12 2.2L13.8 9.2L20.8 11L13.8 12.8L12 19.8L10.2 12.8L3.2 11L10.2 9.2Z" fill="currentColor"/>',
            '<circle cx="18.2" cy="5.6" r="1.15" fill="currentColor" opacity="0.65"/>',
          '</svg>',
        '</span>',
        '<span class="ball-eq" aria-hidden="true"><i></i><i></i><i></i></span>',
      '</span>',
    '</button>',
    '<dialog part="panel" class="panel" hidden aria-label="桃桃余音">',
      BACKDROP_SVG,
      '<header part="header" class="head">',
        '<button class="back icon-btn" hidden aria-label="返回" title="返回">', ICONS.back, '</button>',
        '<div class="head-brand"><span class="head-vol">VOL.01</span><strong>余音 · ECHO</strong></div>',
        '<button type="button" class="account" hidden>网易云</button>',
        '<button class="theme-toggle icon-btn" aria-label="切换昼夜主题" title="切换昼夜主题">', ICONS.moon, '</button>',
        '<button class="settings-entry icon-btn" hidden aria-label="外观与设置" title="外观与设置">', ICONS.settings, '</button>',
        '<button class="close icon-btn" aria-label="收起" title="收起">', ICONS.close, '</button>',
      '</header>',
      '<nav part="nav" class="nav" hidden>',
        '<button data-tab="home"><span class="nav-roman">I.</span><span class="nav-label">首页</span></button>',
        '<button data-tab="search"><span class="nav-roman">II.</span><span class="nav-label">搜索</span></button>',
        '<button data-tab="lists"><span class="nav-roman">III.</span><span class="nav-label">我的</span></button>',
      '</nav>',
      '<main part="body" class="body"></main>',
      '<div class="message" role="status" aria-live="polite"></div>',
      '<footer part="player" class="player" hidden>',
        '<div class="mini-progress" aria-hidden="true"></div>',
        '<div class="mini">',
          '<div class="playing-info" role="button" tabindex="0">',
            '<div class="mini-disc"><img class="cover" hidden alt=""></div>',
            '<div class="trackinfo"><strong>还没有播放歌曲</strong><small>Select a melody</small></div>',
          '</div>',
          '<button class="mini-play" aria-label="播放暂停">', ICONS.play, '</button>',
          '<button class="mini-queue" aria-label="播放队列">', ICONS.queue, '</button>',
        '</div>',
        '<div class="full-controls">',
          '<div class="seekrow"><span class="elapsed">0:00</span><input class="seek" aria-label="进度" type="range" min="0" max="1000" value="0"><span class="duration-total">0:00</span></div>',
          '<div class="controls">',
            '<button class="mode" aria-label="播放模式">顺序</button>',
            '<button class="prev" aria-label="上一首">', ICONS.prev, '</button>',
            '<button class="play" aria-label="播放或暂停">', ICONS.play, '</button>',
            '<button class="next" aria-label="下一首">', ICONS.next, '</button>',
            '<button class="queue-button" aria-label="播放列表">', ICONS.queue, '</button>',
          '</div>',
        '</div>',
      '</footer>',
    '</dialog>'
  ].join('');

  document.documentElement.append(host);

  const $ = s => root.querySelector(s);
  const ball = $('.ball'), panel = $('.panel'), body = $('.body'), audio = new Audio();
  audio.preload = 'metadata';

  // Appearance choices are defined by the frontend and stored per user on the server.
  const EXT_SKIN_KEY = 'taomini-music-ext-skin-v1';
  const STAGE_MODE_KEY = 'taomini-music-stage-mode-v1';
  const BALL_STYLE_KEY = 'taomini-music-ball-charm-v2';
  const SEARCH_HIST_KEY = 'taomini-music-search-hist-v1';
  const BALL_CHARMS = ['swallow', 'astrolabe', 'lace', 'wings', 'jade', 'watch', 'blossom', 'lens', 'seal', 'capsule'];
  const BALL_CHARM_LABELS = {
    auto: '跟随主题自动换装',
    swallow: '飞燕罗盘',
    astrolabe: '浑天星仪',
    lace: '银蕾蝶框',
    wings: '羽翼星环',
    jade: '海棠玉佩',
    watch: '哥特怀表',
    blossom: '白桃繁花',
    lens: '35mm 镜头',
    seal: '朱砂印盘',
    capsule: '迷你律动音匣'
  };
  const THEME_DEFAULT_BALL = {
    paper: 'swallow',
    astrolabe: 'astrolabe',
    lace: 'lace',
    stardust: 'wings',
    celadon: 'jade',
    velvet: 'watch',
    peach: 'blossom',
    film: 'lens',
    netease: 'seal',
    tavern: 'swallow'
  };
  const DARK_SKINS = new Set(['astrolabe', 'lace', 'stardust', 'velvet', 'film']);
  const SKIN_LABELS = {
    paper: '纸本画廊',
    astrolabe: '暗夜星穹',
    lace: '雾霭银蕾',
    stardust: '点亮星光',
    celadon: '天青汝瓷',
    velvet: '暗红丝绒',
    peach: '盛夏白桃',
    film: '银盐胶片',
    tavern: '跟随酒馆',
    netease: '复古朱砂'
  };

  // Each theme pairs with its own distinct physical player object by default!
  const STAGE_MODES = ['filigree', 'glitter', 'gallery', 'jewel', 'film', 'scroll', 'orb', 'vinyl'];
  const STAGE_LABELS = {
    auto: '跟随主题',
    filigree: '银蕾花环',
    glitter: '星光闪粉',
    gallery: '画册展框',
    jewel: '透光 CD 盒',
    film: '35mm 电影帧',
    scroll: '宋画圆窗',
    orb: '悬浮星仪',
    vinyl: '典藏黑胶'
  };
  const THEME_DEFAULT_STAGE = {
    paper: 'gallery',
    astrolabe: 'orb',
    lace: 'filigree',
    stardust: 'glitter',
    celadon: 'scroll',
    velvet: 'vinyl',
    peach: 'jewel',
    film: 'film',
    tavern: 'gallery',
    netease: 'vinyl'
  };

  const skinModes = new Set(['auto', ...Object.keys(SKIN_LABELS)]);
  let stageJustSwapped = false;

  function readStorage(key) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const value = window[name].getItem(key);
        if (value) return value;
      } catch {}
    }
    return '';
  }

  function writeStorage(key, value) {
    for (const name of ['localStorage', 'sessionStorage']) {
      try {
        const store = window[name];
        if (value) store.setItem(key, value);
        else store.removeItem(key);
      } catch {}
    }
  }

  function getBallPref() { return BALL_CHARMS.includes(pref.ballCharm) ? pref.ballCharm : 'auto'; }
  function getActiveBallCharm() {
    const charm = getBallPref();
    if (charm !== 'auto') return charm;
    return THEME_DEFAULT_BALL[getSkin()] || 'swallow';
  }
  function syncBallCharm() {
    const charm = getActiveBallCharm();
    ball.dataset.ballCharm = charm;
    ball.title = '桃桃 · 余音（' + (BALL_CHARM_LABELS[charm] || charm) + '）';
  }
  let searchHistory = (() => {
    try {
      const raw = readStorage(SEARCH_HIST_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x.trim()).slice(0, 8) : [];
    } catch { return []; }
  })();
  function pushSearchHistory(q) {
    const t = String(q || '').trim();
    if (!t) return;
    searchHistory = [t, ...searchHistory.filter(x => x !== t)].slice(0, 8);
    try { writeStorage(SEARCH_HIST_KEY, JSON.stringify(searchHistory)); } catch {}
  }
  function clearSearchHistory() {
    searchHistory = [];
    writeStorage(SEARCH_HIST_KEY, '');
  }

  let pref = {};
  let settingsLoad = null, settingsWrites = Promise.resolve();
  audio.volume = 1;

  function getSkinMode() {
    return skinModes.has(pref.skinMode) ? pref.skinMode : 'auto';
  }

  function getStagePref() {
    return STAGE_MODES.includes(pref.stageMode) ? pref.stageMode : 'auto';
  }

  function getSkin() {
    const m = getSkinMode();
    if (m && m !== 'auto') return m;
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'paper' : 'astrolabe';
  }

  function getActiveStageMode() {
    const chosen = getStagePref();
    if (chosen !== 'auto') return chosen;
    return THEME_DEFAULT_STAGE[getSkin()] || 'gallery';
  }

  function applySkin() {
    const skin = getSkin();
    const m = getSkinMode();
    host.dataset.skin = skin;
    syncBallCharm();
    try {
      const font = getComputedStyle(document.body).fontFamily;
      if (font) host.style.setProperty('--music-font', font);
    } catch {}
    const custom = typeof pref.wallpaper === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(pref.wallpaper);
    panel.classList.toggle('custom-wallpaper', custom);
    if (custom) {
      panel.style.setProperty('--music-wallpaper', 'linear-gradient(rgba(12,14,22,.34),rgba(12,14,22,.76)),url("' + pref.wallpaper + '")');
    } else {
      panel.style.removeProperty('--music-wallpaper');
    }
    const toggleBtn = $('.theme-toggle');
    if (toggleBtn) {
      const isNight = DARK_SKINS.has(skin);
      toggleBtn.innerHTML = isNight ? ICONS.sun : ICONS.moon;
      const skinLabel = SKIN_LABELS[skin] || skin;
      toggleBtn.title = '当前：' + skinLabel + (m === 'auto' ? '（自动日夜）' : '（手动）') + ' · 点击切换昼夜';
    }
  }
  applySkin();
  function syncTimedSkin() {
    if (host.dataset.skin !== getSkin()) {
      applySkin();
      if (opened && tab === 'now' && getStagePref() === 'auto') renderView();
    }
  }
  const skinTimer = setInterval(syncTimedSkin, 15000);

  let dead = false, opened = false, profile = null, tab = 'home', viewRev = 0, playRev = 0, qrRev = 0, qrTimer;
  let recommendations = null, recommendLoading = false, recommendError = '', listLoading = false, listLoaded = false;
  let returnTab = 'home', listReturn = 'lists', accountRev = 0, queuePlaylist = null;
  let search = { query: '', tracks: [], total: 0 }, lists = { items: [], more: true }, selected = null;
  let queue = [], at = -1, current = null, lyrics = [], activeLyric = -1, mode = 'order';
  const listeners = [];
  let menuButton = null, settingsButton = null, menuObserver = null, openAnimTimer = null;

  function listen(el, event, fn, options) { el.addEventListener(event, fn, options); listeners.push(() => el.removeEventListener(event, fn, options)); }
  function node(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function button(txt, fn, cls = '') { const b = node('button', cls, txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function message(t = '', error = false) {
    const el = $('.message');
    el.textContent = t;
    el.classList.toggle('error', error);
  }
  function clock(s) { s = Number(s); if (!Number.isFinite(s) || s < 0) return '0:00'; return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function greetingPair() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return ['晨光序曲', 'MORNING PRELUDE'];
    if (h >= 11 && h < 14) return ['午间微风', 'NOON INTERLUDE'];
    if (h >= 14 && h < 18) return ['午后长廊', 'AFTERNOON GALLERY'];
    if (h >= 18 && h < 22) return ['暮色余音', 'TWILIGHT REVERIE'];
    return ['午夜星穹', 'MIDNIGHT NOCTURNE'];
  }
  function image(el, url) {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) throw 0;
      u.protocol = 'https:';
      el.src = u.href;
      el.hidden = false;
    } catch {
      el.removeAttribute('src');
      el.hidden = true;
    }
  }



  function legacyAppearance() {
    const result = {};
    for (const storageName of ['localStorage', 'sessionStorage']) {
      try {
        const storage = window[storageName];
        const skinMode = storage.getItem(EXT_SKIN_KEY);
        const stageMode = storage.getItem(STAGE_MODE_KEY);
        const charm = storage.getItem(BALL_STYLE_KEY);
        if (!result.ballCharm && BALL_CHARMS.includes(charm)) result.ballCharm = charm;
        if (!result.skinMode && skinModes.has(skinMode)) result.skinMode = skinMode;
        if (!result.stageMode && STAGE_MODES.includes(stageMode)) result.stageMode = stageMode;
      } catch {}
    }
    return result;
  }

  function legacyPreferences() {
    try {
      const key = 'taomini-music-v1';
      const old = JSON.parse(localStorage.getItem(key) || '{}') || {};
      return {
        skinMode: localStorage.getItem(key + '-skin-mode') || old.skin,
        wallpaper: old.wallpaper,
        ball: old.ball,
        level: old.level,
        mode: old.mode,
      };
    } catch {
      return {};
    }
  }

  function applyPreferences(settings, moveBall) {
    pref = settings;
    if (!pref.syncListening) listenId = null;
    mode = pref.mode || 'order';
    applySkin();
    paintPlayer();
    if (moveBall && !drag) position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
    if (opened && (tab === 'settings' || tab === 'now')) renderView();
  }

  function loadPreferences() {
    if (!settingsLoad) {
      settingsLoad = (async () => {
        let { settings } = await api('settings');
        if (settings === null) {
          const patch = { ...legacyPreferences(), ...legacyAppearance() };
          if (Object.values(patch).some(value => value !== undefined && value !== null)) {
            ({ settings } = await api('settings/save', { patch, migrate: true }));
          }
        } else {
          const appearance = legacyAppearance();
          const patch = {};
          if (settings.skinMode === undefined && appearance.skinMode) patch.skinMode = appearance.skinMode;
          if (settings.ballCharm === undefined && appearance.ballCharm) patch.ballCharm = appearance.ballCharm;
          if (settings.stageMode === undefined && appearance.stageMode) patch.stageMode = appearance.stageMode;
          if (Object.keys(patch).length) ({ settings } = await api('settings/save', { patch, fillMissing: true }));
        }
        if (!dead) {

          applyPreferences(settings || {}, true);
        }
      })().catch(error => {
        settingsLoad = null;
        throw error;
      });
    }
    return settingsLoad;
  }

  function savePreferences(updates, success = '') {
    const task = settingsWrites.then(async () => {
      await loadPreferences();
      const patch = typeof updates === 'function' ? updates() : updates;
      const { settings } = await api('settings/save', { patch });
      if (!dead) {
        applyPreferences(settings, Object.hasOwn(patch, 'ball') || Object.hasOwn(patch, 'ballCharm') || Object.hasOwn(patch, 'skinMode'));
        if (success) message(success);
      }
    });
    settingsWrites = task.catch(error => {
      if (!dead) {
        if (!drag) position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
        if (opened && tab === 'settings') renderView();
        message('保存设置失败：' + error.message, true);
      }
    });
    return settingsWrites;
  }

  function selectSkin(value) {
    if (skinModes.has(value)) void savePreferences({ skinMode: value });
  }

  // Ball positioning & dragging
  function position(x, y, dock = '') {
    const charm = getActiveBallCharm();
    const width = dock ? 20 : (charm === 'capsule' ? 66 : 46);
    const height = dock ? 46 : (charm === 'capsule' ? 36 : 46);
    x = Math.max(0, Math.min(window.innerWidth - width, Number.isFinite(x) ? x : window.innerWidth - width - 10));
    y = Math.max(0, Math.min(window.innerHeight - height, Number.isFinite(y) ? y : window.innerHeight * 0.65));
    if (dock === 'left') x = 0;
    if (dock === 'right') x = Math.max(0, window.innerWidth - width);
    ball.classList.toggle('dock-left', dock === 'left');
    ball.classList.toggle('dock-right', dock === 'right');
    ball.style.left = x + 'px';
    ball.style.top = y + 'px';
    return { x, y, dock };
  }
  position(pref.ball?.x, pref.ball?.y, pref.ball?.dock);
  listen(window, 'resize', () => position(pref.ball?.x, pref.ball?.y, pref.ball?.dock));

  let drag = null, lastPointerAction = -Infinity;
  listen(ball, 'pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    const r = ball.getBoundingClientRect();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
    try { ball.setPointerCapture(e.pointerId); } catch {}
  });
  listen(ball, 'pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 10) drag.moved = true;
    if (drag.moved) { e.stopPropagation(); position(drag.left + dx, drag.top + dy); }
  });
  function release(e, cancel = false) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    e.stopPropagation();
    try { if (ball.hasPointerCapture(e.pointerId)) ball.releasePointerCapture(e.pointerId); } catch {}
    if (moved) {
      const r = ball.getBoundingClientRect();
      const ballPosition = position(r.left, r.top, r.left < 20 ? 'left' : window.innerWidth - r.right < 20 ? 'right' : '');
      void savePreferences({ ball: ballPosition });
    } else if (!cancel) {
      lastPointerAction = performance.now();
      void toggle();
    }
    if (moved) lastPointerAction = performance.now();
  }
  listen(ball, 'pointerup', e => release(e));
  listen(ball, 'pointercancel', e => release(e, true));
  listen(ball, 'click', e => {
    e.stopPropagation();
    e.preventDefault();
    if (performance.now() - lastPointerAction < 350) return;
    lastPointerAction = performance.now();
    void toggle();
  });

  let resumeQr, closeChallenge;
  function cancelQr() { qrRev++; clearTimeout(qrTimer); resumeQr = null; closeChallenge?.(); closeChallenge = null; }
  function resumeLogin() {
    if (!document.hidden && opened && !dead) resumeQr?.();
  }
  listen(document,'visibilitychange',resumeLogin);
  listen(window,'focus',resumeLogin);
  listen(window,'pageshow',resumeLogin);

  async function toggle(force) {
    if (dead) return;
    const next = force ?? !opened;
    if (next === opened && (!next || panel.open)) return;
    opened = next;
    ball.setAttribute('aria-expanded', String(opened));
    clearTimeout(openAnimTimer);
    if (!opened) {
      cancelQr();
      panel.classList.remove('opening');
      if (panel.open && typeof panel.close === 'function') panel.close();
      panel.hidden = true;
      panel.style.setProperty('display', 'none', 'important');
      return;
    }
    void loadPreferences().catch(error => {
      if (opened && !dead) message('读取设置失败：' + error.message, true);
    });
    applySkin();
    panel.hidden = false;
    panel.style.setProperty('display', 'flex', 'important');
    panel.classList.remove('opening');
    void panel.offsetWidth;
    panel.classList.add('opening');
    openAnimTimer = setTimeout(() => panel.classList.remove('opening'), 360);

    try {
      if (typeof panel.showModal === 'function' && !panel.open) panel.showModal();
      else if (!panel.open) panel.setAttribute('open', '');
    } catch (e) {
      panel.setAttribute('open', '');
      console.warn('[余音] 原生弹窗不可用，使用固定面板', e);
    }
    try {
      render();
      if (!profile) void refreshAccount();
    } catch (e) {
      body.textContent = '播放器界面初始化失败：' + e.message;
      console.error('[余音]', e);
    }
    requestAnimationFrame(() => {
      if (!opened || dead) return;
      const b = panel.getBoundingClientRect();
      const css = getComputedStyle(panel);
      if (b.width < 10 || b.height < 10 || css.visibility === 'hidden') {
        panel.style.setProperty('visibility', 'visible', 'important');
        panel.style.setProperty('width', 'min(376px,90vw)', 'important');
        panel.style.setProperty('height', 'min(632px,82dvh)', 'important');
      }
    });
  }

  listen(document, 'visibilitychange', syncTimedSkin);
  listen(window, 'focus', syncTimedSkin);
  listen($('.theme-toggle'), 'click', () => {
    selectSkin(DARK_SKINS.has(getSkin()) ? 'paper' : 'astrolabe');
  });

  listen($('.close'), 'click', () => toggle(false));
  listen(panel, 'cancel', e => { e.preventDefault(); void toggle(false); });
  listen(panel, 'click', e => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) void toggle(false);
  });

  async function refreshAccount() {
    message('正在连接网易云…');
    try {
      profile = (await api('status')).profile;
      if (dead || !opened) return;
      message();
      render();
    } catch (e) {
      if (dead || !opened) return;

      renderLogin(e.message);
      message(e.message, true);
    }
  }

  function sectionHeader(roman, title, en) {
    const h = node('div', 'section-head');
    h.append(node('span', 'roman', roman), node('span', 'title', title), node('span', 'rule'), node('span', 'en', en));
    return h;
  }

  function renderLogin(error = '') {
    $('.nav').hidden = true;
    $('.player').hidden = true;
    $('.settings-entry').hidden = true;
    $('.back').hidden = true;
    panel.dataset.page = 'login';
    $('.head-vol').textContent = '[ 00* ]';
    $('.head strong').textContent = '余音 · ECHO';

    body.replaceChildren();

    const box = node('div', 'login');
    const emblem = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    emblem.setAttribute('viewBox', '0 0 44 44');
    emblem.setAttribute('class', 'login-emblem');
    emblem.setAttribute('aria-hidden', 'true');
    emblem.innerHTML = '<circle cx="22" cy="22" r="19" fill="none" stroke="currentColor" stroke-width="0.8" stroke-dasharray="2 3.5" opacity="0.6"/><circle cx="22" cy="22" r="11" fill="none" stroke="currentColor" stroke-width="0.9"/><path d="M22 3v6M22 35v6M3 22h6M35 22h6" stroke="currentColor" stroke-width="0.8" opacity="0.55"/><circle cx="22" cy="22" r="3" fill="currentColor"/>';

    box.append(
      emblem,
      node('div', 'login-eyebrow', '[ PROLOGUE · 01 / ∞ ]'),
      node('h3', '', '由你而始 · 余音'),
      node('p', 'login-sub', 'Every melody leaves us altered.'),
      node('p', 'small', '使用网易云 App 扫码确认，登录凭证仅保存在本机 WebView。')
    );

    const frame = node('div', 'qr-frame');
    frame.hidden = true;
    const q = node('img');
    q.alt = '网易云登录二维码';
    frame.append(q);

    const status = node('p', 'small', error || '点击下方按钮生成二维码');
    const confirm = button('我已确认，检查登录', resumeLogin, 'primary');
    const slot = node('div');
    slot.style.width = '100%';
    slot.hidden = true;
    const verify = button('开始网易安全验证', () => {
      slot.hidden = false;
      frame.hidden = true;
      verify.textContent = '正在验证…';
      verify.disabled = true;
      status.textContent = '请在上方完成网易安全验证';
      closeChallenge = showVerification(slot, (state, proof, token) => {
        slot.hidden = true;
        verify.textContent = '开始网易安全验证';
        closeChallenge = null;
        verify.disabled = false;
        if (state === 'verified') {
          verify.hidden = true;
          status.textContent = '正在提交验证结果…';
          resumeQr?.({proof,token});
        } else {
          status.textContent = proof;
          verify.scrollIntoView({block:'center'});
        }
      });
    }, 'primary');
    verify.hidden = true;
    confirm.hidden = true;
    const start = button('获取登录二维码', async () => {
      cancelQr();
      verify.disabled = false;
      slot.hidden = true;
      verify.textContent = '开始网易安全验证';
      const rev = qrRev;
      verify.hidden = true;
      start.textContent = '获取登录二维码';
      confirm.hidden = true;
      start.disabled = true;
      frame.hidden = true;
      status.textContent = '正在生成二维码…';
      try {
        const d = await api('qr/start');
        if (rev !== qrRev || dead || !opened) return;
        q.src = d.image;
        frame.hidden = false;
        status.textContent = '等待扫码；扫码后请在网易云 App 确认';
        const expires = Date.now() + 180000;
        let busy = false, failures = 0, challenge = false;
        const active = () => rev === qrRev && !dead && opened;
        function stop(text) {
          cancelQr();
          status.textContent = text;
          slot.hidden = verify.hidden = confirm.hidden = frame.hidden = true;
          start.hidden = start.disabled = false;
        }
        async function poll(input = {}) {
          if (!active() || busy || (challenge && !input.proof) || (document.hidden && !input.proof)) return;
          clearTimeout(qrTimer);
          if (Date.now() >= expires) return stop('二维码已过期，请重新获取');
          busy = confirm.disabled = true;
          try {
            start.hidden = true;
            const x = await api('qr/check',input);
            if (!active()) return;
            failures = 0;
            challenge = x.code === 8821;
            if (challenge) {
              confirm.hidden = true;
              verify.hidden = start.hidden = start.disabled = false;
              start.textContent = '换一个二维码';
              status.textContent = (input.proof ? '请再次验证。' : '已暂停扫码检查。') + '点击安全验证后，网易易盾会读取设备信息。验证通过后自动继续登录。';
              verify.scrollIntoView({block:'center'});
              qrTimer = setTimeout(() => stop('二维码已过期，请重新获取'),Math.max(0, expires-Date.now()));
              return;
            }
            confirm.hidden = frame.hidden = false;
            if (x.code === 803) {
              cancelQr();
              frame.hidden = confirm.hidden = true;
              status.textContent = '登录成功，正在读取账号…';
              await refreshAccount();
              return;
            }
            if (x.code === 800) return stop('二维码已过期，请重新获取');
            status.textContent = x.code === 802 ? '已扫码，等待手机确认' : '等待扫码';
          } catch (e) {
            if (!active()) return;
            if (input.proof) return stop(e.message);
            if (++failures >= 3 || !/连接|超时|下载中断|请求未送达/.test(e.message) || /未授权/.test(e.message)) return stop(e.message);
            status.textContent = e.message + '，稍后自动重试';
          } finally {
            busy = confirm.disabled = false;
            if (active() && !challenge) qrTimer = setTimeout(poll, 3000);
          }
        }
        start.hidden = true;
        confirm.hidden = false;
        resumeQr = poll;
        qrTimer = setTimeout(poll, 2000);
      } catch (e) {
        if (rev === qrRev) { status.textContent = e.message; start.disabled = false; }
      }
    }, 'primary');

    box.append(verify, slot, start, confirm, status, frame, node('p', 'small', '同一台手机可截图二维码，在网易云扫一扫中从相册识别；若不支持，请使用另一块屏幕扫码。'));
    body.append(box);
  }

  function render() {
    if (!profile) { renderView(); return; }

    $('.nav').hidden = false;
    $('.player').hidden = false;
    renderView();
  }



  function switchTab(t) {
    if (['home', 'search', 'lists'].includes(tab)) returnTab = tab;
    if (t === 'lists' && tab !== 'lists' && selected && listReturn === 'home') selected = null;
    tab = t;
    viewRev++;
    renderView();
  }


  listen($('.settings-entry'), 'click', () => {

    switchTab('settings');
    body.scrollTop = 0;
  });
  listen($('.back'), 'click', () => {

    if (tab === 'lists' && selected) {
      selected = null;
      viewRev++;
      tab = listReturn;
      renderView();
      return;
    }
    switchTab(tab === 'lyrics' ? 'now' : returnTab);
  });
  listen($('.playing-info'), 'click', () => switchTab('now'));
  listen($('.playing-info'), 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchTab('now'); } });
  listen($('.mini-play'), 'click', () => $('.play').click());
  listen($('.mini-queue'), 'click', () => switchTab('queue'));
  for (const b of root.querySelectorAll('[data-tab]')) listen(b, 'click', () => switchTab(b.dataset.tab));

  const TAB_META = {
    home: ['VOL.01', '余音 · 推荐'],
    search: ['VOL.02', '乐库检索'],
    lists: ['VOL.03', '声纹藏馆'],
    queue: ['LIST*', '播放队列'],
    now: ['NOW*', '正在播放'],
    lyrics: ['TEXT*', '词页'],
    settings: ['PREF*', '外观与设置'],

  };


  function renderView() {
    if (!profile) {
      renderLogin();
      return;
    }
    $('.back').title = '返回';
    $('.nav').hidden = false;
    $('.player').hidden = false;
    panel.dataset.page = tab;
    $('.settings-entry').hidden = ['settings','now','lyrics'].includes(tab);
    $('.back').hidden = ['home', 'search'].includes(tab) || (tab === 'lists' && !selected);
    const [vol, title] = TAB_META[tab] || ['VOL.01', '余音'];
    $('.head-vol').textContent = vol;
    $('.head strong').textContent = title;
    for (const b of root.querySelectorAll('[data-tab]')) b.classList.toggle('active', b.dataset.tab === tab);
    body.replaceChildren();
    if (tab === 'home') renderHome();
    else if (tab === 'now') renderNow();
    else if (tab === 'search') renderSearch();
    else if (tab === 'lists') renderLists();
    else if (tab === 'queue') {
      body.append(node('p', 'meta-tag queue-count', '[ ' + pad2(queue.length) + ' TRACKS · 点击切歌 ]'));
      renderTracks(body, queue);
    }
    else if (tab === 'lyrics') renderLyrics();
    else if (tab === 'settings') renderSettings();

  }

  function openList(p) {
    listReturn = tab === 'home' ? 'home' : 'lists';
    if (tab !== 'lists') returnTab = tab;
    tab = 'lists';
    viewRev++;
    selected = { ...p, tracks: [], offset: 0, more: true, revision: accountRev };
    renderView();
    void loadPlaylist(selected);
  }

  async function loadRecommendations() {
    if (recommendLoading) return;
    const rev = accountRev;
    recommendLoading = true;
    recommendError = '';
    try {
      const result = await api('recommend');
      if (rev === accountRev && !dead) recommendations = result;
    } catch (e) {
      if (rev === accountRev) recommendError = e.message;
    } finally {
      if (rev === accountRev) {
        recommendLoading = false;
        if (opened && tab === 'home' && !dead) renderView();
      }
    }
  }

  function renderHome() {
    const nowDate = new Date();
    const dateStr = nowDate.getFullYear() + '.' + pad2(nowDate.getMonth() + 1) + '.' + pad2(nowDate.getDate());
    const [greetZh, greetEn] = greetingPair();
    const banner = node('div', 'home-banner');
    const bMain = node('div', 'home-banner-main');
    bMain.append(document.createTextNode(greetZh), node('em', '', greetEn));
    const bMeta = node('div', 'home-banner-meta');
    bMeta.innerHTML = '<span>' + dateStr + '</span><br><b>[ 01 / ∞ ]</b>';
    banner.append(bMain, bMeta);
    body.append(banner);

    const tiles = node('div', 'home-tiles');
    const daily = button('', () => {
      if (recommendations?.tracks?.length) {
        queuePlaylist = null;
        queue = recommendations.tracks.slice();
        void playAt(0);
        switchTab('now');
      } else if (!recommendLoading) {
        void loadRecommendations();
      }
    }, 'tile');
    const dTop = node('div', 'tile-top');
    dTop.innerHTML = '<span>[ 01* ]</span><span class="arrow">↗</span>';
    const dMotif = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    dMotif.setAttribute('viewBox', '0 0 54 54');
    dMotif.setAttribute('class', 'tile-motif');
    dMotif.setAttribute('aria-hidden', 'true');
    dMotif.innerHTML = '<circle cx="34" cy="34" r="24" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="34" cy="34" r="15" fill="none" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2 3"/><circle cx="34" cy="34" r="4" fill="currentColor"/>';
    daily.append(dTop, node('strong', '', '每日推荐'), node('small', '', 'Daily Prelude · 今日序曲'), dMotif);

    const my = button('', () => switchTab('lists'), 'tile');
    const mTop = node('div', 'tile-top');
    mTop.innerHTML = '<span>[ 02* ]</span><span class="arrow">↗</span>';
    const mMotif = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    mMotif.setAttribute('viewBox', '0 0 54 54');
    mMotif.setAttribute('class', 'tile-motif');
    mMotif.setAttribute('aria-hidden', 'true');
    mMotif.innerHTML = '<path d="M12 52V28A18 18 0 0 1 48 28V52" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M19 52V29A11 11 0 0 1 41 29V52" fill="none" stroke="currentColor" stroke-width="0.9"/><circle cx="30" cy="18" r="2.2" fill="currentColor"/>';
    my.append(mTop, node('strong', '', '我的歌单'), node('small', '', 'Archive · 私人收藏'), mMotif);

    tiles.append(daily, my);
    body.append(tiles);

    if (!recommendations && !recommendError && !recommendLoading) void loadRecommendations();
    if (recommendLoading) body.append(node('p', 'small', '正在读取网易云推荐…'));
    if (recommendError) {
      body.append(node('p', 'small', recommendError), button('重新读取推荐', () => { recommendError = ''; void loadRecommendations(); renderView(); }, 'primary'));
      return;
    }
    if (!recommendations) return;

    if (recommendations.playlists?.length) {
      body.append(sectionHeader('I.', '推荐歌单', 'CURATED'));
      const shelf = node('div', 'shelf');
      recommendations.playlists.forEach((p, idx) => {
        const b = button('', () => openList(p));
        const frame = node('div', 'shelf-frame');
        const crop = node('div', 'shelf-crop');
        const img = node('img', 'shelf-img');
        img.loading = 'lazy';
        img.decoding = 'async';
        image(img, p.cover);
        crop.append(img);
        frame.append(crop, node('span', 'shelf-idx', pad2(idx + 1)));
        b.append(frame, node('div', 'shelf-title', p.name));
        shelf.append(b);
      });
      body.append(shelf);
    }

    body.append(sectionHeader('II.', '每日推荐', 'DAILY'));
    renderTracks(body, recommendations.tracks || []);
  }

  // Build the active physical stage centerpiece (6 completely distinct visual forms)
  function buildStage(stageMode, isPlaying, posNum) {
    const stage = node('div', 'now-stage stage-' + stageMode + (isPlaying ? ' is-playing' : ''));
    stage.title = '点击查看词页';
    stage.addEventListener('click', () => switchTab('lyrics'));

    if (stageMode === 'filigree') {
      const wreath = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      wreath.setAttribute('viewBox', '0 0 240 240');
      wreath.setAttribute('class', 'filigree-wreath' + (isPlaying ? ' playing' : ''));
      wreath.setAttribute('aria-hidden', 'true');
      wreath.innerHTML = [
        '<defs>',
          '<linearGradient id="silver-ribbon" x1="0" y1="0" x2="1" y2="1">',
            '<stop stop-color="#e3effc" stop-opacity="0.88"/>',
            '<stop offset=".45" stop-color="#819ab8" stop-opacity="0.59"/>',
            '<stop offset=".73" stop-color="#d8e8fa" stop-opacity="0.85"/>',
            '<stop offset="1" stop-color="#526985" stop-opacity="0.65"/>',
          '</linearGradient>',
          '<path id="silver-ribbon-line" d="M35 101 C20 84 41 61 61 64 C83 67 94 47 113 42 C147 32 188 43 193 73 C195 96 217 108 213 129 C210 153 185 151 181 172 C175 196 150 204 122 194 C96 184 91 209 65 201 C35 197 43 174 31 159 C17 141 19 117 30 116"/>',
          '<g id="silver-blossom" stroke="#c8dbef" stroke-width="0.55">',
            '<g fill="url(#silver-ribbon)" stroke-linejoin="round">',
              '<path d="M0 1C-4 0-8-4-6-8C-5-11-1-11 1-8C3-5 2-2 0 1Z"/>',
              '<path d="M0 1C0-4 4-9 8-8C12-7 11-2 7 0C4 2 2 2 0 1Z"/>',
              '<path d="M0 0C4-2 10 0 11 4C12 7 8 9 5 7C2 6 1 3 0 0Z"/>',
              '<path d="M1 0C5 4 4 9 1 10C-2 11-5 8-4 5C-3 3-1 1 1 0Z"/>',
              '<path d="M1 1C-1 4-6 6-10 3C-13 1-11-3-7-3C-3-4-1-2 1 1Z"/>',
            '</g>',
            '<path d="M0 1Q-2-2-3-6M0 1Q3-2 6-4M0 1Q4 1 7 4M0 1Q1 4 0 7M0 1Q-4 0-7 1" fill="none" stroke="#f3f8ff" stroke-width=".49" opacity=".71"/>',
            '<path d="M-5-7Q-4-3 0 1Q4-5 8-6M9 5Q4 2 0 1L1 9M0 1Q-6 2-9 0" stroke="#f6faff" stroke-width=".48" opacity=".84" fill="none"/>',
            '<circle cy="1" r="1.35" fill="#e8f1fa"/>',
          '</g>',
          '<g id="silver-leaf">',
            '<path d="M0 0C2-6 8-9 13-8Q17-7 20-9C17-5 15-4 12-2C8 1 4 2 0 0Z" fill="url(#silver-ribbon)" stroke="#c2d5eb" stroke-width="0.52"/>',
            '<path d="M0 0Q8-4 17-7M7-3Q8-5 10-6M9-4q1 1 3 0" fill="none" stroke="#eff6ff" stroke-width="0.48" opacity="0.7"/>',
          '</g>',
          '<g id="silver-sprig">',
            '<path d="M111 35 C75 28 46 48 36 78 C22 104 35 130 29 154 C23 177 41 195 61 193 C71 191 74 182 68 178" fill="none" stroke="#bdcfe5" stroke-width="0.95" opacity="0.74"/>',
            '<use href="#silver-leaf" transform="translate(78 40) rotate(-42)"/>',
            '<use href="#silver-leaf" transform="translate(57 52) rotate(-130) scale(.86)"/>',
            '<use href="#silver-blossom" transform="translate(47 62) rotate(-20)"/>',
            '<use href="#silver-leaf" transform="translate(35 86) rotate(-91)"/>',
            '<use href="#silver-leaf" transform="translate(32 105) rotate(139) scale(.8)"/>',
            '<use href="#silver-blossom" transform="translate(31 141) rotate(52) scale(.77)"/>',
            '<use href="#silver-leaf" transform="translate(32 163) rotate(-127) scale(.9)"/>',
            '<use href="#silver-leaf" transform="translate(47 188) rotate(104) scale(.82)"/>',
          '</g>',
          '<g id="silver-butterfly" fill="url(#silver-ribbon)" stroke="#edf5ff" stroke-width="0.58" stroke-linecap="round">',
            '<path d="M0 1 C-4-2-13-2-13-10 C-12-15-4-10 0-1 C4-10 13-15 13-10 C13-2 4-2 0 1Z"/>',
            '<path d="M0 1 C-11-3-12 7-7 7 C-3 7-1 3 0 1 C1 3 3 7 7 7 C12 7 11-3 0 1Z"/>',
            '<g id="tm-wing-veins" fill="none" stroke="#fff" stroke-width=".42">',
            '<path d="M0 1Q5-3 12-10M5-4L6-8M6-4Q9-4 11-5M1 1Q6 1 9 5M4 1L7 0M4 2L5 5"/>',
            '<path d="M10-9h.1M8-8h.1M8 3h.1M6 5h.1" stroke-width="1.38"/>',
            '</g><use href="#tm-wing-veins" transform="scale(-1 1)"/>',
            '<path d="M0 4v-7q-1-3-3-4m3 4q1-3 3-4" fill="none"/>',
          '</g>',
        '</defs>',
        '<g class="lace-spin" fill="none">',
          '<circle cx="120" cy="120" r="84" stroke="var(--line-strong)" stroke-width="0.75"/>',
          '<circle cx="120" cy="120" r="86.8" stroke="#ecf5ff" opacity=".59" stroke-dasharray=".12 3.29" stroke-linecap="round" stroke-width="1.22"/>',
          '<path id="tm-lace-loop" d="M103.6 37.6Q107 22 120 30Q133 22 136.4 37.6M114 29Q120 15 126 29Q120 38 114 29" stroke="url(#silver-ribbon)" stroke-width=".82"/>',
          Array.from({ length: 15 }, (_, i) => '<use href="#tm-lace-loop" transform="rotate(' + (i+1)*22.5 + ' 120 120)"/>').join(''),
          '<circle cx="120" cy="120" r="79" stroke="#d7e8fc" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="0.2 4.2" opacity="0.56"/>',
          '<circle cx="120" cy="120" r="73" stroke="var(--line-strong)" stroke-width="0.6" stroke-dasharray="1.4 2.7"/>',
        '</g>',
        '<g fill="none" stroke-linecap="round">',
          '<use href="#silver-ribbon-line" stroke="url(#silver-ribbon)" stroke-width="3.8" opacity="0.8"/>',
          '<use href="#silver-ribbon-line" stroke="#eaf3ff" stroke-width="0.58" opacity="0.38"/>',
          '<use href="#silver-sprig"/><use href="#silver-sprig" transform="rotate(180 120 120)"/>',
          '<use href="#silver-blossom" transform="translate(75 195) rotate(-34) scale(.83)"/>',
          '<use href="#silver-blossom" transform="translate(162 50) rotate(42) scale(.68)"/>',
          '<path d="M61 198 Q117 231 177 197 M78 203 Q120 226 162 202" stroke="#c7d8ed" stroke-width=".66" opacity=".72"/>',
          '<path d="M91 210v8 M120 216v15 M149 210v10" stroke="#c7d8ed" stroke-width=".7" stroke-dasharray=".3 1.6"/>',
          '<path d="M120 226l2.5 4.5-2.5 4.5-2.5-4.5Z" fill="#e2effe"/>',
          '<circle cx="91" cy="218" r="1.35" fill="#d8e8fa"/><circle cx="149" cy="220" r="1.35" fill="#d8e8fa"/>',
        '</g>',
        '<g class="bfly-group">',
          '<use href="#silver-butterfly" transform="translate(50 48) rotate(-26) scale(.89)"/>',
          '<use href="#silver-butterfly" transform="translate(187 65) rotate(32) scale(.66)"/>',
          '<use href="#silver-butterfly" transform="translate(184 184) rotate(23) scale(.56)" opacity=".8"/>',
        '</g>',
      ].join('');

      const disc = node('div', 'filigree-disc' + (isPlaying ? ' playing' : ''));
      const img = node('img');
      image(img, current.cover);
      disc.append(img);

      const arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arm.setAttribute('viewBox', '0 0 110 112');
      arm.setAttribute('class', 'top-arm' + (isPlaying ? ' playing' : ''));
      arm.innerHTML = [
        '<circle cx="55" cy="10" r="5.2" fill="var(--bg)" stroke="var(--accent)" stroke-width="1"/>',
        '<circle cx="55" cy="10" r="2" fill="#ffffff"/>',
        '<path d="M55 15.2 Q58 55 83 80" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.92"/>',
        '<polygon points="83,80 79,73 86,75" fill="#ffffff"/>'
      ].join('');

      stage.append(wreath, disc, arm);
      return stage;
    }

    if (stageMode === 'glitter') {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 240 284');
      svg.setAttribute('class', 'glitter-svg' + (isPlaying ? ' playing' : ''));
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = [
        '<defs>',
          '<linearGradient id="tm-rain-grad" x1="0" y1="0" x2="0" y2="1">',
            '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.76"/>',
            '<stop offset="56%" stop-color="var(--accent)" stop-opacity="0.32"/>',
            '<stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>',
          '</linearGradient>',
        '</defs>',
        '<defs><radialGradient id="tm-dust-halo"><stop offset=".75" stop-color="#9abfff" stop-opacity="0"/><stop offset=".88" stop-color="#ccdeff" stop-opacity=".25"/><stop offset=".91" stop-color="#fff" stop-opacity=".44"/><stop offset="1" stop-color="#adc5ff" stop-opacity="0"/></radialGradient></defs>',
        '<circle cx="120" cy="120" r="95" fill="url(#tm-dust-halo)"/>',
        '<circle cx="120" cy="120" r="76" fill="none" stroke="rgba(255,255,255,0.26)" stroke-width="0.65"/>',
        '<circle cx="120" cy="120" r="89" fill="none" stroke="rgba(217,231,255,0.18)" stroke-width="0.5" stroke-dasharray="1.4 4.8"/>',
        starDust(),
      ].join('');

      const disc = node('div', 'glitter-disc' + (isPlaying ? ' playing' : ''));
      const img = node('img');
      image(img, current.cover);
      disc.append(img);

      const arm = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      arm.setAttribute('viewBox', '0 0 110 112');
      arm.setAttribute('class', 'top-arm' + (isPlaying ? ' playing' : ''));
      arm.innerHTML = [
        '<circle cx="55" cy="10" r="5" fill="rgba(217,231,255,0.18)" stroke="#ffffff" stroke-width="0.95"/>',
        '<circle cx="55" cy="10" r="2.2" fill="#ffffff"/>',
        '<path d="M55 15 Q58 55 83 80" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.92"/>',
        '<polygon points="83,80 79,73 86,75" fill="#ffffff"/>'
      ].join('');

      stage.append(svg, disc, arm);
      return stage;
    }

    if (stageMode === 'gallery') {
      const mount = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      mount.setAttribute('viewBox', '0 0 200 216');
      mount.setAttribute('preserveAspectRatio', 'none');
      mount.setAttribute('class', 'gallery-mount');
      mount.setAttribute('aria-hidden', 'true');
      mount.innerHTML = [
        '<rect x="2" y="2" width="196" height="212" fill="none" stroke="var(--line-strong)" stroke-width=".65"/>',
        '<path d="M2 21V2h19m158 0h19v19M2 195v19h19m158 0h19v-19" fill="none" stroke="var(--accent)" stroke-width="1.2"/>',
        '<path d="M9 25V9h16m150 0h16v16M9 191v16h16m150 0h16v-16" fill="none" stroke="var(--line-strong)" stroke-width=".65"/>',
        '<path d="M29 5.5H87M113 5.5H171M5.5 31V164M194.5 31V164M29 210H87M113 210H171" stroke="var(--accent)" stroke-width=".5" opacity=".46"/>',
        '<path d="M30 2h44m52 0h44M30 214h44m52 0h44" stroke="var(--accent)" stroke-width="2.8" stroke-dasharray=".55 3.2"/>',
        '<path d="M100 0l2.5 2-2.5 2-2.5-2Zm0 212 2.5 2-2.5 2-2.5-2Z" fill="var(--accent)"/>',
      ].join('');
      const crop = node('div', 'gallery-crop');
      const img = node('img');
      image(img, current.cover);
      crop.append(img);
      const cap = node('div', 'gallery-caption');
      cap.innerHTML = '<span>PLATE <b>' + posNum + '*</b></span><span>ARCHIVE</span>';
      const plumb = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      plumb.setAttribute('viewBox', '0 0 14 140');
      plumb.setAttribute('class', 'gallery-plumb' + (isPlaying ? ' playing' : ''));
      plumb.setAttribute('aria-hidden', 'true');
      plumb.innerHTML = '<line x1="7" y1="0" x2="7" y2="128" stroke="var(--accent)" stroke-width="0.85" opacity="0.65"/><circle cx="7" cy="36" r="2.2" fill="var(--accent)"/><circle cx="7" cy="84" r="1.4" fill="var(--accent)" opacity="0.6"/><path d="M4.5 122 L7 130 L9.5 122" fill="none" stroke="var(--accent)" stroke-width="0.9"/>';
      stage.append(mount, crop, cap, plumb);
      return stage;
    }

    if (stageMode === 'jewel') {
      const jewel = node('div', 'jewel-case');
      const spine = node('div', 'jewel-spine');
      spine.append(node('span', '', 'ECHO · CD'));
      const wrap = node('div', 'jewel-cover-wrap');
      const img = node('img');
      image(img, current.cover);
      wrap.append(img);
      jewel.append(spine, wrap);
      const cd = node('div', 'cd-disc' + (isPlaying ? ' playing' : ''));
      stage.append(jewel, cd);
      return stage;
    }

    if (stageMode === 'film') {
      const win = node('div', 'film-window');
      const img = node('img');
      image(img, current.cover);
      const hud = node('div', 'film-hud');
      const brackets = node('div', 'film-brackets');
      brackets.setAttribute('aria-hidden', 'true');
      const hudTop = node('div', 'film-hud-top');
      const led = node('span', 'film-led' + (isPlaying ? ' playing' : ''));
      led.innerHTML = '<i></i><span>' + (isPlaying ? 'PLAY' : 'HOLD') + '</span>';
      hudTop.append(led, node('span', '', 'FRAME ' + posNum));
      hud.append(brackets, hudTop);
      win.append(img, hud);
      const stripMeta = node('div', 'film-strip-meta');
      stripMeta.innerHTML = '<span>35MM · ISO 400</span><span>F/1.4 · ECHO</span>';
      stage.append(win, stripMeta);
      return stage;
    }

    if (stageMode === 'scroll') {
      const mat = node('div', 'fan-mat');
      const tracery = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      tracery.setAttribute('viewBox', '0 0 200 200');
      tracery.setAttribute('class', 'fan-tracery');
      tracery.setAttribute('aria-hidden', 'true');
      tracery.innerHTML = [
        '<path d="M100 12 C120 12 126 29 144 31 C160 32 168 40 169 56 C171 74 188 80 188 100 C188 120 171 126 169 144 C168 160 160 168 144 169 C126 171 120 188 100 188 C80 188 74 171 56 169 C40 168 32 160 31 144 C29 126 12 120 12 100 C12 80 29 74 31 56 C32 40 40 32 56 31 C74 29 80 12 100 12Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width=".95"/>',
        '<circle cx="100" cy="100" r="78" fill="none" stroke="var(--line-strong)" stroke-width=".75"/>',
        '<circle cx="100" cy="100" r="81" stroke="var(--accent)" opacity=".64" stroke-dasharray=".2 3.8" stroke-linecap="round" stroke-width="1.15" fill="none"/>',
        '<path id="tm-fan-knot" d="M100 12C72-3 85 30 100 12C115-6 128 27 100 12ZM94 12L100 6 106 12 100 18Z" fill="none" stroke="var(--accent)" stroke-width=".78"/>',
        '<use href="#tm-fan-knot" transform="rotate(90 100 100)"/><use href="#tm-fan-knot" transform="rotate(180 100 100)"/><use href="#tm-fan-knot" transform="rotate(270 100 100)"/>',
        '<path d="M16 34V16h18m132 0h18v18M16 166v18h18m132 0h18v-18" fill="none" stroke="var(--accent)" stroke-width=".8" opacity=".66"/>',
      ].join('');
      const face = node('div', 'fan-face');
      const img = node('img');
      image(img, current.cover);
      face.append(img);
      mat.append(tracery, face, node('span', 'fan-seal', '余音'));
      const pendant = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      pendant.setAttribute('viewBox', '0 0 26 34');
      pendant.setAttribute('class', 'fan-pendant' + (isPlaying ? ' playing' : ''));
      pendant.setAttribute('aria-hidden', 'true');
      pendant.innerHTML = [
        '<path d="M13 0v6m0 15v4m0 0-3 7m3-7v8m0-8 3 7" fill="none" stroke="#a85c50" stroke-width=".9" stroke-linecap="round"/>',
        '<path d="M13 6 C16 6 16 9 18 10 C21 11 21 16 18 17 C16 18 16 21 13 21 C10 21 10 18 8 17 C5 16 5 11 8 10 C10 9 10 6 13 6Z" fill="var(--bg)" stroke="var(--accent)" stroke-width="1.2"/>',
        '<circle cx="13" cy="13.5" r="2.5" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width=".65"/>',
      ].join('');
      stage.append(mat, pendant);
      return stage;
    }

    if (stageMode === 'orb') {
      const rings = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      rings.setAttribute('viewBox', '0 0 240 240');
      rings.setAttribute('class', 'orb-rings' + (isPlaying ? ' playing' : ''));
      rings.setAttribute('aria-hidden', 'true');
      rings.innerHTML = [
        '<g class="orb-cw" fill="none">',
          '<circle cx="120" cy="120" r="108" stroke="var(--line-strong)" stroke-width="0.7" stroke-dasharray="2 5.5"/>',
          '<path d="M69 26Q91 8 121 12M174 214Q208 192 220 161" stroke="var(--accent)" stroke-width=".84"/>',
          '<path d="M51 31A10 10 0 1 0 64 43Q49 45 51 31Z" fill="var(--accent)"/>',
          '<path d="M39 43l.1 0M62 28h.1M66 35h.1M176 198h.1M194 172h.1" stroke="var(--fg)" stroke-width="2" stroke-linecap="round"/>',
          '<ellipse cx="120" cy="120" rx="112" ry="44" transform="rotate(-26 120 120)" stroke="var(--accent)" stroke-width="0.75" opacity="0.58"/>',
          '<circle cx="218" cy="72" r="2.6" fill="var(--accent)"/>',
        '</g>',
        '<g class="orb-ccw" fill="none">',
          '<ellipse cx="120" cy="120" rx="108" ry="40" transform="rotate(28 120 120)" stroke="var(--line-strong)" stroke-width="0.6" stroke-dasharray="3 4" opacity="0.7"/>',
          '<circle cx="32" cy="172" r="1.9" fill="var(--fg)" opacity="0.7"/>',
          '<path d="M120 10 L121.8 14.2 L126 16 L121.8 17.8 L120 22 L118.2 17.8 L114 16 L118.2 14.2 Z" fill="var(--accent)" opacity="0.85"/>',
        '</g>'
      ].join('');
      const moon = node('div', 'orb-moon');
      const img = node('img');
      image(img, current.cover);
      moon.append(img);
      stage.append(rings, moon);
      return stage;
    }

    // Default / 'vinyl': Refined Classic Astrolabe Vinyl Disc
    const geo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    geo.setAttribute('viewBox', '0 0 240 240');
    geo.setAttribute('class', 'stage-geo' + (isPlaying ? ' playing' : ''));
    geo.innerHTML = [
      '<g class="astro-ring" fill="none">',
        '<circle cx="120" cy="120" r="108" stroke="var(--line-strong)" stroke-width="0.7" stroke-dasharray="2.2 4.8"/>',
        '<circle cx="120" cy="120" r="97" stroke="var(--line)" stroke-width="0.6"/>',
        '<polygon points="120,23 204,168.5 36,168.5" stroke="var(--line)" stroke-width="0.5" opacity="0.62"/>',
        '<path d="M120 8v7M120 225v7M8 120h7M225 120h7" stroke="var(--accent)" stroke-width="0.95"/>',
        '<path id="tm-dial-leaf" d="M168 28C189 30 194 56 212 65Q199 63 191 50C185 39 174 48 178 52Q181 55 183 51M191 50Q192 36 180 36Q189 41 191 50Z" stroke="var(--accent)" stroke-width=".88"/>',
        '<use href="#tm-dial-leaf" transform="rotate(180 120 120)"/>',
        '<circle cx="120" cy="120" r="111" stroke="var(--accent)" stroke-opacity=".65" stroke-width="2.5" stroke-dasharray=".7 5.11"/>',
        '<g fill="var(--faint)" font-family="Georgia,serif" font-size="7.2" text-anchor="middle">',
          '<text x="120" y="21">XII</text><text x="219" y="122.5">III</text>',
          '<text x="120" y="223">VI</text><text x="21" y="122.5">IX</text>',
        '</g>',
      '</g>'
    ].join('');
    const disc = node('div', 'record' + (isPlaying ? ' playing' : ''));
    const cover = node('img');
    image(cover, current.cover);
    disc.append(cover);
    const needle = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    needle.setAttribute('viewBox', '0 0 80 112');
    needle.setAttribute('class', 'record-needle' + (isPlaying ? ' playing' : ''));
    needle.innerHTML = [
      '<circle cx="64" cy="12" r="6" fill="var(--bg)" stroke="var(--line-strong)" stroke-width="1.15"/>',
      '<circle cx="64" cy="12" r="2.2" fill="var(--accent)"/>',
      '<path d="M64 18 L47 75 L29 94" fill="none" stroke="var(--fg)" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>',
      '<path d="M33 88 L24 98" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"/>'
    ].join('');
    stage.append(geo, disc, needle);
    return stage;
  }


  function renderNow() {

    if (!current) {
      const empty = node('div', 'login');
      empty.append(
        node('div', 'login-eyebrow', '[ SILENT FALL ]'),
        node('p', 'small', '此刻尚未播放乐曲'),
        button('前往检索', () => switchTab('search'), 'primary')
      );
      body.append(empty);
      return;
    }

    const posNum = at >= 0 && queue.length ? pad2(at + 1) : '01';
    const posStr = at >= 0 && queue.length ? posNum + ' / ' + pad2(queue.length) : '01 / 01';
    const idxLabel = node('div', 'now-index');
    idxLabel.innerHTML = '[ <b>' + posStr + '*</b> · CHRONICLE ]';
    body.append(idxLabel);

    const isPlaying = !audio.paused;
    const stageMode = getActiveStageMode();
    const stageEl = buildStage(stageMode, isPlaying, posNum);
    if (stageJustSwapped) {
      stageEl.classList.add('stage-swap');
      stageJustSwapped = false;
    }
    body.append(
      stageEl,
      node('div', 'now-title', current.name),
      node('div', 'now-artist', current.artist || 'Unknown Artist')
    );

    // Quick action bar: Lyrics + Instant Stage Mode cycler
    const actions = node('div', 'now-actions');
    actions.append(button('词页 · Lyrics ↗', () => switchTab('lyrics'), 'now-switch'));
    const modeBtn = node('button', 'now-switch');
    modeBtn.type = 'button';
    modeBtn.title = '点一下切换播放载体形态（8种风格循环）';
    modeBtn.innerHTML = '形态 · <b>' + (STAGE_LABELS[stageMode] || stageMode) + '</b> ↻';
    modeBtn.addEventListener('click', e => {
      e.stopPropagation();
      const idx = STAGE_MODES.indexOf(stageMode);
      const nextMode = STAGE_MODES[(idx >= 0 ? idx + 1 : 0) % STAGE_MODES.length];
      stageJustSwapped = true;
      void savePreferences({ stageMode: nextMode });
    });
    actions.append(modeBtn);

    body.append(actions);
  }

  function trackRow(t, collection, i) {
    const isCur = current?.id === t.id && current?.source === t.source;
    const b = node('button', 'item' + (isCur ? ' current' : ''));
    b.type = 'button';
    const idx = node('span', 'item-idx');
    if (isCur) {
      const eq = node('span', 'eq' + (!audio.paused ? ' playing' : ''));
      eq.innerHTML = '<i></i><i></i><i></i>';
      idx.append(eq);
    } else {
      idx.textContent = pad2(i + 1);
    }
    const words = node('span', 'words');
    const name = node('span', 'name', t.name);
    if (t.fee === 1 || t.fee === 4) name.append(node('span', 'vip', 'VIP'));
    words.append(name, node('span', 'sub', [t.artist, t.album].filter(Boolean).join(' · ')));
    const cover = node('img', 'song-art');
    cover.loading = 'lazy';
    cover.decoding = 'async';
    image(cover, t.cover);
    b.append(idx, cover, words, node('span', 'duration', clock(t.duration / 1000)));
    b.addEventListener('click', () => {
      if (collection === selected?.tracks) {
        playPlaylist(selected, i);
        return;
      }
      if (collection !== queue) {
        queuePlaylist = null;
        queue = collection.slice();
      }
      void playAt(i);

    });
    return b;
  }

  function renderTracks(parent, songs) {
    const list = node('div', 'list');
    songs.forEach((t, i) => list.append(trackRow(t, songs, i)));
    parent.append(list);
    if (!songs.length) parent.append(node('p', 'small tracks-empty', '暂无歌曲'));
  }

  const SEARCH_MOODS = ['City Pop', '纯音乐', 'J-Rock', '爵士', '后摇', '电影原声', '古典钢琴', '民谣', '夜雨'];


  function renderSearch() {

    const f = node('form', 'search');
    const ic = node('span', 'search-ic');
    ic.innerHTML = ICONS.search;
    const input = node('input');
    input.placeholder = '输入歌名、歌手或专辑…';
    input.value = search.query;
    input.required = true;
    input.maxLength = 120;
    const clearBtn = button('×', () => {
      search = { query: '', tracks: [], total: 0 };
      renderView();
      body.querySelector('.search input')?.focus();
    }, 'search-clear');
    clearBtn.hidden = !search.query;
    clearBtn.setAttribute('aria-label', '清空搜索');
    input.addEventListener('input', () => { clearBtn.hidden = !input.value; });
    const submit = node('button', 'primary', '检索');
    submit.type = 'submit';
    f.append(ic, input, clearBtn, submit);
    body.append(f);
    f.addEventListener('submit', e => { e.preventDefault(); void find(input.value.trim(), false); });

    if (search.query) {
      body.append(node('p', 'meta-tag', '[ ' + search.tracks.length + ' / ' + search.total + ' RESULTS ]'));
      renderTracks(body, search.tracks);
      if (search.tracks.length < search.total) {
        body.append(button('加载更多曲目 ↘', () => find(search.query, true), 'more'));
      }
      return;
    }

    const lounge = node('div', 'search-lounge');
    if (searchHistory.length) {
      const hSec = node('div');
      const hTop = node('div', 'search-section-top');
      hTop.append(node('span', 'meta-tag', '[ RECENT · 最近检索 ]'), button('清空', () => { clearSearchHistory(); renderView(); }, 'link-btn'));
      const hChips = node('div', 'chip-wrap');
      for (const kw of searchHistory) {
        const c = button(kw, () => void find(kw, false), 'tag-chip');
        hChips.append(c);
      }
      hSec.append(hTop, hChips);
      lounge.append(hSec);
    }

    const mSec = node('div');
    const mTop = node('div', 'search-section-top');
    mTop.append(node('span', 'meta-tag', '[ INDEX · 灵感词签 ]'));
    const mChips = node('div', 'chip-wrap');
    SEARCH_MOODS.forEach((kw, idx) => {
      const c = node('button', 'tag-chip');
      c.type = 'button';
      c.append(node('span', 'chip-num', pad2(idx + 1)), document.createTextNode(kw));
      c.addEventListener('click', () => void find(kw, false));
      mChips.append(c);
    });
    mSec.append(mTop, mChips);
    lounge.append(mSec);

    const colo = node('div', 'search-colophon');
    colo.innerHTML = '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="15" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 3.5"/><circle cx="18" cy="18" r="8" stroke="currentColor" stroke-width="0.75"/><path d="M18 3v5M18 28v5M3 18h5M28 18h5" stroke="currentColor" stroke-width="0.75"/><circle cx="18" cy="18" r="2.1" fill="currentColor"/></svg>';
    colo.append(node('strong', '', '听见下一首心动'), node('small', '', 'Search by title, artist, or mood · 点选任意词签即刻检索'));
    lounge.append(colo);
    body.append(lounge);
  }

  async function find(q, more) {
    if (!q) return;
    if (!more) pushSearchHistory(q);
    const rev = ++viewRev;
    message('检索中…');
    try {
      const d = await api('search', { query: q, offset: more ? search.tracks.length : 0 });
      if (rev !== viewRev || dead) return;
      search = { query: q, tracks: more ? [...search.tracks, ...d.tracks] : d.tracks, total: d.total };
      renderView();
      message();
    } catch (e) {
      if (rev === viewRev) message(e.message, true);
    }
  }

  function renderLists() {
    if (selected) {
      const row = node('div', 'crumb');
      row.append(
        button('‹ 返回', () => { selected = null; viewRev++; tab = listReturn; renderView(); }),
        node('span', '', selected.name)
      );
      body.append(row);

      const metaBar = node('div', 'playlist-meta-bar');
      const count = node('span', 'meta-tag playlist-count');
      const all = button('播放全部', () => {
        playPlaylist(selected, 0, true);
        switchTab('now');
      }, 'primary playlist-play-all');
      const refresh = button('刷新曲目', () => refreshPlaylist(selected), 'primary playlist-refresh');
      metaBar.append(count, all, refresh);
      body.append(metaBar);

      renderTracks(body, selected.tracks);
      body.append(button('加载更多歌曲 ↘', () => loadPlaylist(selected), 'more playlist-more'));
      updatePlaylistView(selected);
      return;
    }

    const totalSongs = lists.items.reduce((sum, p) => sum + (Number(p.count) || 0), 0);
    const card = node('div', 'profile-card');
    const bTop = node('div', 'profile-banner-top');
    bTop.innerHTML = '<span>EX LIBRIS · 声纹藏馆</span><b>NO.' + pad2(lists.items.length) + '*</b>';

    const mainRow = node('div', 'profile-main');
    const orn = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    orn.setAttribute('viewBox', '0 0 96 96');
    orn.setAttribute('class', 'profile-ornament');
    orn.setAttribute('aria-hidden', 'true');
    orn.innerHTML = '<circle cx="64" cy="32" r="42" fill="none" stroke="currentColor" stroke-width="0.9"/><circle cx="64" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="0.7" stroke-dasharray="2 3.5"/><path d="M64 2v60M34 32h60" stroke="currentColor" stroke-width="0.6"/>';

    const ring = node('div', 'avatar-ring');
    const avatar = node('img');
    image(avatar, profile.avatar);
    ring.append(avatar);

    const info = node('div', 'profile-info');
    const stats = node('div', 'profile-stats');
    stats.innerHTML = '<span><b>' + lists.items.length + '</b> 歌单</span><span>·</span><span><b>' + totalSongs + '</b> 曲目</span>';
    info.append(
      node('strong', '', profile.name),
      node('span', 'profile-sub', 'Collector · 个人音乐典藏'),
      stats
    );
    mainRow.append(orn, ring, info);

    const actions = node('div', 'profile-actions');
    const setBtn = button('', () => switchTab('settings'));
    setBtn.innerHTML = ICONS.settings + '<span>外观与设置</span>';
    const refBtn = button('', () => loadLists(false));
    refBtn.innerHTML = ICONS.refresh + '<span>刷新歌单</span>';
    actions.append(setBtn, refBtn);

    card.append(bTop, mainRow, actions);
    body.append(card, sectionHeader('III.', '创建与收藏', 'ARCHIVE'));

    if (!lists.items.length) {
      if (!listLoading && !listLoaded) void loadLists(false);
      body.append(node('p', 'small', listLoading ? '正在读取歌单…' : '暂无歌单'), button('读取我的歌单', () => loadLists(false), 'primary'));
      return;
    }

    const listEl = node('div', 'list');
    lists.items.forEach((p, idx) => {
      const b = node('button', 'item');
      b.type = 'button';
      const im = node('img');
      im.loading = 'lazy';
      im.decoding = 'async';
      image(im, p.cover);
      const words = node('span', 'words');
      words.append(node('span', 'name', p.name), node('span', 'sub', p.count + ' 首 · PLAYLIST'));
      b.append(node('span', 'item-idx', pad2(idx + 1)), im, words, node('span', 'duration', '↗'));
      b.addEventListener('click', () => openList(p));
      listEl.append(b);
    });
    body.append(listEl);

    if (lists.more) body.append(button('加载更多歌单 ↘', () => loadLists(true), 'more'));
    body.append(button('刷新歌单列表', () => loadLists(false), 'more'));
  }

  async function loadLists(more) {
    if (listLoading) return;
    listLoading = true;
    const rev = accountRev;
    message('读取歌单…');
    try {
      const d = await api('playlists', { offset: more ? lists.items.length : 0 });
      if (rev !== accountRev || dead) return;
      lists = { items: more ? [...lists.items, ...d.playlists] : d.playlists, more: d.more };
      listLoaded = true;
      message();
    } catch (e) {
      if (rev === accountRev) { listLoaded = true; message(e.message, true); }
    } finally {
      if (rev === accountRev) {
        listLoading = false;
        if (opened && tab === 'lists' && !selected) renderView();
      }
    }
  }

  function updatePlaylistView(p) {
    if (!opened) return;
    const viewingPlaylist = tab === 'lists' && selected === p;
    if (!viewingPlaylist && !(tab === 'queue' && queue === p.tracks)) return;
    const list = body.querySelector('.list');
    if (list) {
      const rows = document.createDocumentFragment();
      for (let i = list.childElementCount; i < p.tracks.length; i++) {
        rows.append(trackRow(p.tracks[i], p.tracks, i));
      }
      list.append(rows);
      if (p.tracks.length) body.querySelector('.tracks-empty')?.remove();
    }
    if (viewingPlaylist) {
      body.querySelector('.playlist-count').textContent = '[ ' + p.tracks.length + ' / ' + p.count + ' ]';
      body.querySelector('.playlist-play-all').hidden = !p.tracks.length;
      const refresh = body.querySelector('.playlist-refresh');
      refresh.disabled = Boolean(p.pending || p.refreshing);
      refresh.textContent = p.refreshing ? '正在刷新…' : '刷新曲目';
      const more = body.querySelector('.playlist-more');
      more.hidden = !p.more;
      more.disabled = Boolean(p.pending || p.refreshing);
      more.textContent = p.pending ? '正在加载…' : p.failed ? '加载失败，点击重试' : '加载更多歌曲 ↘';
    } else {
      body.querySelector('.queue-count').textContent = '[ ' + pad2(queue.length) + ' TRACKS · 点击切歌 ]';
    }
  }

  function nextPlaylistPage(p, refresh = false) {
    if (p.pending) return p.pending;
    p.failed = false;
    const task = (async () => {
      const offset = p.offset;
      const data = await api('playlist', {
        id: p.id, offset, limit: offset ? 250 : 100,
        restore: !offset && !refresh, refresh, snapshot: p.snapshot,
      });
      if (dead || p.revision !== accountRev) return;
      p.tracks.push(...data.tracks);
      p.offset = data.nextOffset ?? data.offset + data.limit;
      p.count = data.total ?? p.count;
      p.snapshot = data.snapshot;
      p.more = p.offset > offset && (data.more ?? (data.tracks.length === data.limit && (!p.count || p.offset < p.count)));
    })().catch(error => {
      p.failed = true;
      throw error;
    }).finally(() => {
      p.pending = null;
      if (!dead && p.revision === accountRev) updatePlaylistView(p);
    });
    p.pending = task;
    updatePlaylistView(p);
    return task;
  }

  function loadPlaylist(p) {
    if (!p?.more || p.pending || p.refreshing) return;
    void nextPlaylistPage(p).catch(() => {});
  }

  async function refreshPlaylist(p) {
    if (!p || p.pending || p.refreshing) return;
    p.refreshing = true;
    updatePlaylistView(p);
    const updated = { id: p.id, name: p.name, count: p.count, tracks: [], offset: 0, more: true, revision: p.revision };
    try {
      await nextPlaylistPage(updated, true);
      if (!dead && selected === p && p.revision === accountRev) {
        selected = updated;
        if (opened && tab === 'lists') {
          renderView();
          body.scrollTop = 0;
        }
      }
    } catch (error) {
      if (!dead && selected === p && p.revision === accountRev) message('刷新歌单失败：' + error.message, true);
    } finally {
      p.refreshing = false;
      if (!dead && p.revision === accountRev) updatePlaylistView(p);
    }
  }

  listen(body, 'scroll', () => {
    const p = selected;
    if (tab === 'lists' && p?.more && !p.failed &&
        body.scrollHeight - body.scrollTop - body.clientHeight < body.clientHeight) loadPlaylist(p);
  }, { passive: true });

  async function fillPlaylist(p) {
    if (p.filling) return;
    p.filling = true;
    try {
      while (!dead && p.revision === accountRev && queue === p.tracks && p.more) await nextPlaylistPage(p);
    } catch (error) {
      if (!dead && queue === p.tracks && !$('.message').classList.contains('error')) {
        message('歌单后续加载失败：' + error.message, true);
      }
    } finally {
      p.filling = false;
    }
  }

  function playPlaylist(p, index, fill = false) {
    if (!p?.tracks[index]) return;
    queuePlaylist = p;
    queue = p.tracks;
    void playAt(index);
    if (fill) void fillPlaylist(p);
  }

  function parseLrcList(raw) {
    const out = [];
    for (const line of String(raw || '').split(/\r?\n/)) {
      const matches = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      const text = line.replace(/\[[^\]]+\]/g, '').trim();
      for (const m of matches) {
        out.push({ time: Number(m[1]) * 60 + Number(m[2]), text });
      }
    }
    return out.sort((a, b) => a.time - b.time);
  }

  function parseLyrics(raw, rawTrans) {
    const base = parseLrcList(raw);
    const trans = parseLrcList(rawTrans);
    if (!trans.length) return base;
    let j = 0;
    for (const item of base) {
      while (j < trans.length - 1 && trans[j].time < item.time - 0.35) j++;
      if (j < trans.length && Math.abs(trans[j].time - item.time) <= 0.45 && trans[j].text) {
        item.trans = trans[j].text;
      }
    }
    return base;
  }

  function renderLyrics() {
    if (current) {
      const head = node('div', 'lyrics-head');
      head.title = '返回唱片页';
      head.addEventListener('click', () => switchTab('now'));
      const cover = node('img', 'lyrics-cover');
      image(cover, current.cover);
      const meta = node('div', 'lyrics-meta');
      meta.append(node('div', 'lyrics-heading', current.name), node('div', 'lyrics-sub', current.artist || ''));
      head.append(cover, meta);
      body.append(head);
    }
    const scroller = node('div', 'lyrics-scroll');
    const box = node('div', 'lyrics');
    if (!lyrics.length) {
      box.textContent = lyricStatus || '暂无歌词';
    } else {
      lyrics.forEach((l, i) => {
        const d = node('div', 'lrc-line' + (i === activeLyric ? ' now' : ''));
        d.dataset.line = String(i);
        d.append(node('span', 'lrc-main', l.text));
        if (l.trans) d.append(node('span', 'lrc-trans', l.trans));
        d.addEventListener('click', () => { if (Number.isFinite(audio.duration)) audio.currentTime = l.time; });
        box.append(d);
      });
    }
    scroller.append(box);
    body.append(scroller);
  }

  function renderSettings() {
    const box = node('div', 'settings');

    const currentSkinMode = getSkinMode();
    const currentStagePref = getStagePref();
    const currentLevel = pref.level || 'standard';

    const skinGrid = node('div', 'skin-grid');
    const skinOptions = [
      ['auto', '自动日夜', '06:00 纸本画廊 · 18:00 暗夜星穹', 'sw-auto', true, ''],
      ['lace', '雾霭银蕾', '银蕾蝶框 · 雕花鸟笼', 'sw-lace', false, 'SVG'],
      ['stardust', '点亮星光', '羽翼星环 · 银河星雨', 'sw-stardust', false, 'SVG'],
      ['paper', '纸本画廊', '玫瑰花窗 · 飞燕罗盘', 'sw-paper', false, ''],
      ['astrolabe', '暗夜星穹', '浑天星仪 · 银白月相', 'sw-astrolabe', false, ''],
      ['celadon', '天青汝瓷', '白描折梅 · 海棠玉佩', 'sw-celadon', false, 'SVG'],
      ['velvet', '暗红丝绒', '荆棘蔷薇 · 哥特怀表', 'sw-velvet', false, 'SVG'],
      ['peach', '盛夏白桃', '折枝桃花 · 透光 CD', 'sw-peach', false, 'SVG'],
      ['film', '银盐胶片', '35mm 镜头 · 暗房朱橙', 'sw-film', false, ''],
      ['tavern', '跟随酒馆', '自适应酒馆主题色', 'sw-tavern', false, ''],
      ['netease', '复古朱砂', '暖纸红印 · 书册风', 'sw-netease', false, '']
    ];
    for (const [val, title, desc, swCls, span, badge] of skinOptions) {
      const card = node('button', 'skin-card' + (span ? ' full-span' : '') + (currentSkinMode === val ? ' active' : ''));
      card.type = 'button';
      const sw = node('span', 'skin-swatch ' + swCls);
      const txt = node('span', 'skin-card-text');
      const strong = node('strong', '', title);
      if (badge) strong.append(node('span', 'skin-badge', badge));
      txt.append(strong, node('small', '', desc));
      card.append(sw, txt);
      card.addEventListener('click', () => selectSkin(val));
      skinGrid.append(card);
    }

    // Now Playing Physical Stage Mode selector (Follow Theme or mix & match!)
    const stageGrid = node('div', 'stage-grid');
    for (const val of ['auto', ...STAGE_MODES]) {
      const isAuto = val === 'auto';
      const label = isAuto ? '跟随当前主题自动匹配（推荐）' : STAGE_LABELS[val];
      const pill = button(label, () => void savePreferences({ stageMode: val }), 'stage-pill' + (isAuto ? ' full-span' : '') + (currentStagePref === val ? ' active' : ''));
      stageGrid.append(pill);
    }

    const wallpaper = node('input', 'wallpaper-file');
    wallpaper.type = 'file';
    wallpaper.accept = 'image/*';
    wallpaper.addEventListener('change', async () => {
      const f = wallpaper.files?.[0];
      if (!f) return;
      let url;
      try {
        url = URL.createObjectURL(f);
        const im = new Image();
        im.src = url;
        await im.decode();
        const ratio = Math.min(1, 1200 / Math.max(im.width, im.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(im.width * ratio));
        canvas.height = Math.max(1, Math.round(im.height * ratio));
        canvas.getContext('2d').drawImage(im, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL('image/jpeg', 0.82);
        await savePreferences({ wallpaper: data }, '背景已保存');
      } catch (e) {
        message('无法保存背景：' + e.message, true);
      } finally {
        if (url) URL.revokeObjectURL(url);
      }
    });

    const segGroup = node('div', 'seg-group');
    for (const [val, label] of [['standard', '标准'], ['higher', '较高'], ['exhigh', '极高'], ['lossless', '无损']]) {
      const b = button(label, () => void savePreferences({ level: val }), 'seg-btn' + (currentLevel === val ? ' active' : ''));
      segGroup.append(b);
    }

    const syncRow = node('label', 'toggle-row');
    const sync = node('input');
    sync.type = 'checkbox';
    sync.checked = pref.syncListening === true;
    sync.addEventListener('change', () => void savePreferences({ syncListening: sync.checked }));
    syncRow.append(node('span', '', '同步听歌记录到网易云'), sync);

    const currentBallPref = getBallPref();
    const ballGrid = node('div', 'stage-grid');
    for (const val of ['auto', ...BALL_CHARMS]) {
      const isAuto = val === 'auto';
      const label = isAuto ? '跟随当前主题自动换装（推荐）' : BALL_CHARM_LABELS[val];
      const pill = button(label, () => void savePreferences({ ballCharm: val }), 'stage-pill' + (isAuto ? ' full-span' : '') + (currentBallPref === val ? ' active' : ''));
      ballGrid.append(pill);
    }

    box.append(
      node('p', 'meta-tag', '[ ACCOUNT · ' + profile.name + ' ]'),
      node('div', 'settings-group-label', '视觉主题典藏（顶栏日月图标可快速切换昼夜）'),
      skinGrid,
    );

    box.append(
      node('div', 'settings-group-label', '播放页载体形态（也可在播放页点「形态 ↻」随时换）'),
      stageGrid,
      node('div', 'settings-group-label', '悬浮球专属挂饰（默认随主题换装，也可单独锁定）'),
      ballGrid,
      node('div', 'settings-group-label', '自定义背景图'),
      wallpaper,
      button('移除自定义背景', () => savePreferences({ wallpaper: null }, '已恢复主题底纹'), 'primary'),
    );
    box.append(
      node('div', 'settings-divider'),
      node('div', 'settings-group-label', '播放音质（取决于账号权限）'),
      segGroup,
      syncRow,
      node('p', 'small', '开启后从下一首开始，按实际播放时长上报听歌记录。'),
      button('退出网易云登录', async () => {
        try {
          await finishListening(false);
          await api('logout');
          accountRev++; viewRev++;
          profile = null;
          {
            releaseAudio();
            playRev++;
            audio.pause(); audio.removeAttribute('src'); audio.load();
            queue = []; at = -1; current = null; lyrics = [];
          }
          search = { query: '', tracks: [], total: 0 };
          lists = { items: [], more: true };
          selected = null; recommendations = null; recommendError = ''; recommendLoading = false;
          listLoaded = false; listLoading = false; queuePlaylist = null;
          tab = 'home';
          paintPlayer();
          renderLogin();
          message('已退出本地登录');
        } catch (e) {
          message(e.message, true);
        }
      }, 'primary')
    );
    body.append(box);
  }

  function paintPlayer() {
    const t = current;
    const isPlaying = !audio.paused;
    $('.trackinfo strong').textContent = t?.name || '还没有播放歌曲';
    $('.trackinfo small').textContent = t?.artist || 'Select a melody';
    image($('.cover'), t?.cover);
    const ballCover = $('.ball-cover');
    if (ballCover) {
      image(ballCover, t?.cover);
      ball.classList.toggle('has-art', !ballCover.hidden);
    }
    const playIcon = isPlaying ? ICONS.pause : ICONS.play;
    $('.play').innerHTML = playIcon;
    $('.mini-play').innerHTML = playIcon;
    for (const el of root.querySelectorAll('.record,.record-needle,.stage-geo,.mini-disc,.eq,.cd-disc,.fan-pendant,.orb-rings,.film-led,.gallery-plumb,.filigree-disc,.filigree-wreath,.glitter-disc,.glitter-svg,.top-arm')) {
      el.classList.toggle('playing', isPlaying);
    }
    const ledText = root.querySelector('.film-led span');
    if (ledText) ledText.textContent = isPlaying ? 'PLAY' : 'HOLD';
    const stage = root.querySelector('.now-stage');
    if (stage) stage.classList.toggle('is-playing', isPlaying);
    ball.classList.toggle('playing', isPlaying);
    $('.mode').textContent = { order: '顺序', list: '列表', one: '单曲', shuffle: '随机' }[mode] || '顺序';
  }

  let startingAudio = 0, listenId = null;

  function finishListening(ended) {
    const ticket = listenId;
    listenId = null;
    if (!ticket || !pref.syncListening) return;
    let elapsed = 0;
    const ranges = audio.played;
    for (let i = 0; i < ranges.length; i++) elapsed += ranges.end(i) - ranges.start(i);
    const seconds = Math.floor(elapsed);
    if (seconds < 1) return;
    return api('listening', { ticket, seconds, ended }).catch(error => {
      console.warn('[余音] 听歌记录未同步：' + error.message);
    });
  }

  listen(window, 'pagehide', event => {
    if (!event.persisted) void finishListening(false);
  });

  let buffered, buffering;
  function releaseAudio() {
    buffering?.abort();
    if (buffered) URL.revokeObjectURL(buffered);
    buffering = buffered = null;
  }

  function reportMediaError(rev) {
    if (rev !== playRev || dead) return;
    releaseAudio();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    paintPlayer();
    message('音频加载失败，请重试或降低音质', true);
  }
  async function playAt(i) {
    if (i < 0 || i >= queue.length) return;
    void finishListening(false);
    const rev = ++playRev;
    startingAudio = rev;
    at = i;
    current = queue[i];
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    lyrics = [];
    lyricStatus = '正在读取歌词…';
    releaseAudio();
    activeLyric = -1;
    $('.player').style.setProperty('--progress', '0%');
    ball.style.setProperty('--ball-prog', '0');
    paintPlayer();
    if (opened) {
      if (tab === 'lyrics' || tab === 'now' || tab === 'queue') renderView();
      else if (tab === 'home' || tab === 'search' || (tab === 'lists' && selected)) {
        const prevScroll = body.scrollTop;
        renderView();
        body.scrollTop = prevScroll;
      }
    }
    message('正在获取播放地址…');
    try {
      const d = await api('play', { id:current.id });
      if (rev !== playRev || dead) return;
      listenId = d.listenId;
      audio.src = d.url;
      try {
        await audio.play();
      } catch (error) {
        if (rev !== playRev || dead) return;
        if (['NotAllowedError','AbortError'].includes(error.name)) throw error;
        audio.removeAttribute('src');
        audio.load();
        message('正在通过酒馆缓冲音频…');
        buffering = new AbortController();
        const blob = await bufferAudio(d.url, buffering.signal);
        if (rev !== playRev || dead) return;
        buffered = URL.createObjectURL(blob);
        audio.src = buffered;
        await audio.play();
      }
      if (rev !== playRev) return;
      message('');
      paintPlayer();
    } catch (e) {
      if (rev === playRev && !dead) {
        if (e.name === 'NotAllowedError') {
          message('浏览器阻止自动播放，请点击播放键', true);
        } else if (audio.getAttribute('src')) {
          void reportMediaError(rev);
        } else if (e.name !== 'AbortError') {
          message(e.message, true);
        }
        paintPlayer();
      }
    } finally {
      if (startingAudio === rev) startingAudio = 0;
    }
    if (rev === playRev && !dead) void loadLyrics(rev);
  }

  let lyricStatus = '';
  async function loadLyrics(rev) {
    try {
      const d = await api('lyric', { id: current.id });
      if (rev !== playRev || dead || !current) return;
      lyrics = parseLyrics(d.lyric, d.translation);
      lyricStatus = '';
    } catch {
      if (rev !== playRev || dead || !current) return;
      lyricStatus = '歌词读取失败';
    }

    if (opened && tab === 'lyrics') renderView();
  }

  async function step(dir, automatic = false) {
    if (!queue.length) return;
    if (mode === 'one' && automatic) {
      audio.currentTime = 0;
      void audio.play().catch(e => message(e.message, true));
      return;
    }
    const p = queuePlaylist;
    if (dir > 0 && mode !== 'shuffle' && at === queue.length - 1 && p?.more) {
      const rev = playRev;
      try {
        while (p.more && rev === playRev && queue === p.tracks && at === queue.length - 1) {
          await nextPlaylistPage(p);
        }
      } catch (error) {
        if (rev === playRev && queue === p.tracks) message('读取下一首失败：' + error.message, true);
        return;
      }
      if (dead || rev !== playRev || queue !== p.tracks) return;
    }
    let i = at + dir;
    if (mode === 'shuffle' && queue.length > 1) i = (at + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length;
    else if (mode === 'list' || !automatic) i = (i + queue.length) % queue.length;
    if (i >= 0 && i < queue.length) void playAt(i);
  }

  listen($('.prev'), 'click', () => step(-1));
  listen($('.next'), 'click', () => step(1));
  listen($('.queue-button'), 'click', () => switchTab('queue'));
  listen($('.mode'), 'click', () => {
    const a = ['order', 'list', 'one', 'shuffle'];
    void savePreferences(() => ({ mode: a[(a.indexOf(mode) + 1) % a.length] }));
  });
  listen($('.play'), 'click', () => {
    if (!current) { if (queue.length) void playAt(0); return; }
    if (!audio.src) { void playAt(at); return; }
    if (!audio.paused) { audio.pause(); return; }
    const rev = playRev;
    void audio.play().then(() => {
      if (rev === playRev) message();
    }).catch(e => {
      if (rev === playRev && e.name !== 'AbortError') message(e.message, true);
    });
  });


  listen(audio, 'play', paintPlayer);
  listen(audio, 'pause', paintPlayer);
  listen(audio, 'ended', () => {
    void finishListening(true);
    step(1, true);
  });
  listen(audio, 'error', () => {
    if (audio.getAttribute('src') && startingAudio !== playRev) void reportMediaError(playRev);
  });
  listen(audio, 'loadedmetadata', () => {
    if (current?.duration > 60000 &&
        Number.isFinite(audio.duration) && audio.duration * 1000 < current.duration - 15000) {
      listenId = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      message('实际音频明显短于原曲，已停止试听片段。', true);
    }
  });
  listen(audio, 'timeupdate', () => {
    const t = audio.currentTime, d = audio.duration;
    $('.elapsed').textContent = clock(t);
    $('.duration-total').textContent = clock(d);
    const val = Number.isFinite(d) && d > 0 ? String(Math.round(t / d * 1000)) : '0';
    const pct = Number(val) / 10 + '%';
    const seek = $('.seek');
    seek.value = val;
    seek.style.setProperty('--progress', pct);
    $('.player').style.setProperty('--progress', pct);
    ball.style.setProperty('--ball-prog', String(Number(val) / 1000));

    if (opened && tab === 'lyrics' && lyrics.length) {
      let i = lyrics.findIndex(x => x.time > t) - 1;
      if (i === -2) i = lyrics.length - 1;
      if (i !== activeLyric) {
        activeLyric = i;
        for (const el of body.querySelectorAll('[data-line]')) el.classList.toggle('now', Number(el.dataset.line) === i);
        body.querySelector('[data-line="' + i + '"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  });
  listen($('.seek'), 'input', () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration * Number($('.seek').value) / 1000;
  });

  function addEntries() {
    if (dead) return;
    const menu = document.querySelector('#extensionsMenu');
    if (menu && !menuButton?.isConnected) {
      menuButton = node('div', 'list-group-item flex-container flexGap5 interactable', '♫ 桃桃 · 余音');
      menuButton.id = 'taomini-music-menu';
      menuButton.tabIndex = 0;
      menuButton.setAttribute('role', 'button');
      menuButton.addEventListener('click', e => { e.stopPropagation(); lastPointerAction = performance.now(); void toggle(true); });
      menuButton.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void toggle(true); } });
      menu.append(menuButton);
    }
    const settings = document.querySelector('#extensions_settings2') || document.querySelector('#extensions_settings');
    if (settings && !settingsButton?.isConnected) {
      settingsButton = node('button', 'menu_button', '♫ 打开桃桃 · 余音');
      settingsButton.type = 'button';
      settingsButton.id = 'taomini-music-settings';
      settingsButton.addEventListener('click', e => { e.stopPropagation(); lastPointerAction = performance.now(); void toggle(true); });
      settings.append(settingsButton);
    }
  }

  window[KEY] = {
    canReplace: () => !dead && !opened && !current && audio.paused,
    open: () => toggle(true),
    destroy() {
      clearTimeout(openAnimTimer);
      clearInterval(skinTimer);
      menuObserver?.disconnect();
      menuButton?.remove();
      settingsButton?.remove();
      dead = true;
      cancelQr();
      viewRev++; playRev++;
      releaseAudio();
      audio.pause(); audio.removeAttribute('src'); audio.load();
      listeners.forEach(fn => fn());
      host.remove();
      delete window[KEY];
    }
  };

  paintPlayer();
  addEntries();
  menuObserver = new MutationObserver(addEntries);
  menuObserver.observe(document.body, { childList: true, subtree: true });
  void loadPreferences().catch(() => {});
  console.info('[桃桃 · 余音] v' + version + ' 已加载');

})();
