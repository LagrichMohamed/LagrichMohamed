// Draws the pixel-art scene for the README. Run: node make-scene.js
function makeScenes() {
  const W = 240, H = 84, SEA = 62, TIP_X = 101, TIP_Y = 37, SECONDS = 21;

  // Letters are 5 pixels wide and 7 high: one base-32 digit per row.
  const FONT = {
    A: 'ehhvhhh', B: 'uhhuhhu', C: 'fgggggf', D: 'uhhhhhu', E: 'vgguggv', G: 'fggjhhf', H: 'hhhvhhh', I: 'v44444v',
    L: 'ggggggv', M: 'hrllhhh', N: 'hplljhh', O: 'ehhhhhe', P: 'uhhuggg', R: 'uhhukih', S: 'fgge11u', T: 'v444444',
    U: 'hhhhhhe', Y: 'hha4444', '!': '4444404', ' ': '0000000',
  };

  const BUG = ['...k.....k', '....k...k', '.....kkk', 'k...kkkkk...k', '.k.rrrkrrr.k', '..rrkrkrkrr', 'kkrrrrkrrrrkk', '..rkrrkrrkr',
    '.krrrrkrrrrk', 'k..rrkkkrr..k', '....rrkrr'];
  const BOOT = ['...bbbbbb', '...dddddd', '...bbbbbb', '...bwbbbb', '...bbwbbb', '...bwbbbb', '...bbwbbb', '...bbbbbbbb',
    '...bbbbbbbbbb', '...bbbbbbbbbb', '...dddddddddd', '...ddd...dddd'];
  const FISH = ['......y', '.....yyy', '....yyyyy', '....ykyyy', '...yyyyyyy', '...yyoyyyyoo', '...yoyyoyyooo', '...yyyoyyyooo',
    '...yyoyyoyoo', '....yyyoy', '.....yyy', '......o', '.....ooo', '...ooooooo', '..oooo.oooo'];
  const INK = { k: '#14101c', r: '#f0555a', b: '#a9774a', d: '#5d3d28', w: '#f3e6cf', y: '#ffd04a', o: '#f08c2e' };

  // Change these to change what comes out of the water.
  const CATCHES = [[BUG, 'ANOTHER BUG'], [BOOT, 'LEGACY CODE'], [FISH, 'SHIPPED IT!']];

  const NIGHT = { night: true, sky: ['#0b1030', '#101740', '#172052', '#212c66', '#303c7c'], city: '#0a0e29', window: '#ffcf6b',
    orb: '#fff4cf', shade: '#e3d3a0', sea: '#0d2350', wave: '#2a4f8f', glint: '#f3e3ae', wood: '#6b4630', dark: '#40281d',
    title: '#ffffff', rock: '#080b20', tower: '#d9dcec', red: '#b23a48', box: '#070a1f', words: '#ffe9a8', line: '#cdd6f5', rod: '#c98d57' };
  const DAY = { night: false, sky: ['#7cc4ee', '#93d0f2', '#abdcf5', '#c4e7f7', '#dcf1f8'], city: '#8fb0c8', window: '#e9f4fa',
    orb: '#ffd95e', shade: '#ffc83a', sea: '#2c80b4', wave: '#6db7dc', glint: '#fff2b8', wood: '#a8744c', dark: '#6f4830',
    title: '#12325c', rock: '#5b6b78', tower: '#ffffff', red: '#d8485a', box: '#12325c', words: '#fff2b8', line: '#24465f', rod: '#7a4a26' };

  const range = (n) => [...Array(n).keys()];
  const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
  const group = (name, body) => `<g class="${name}">${body}</g>`;
  const path = (runs, fill, height = 1) => `<path fill="${fill}" d="${runs.map(([x, y, w]) => `M${x} ${y}h${w}v${height}h-${w}z`).join('')}"/>`;

  function text(words, x, y, fill, size = 1) {
    const runs = [];
    [...words].forEach((letter, i) => [...FONT[letter]].forEach((digit, row) => {
      const bits = parseInt(digit, 32).toString(2).padStart(5, '0');
      for (const run of bits.matchAll(/1+/g)) runs.push([x + (i * 6 + run.index) * size, y + row * size, run[0].length * size]);
    }));
    return path(runs, fill, size);
  }

  function sprite(rows, x, y) {
    return Object.keys(INK).map((key) => {
      const runs = rows.flatMap((row, r) => [...row.matchAll(new RegExp(key + '+', 'g'))].map((m) => [x + m.index, y + r, m[0].length]));
      return runs.length ? path(runs, INK[key]) : '';
    }).join('');
  }

  // One line holds every catch, and each catch gets an equal part of the loop.
  function style() {
    const at = (i, part) => `${((i + part) * 100 / CATCHES.length).toFixed(2)}%`;
    const steps = [[0, 0], [.4, 0], [.43, 5], [.46, 2], [.49, 5], [.6, -21], [.92, -21], [.985, 0]];
    const pull = CATCHES.map((_, i) => steps.map(([part, y]) => `${at(i, part)}{transform:translateY(${y}px)}`).join('')).join('');
    const bite = CATCHES.map((_, i) => `${at(i, .41)}{opacity:1}${at(i, .56)}{opacity:0}`).join('');
    const show = (name, i, from, to) => `.${name}${i}{opacity:0;animation:${name}${i} ${SECONDS}s step-end infinite}`
      + `@keyframes ${name}${i}{0%{opacity:0}${at(i, from)}{opacity:1}${at(i, to)},100%{opacity:0}}`;
    return `<style>.pull{animation:pull ${SECONDS}s linear infinite}@keyframes pull{${pull}100%{transform:translateY(0)}}`
      + `.bite{opacity:0;animation:bite ${SECONDS}s step-end infinite}@keyframes bite{0%{opacity:0}${bite}100%{opacity:0}}`
      + CATCHES.map((_, i) => show('item', i, .01, .985) + show('label', i, .62, .92)).join('')
      + '.drift{animation:drift 8s steps(16) infinite}.slow{animation-duration:14s}@keyframes drift{to{transform:translateX(-32px)}}'
      + '.blink{animation:blink 3s step-end infinite}.late{animation-delay:-1.4s}@keyframes blink{50%{opacity:.25}}'
      + '.beam{animation:beam 7s ease-in-out infinite}@keyframes beam{0%,100%{opacity:.05}50%{opacity:.55}}'
      + '.gull{animation:gull 26s linear infinite}@keyframes gull{from{transform:translateX(-20px)}to{transform:translateX(260px)}}'
      + '@media(prefers-reduced-motion:reduce){*{animation:none!important}.pull{transform:translateY(-21px)}.item2,.label2{opacity:1}}</style>';
  }

  function scene(p) {
    let seed = 11;
    const random = (from, to) => from + (seed = seed * 48271 % 2147483647) % (to - from);
    const out = [];

    [0, 16, 29, 40, 50].forEach((y, i) => {
      out.push(rect(0, y, W, SEA - y, p.sky[i]));
      if (i) out.push(path(range(W / 2).map((x) => [x * 2 + i % 2, y - 1, 1]), p.sky[i]));
    });
    out.push(path([3, 5, 6, 7, 7, 7, 7, 7, 7, 6, 5, 3].map((half, i) => [218 - half, 7 + i, half * 2]), p.orb));
    out.push(path([[214, 10, 3], [213, 11, 4], [220, 14, 2], [216, 16, 2]], p.shade));
    if (p.night) {
      for (const name of ['', 'blink', 'blink late']) {
        const stars = range(24).map(() => [random(2, 238), random(2, 50), 1]);
        out.push(group(name, path(stars.filter(([x, y]) => (x > 194 || y > 23) && Math.abs(x - 218) > 9), '#dfe6ff')));
      }
    } else {
      out.push(group('gull', path([[0, 33, 2], [5, 33, 2], [2, 34, 1], [4, 34, 1], [3, 35, 1], [14, 30, 2], [18, 30, 2], [16, 31, 2]], '#ffffff')));
    }

    // The city on the horizon
    for (let x = 116; x < 192;) {
      const w = [5, 7, 7, 9][random(0, 4)], h = random(4, 11);
      const windows = range(w >> 1).flatMap((c) => range((h - 2) >> 1).map((r) => [x + 1 + c * 2, SEA - h + 2 + r * 2, 1]));
      out.push(rect(x, SEA - h, w, h, p.city), path(windows.filter(() => random(0, 9) < 4), p.window));
      x += w + (random(0, 3) ? 0 : 1);
    }

    // Lighthouse
    if (p.night) {
      out.push('<linearGradient id="fade"><stop offset="0" stop-color="#fff1b8" stop-opacity="0"/><stop offset="1" stop-color="#fff1b8"/></linearGradient>'
        + '<path class="beam" fill="url(#fade)" shape-rendering="auto" d="M218 37L112 24V46Z"/>');
    }
    out.push(path([[206, 59, 26], [204, 60, 32], [202, 61, 38]], p.rock), rect(214, 41, 9, 18, p.tower), rect(214, 45, 9, 4, p.red),
      rect(214, 53, 9, 4, p.red), rect(213, 40, 11, 1, p.rock), rect(216, 35, 5, 5, '#ffe58a'), rect(215, 34, 7, 1, p.red), rect(217, 33, 3, 1, p.red));

    // Sea
    out.push(rect(0, SEA, W, H - SEA, p.sea));
    range(7).forEach((n) => {
      const start = -random(0, 32);
      const runs = range(10).flatMap((i) => [[start + i * 32, SEA + 1 + n * 3, 3 + n % 4], [start + i * 32 + 17, SEA + 1 + n * 3, 2 + n % 3]]);
      out.push(group(n % 2 ? 'drift slow' : 'drift', path(runs, p.wave)));
    });
    const glint = [8, 5, 10, 4, 9, 6, 11, 5, 8, 4].map((w, i) => [218 - (w >> 1) + random(-2, 3), SEA + 2 + i * 2, w]);
    out.push(group('blink', path(glint.filter((_, i) => i % 2), p.glint)), group('blink late', path(glint.filter((_, i) => i % 2 === 0), p.glint)));

    // Line, float and catches
    const items = CATCHES.map(([rows], i) => group(`item${i}`, rect(TIP_X, SEA, 1, 5, p.line) + sprite(rows, TIP_X - 6, SEA + 4))).join('');
    out.push(`<clipPath id="air"><rect y="${TIP_Y}" width="${W}" height="${SEA + 1 - TIP_Y}"/></clipPath><g clip-path="url(#air)">`
      + group('pull', rect(TIP_X, TIP_Y - 30, 1, 54, p.line) + rect(TIP_X - 1, SEA - 2, 3, 2, '#e5484d') + rect(TIP_X - 1, SEA, 3, 1, '#ffffff') + items) + '</g>');

    // Pier, laptop and bucket
    out.push(...[6, 34, 62].map((x) => rect(x, 62, 3, 30, p.dark)), rect(0, 58, 72, 3, p.wood), rect(0, 61, 72, 1, p.dark),
      path(range(8).map((i) => [8 + i * 9, 58, 1]), p.dark, 3),
      rect(29, 56, 18, 2, '#8b93ad'), rect(27, 46, 16, 10, '#59627f'), rect(28, 47, 14, 8, '#10162e'),
      path([[30, 48, 5], [32, 50, 7], [32, 52, 4]], '#5ee38b'), group('blink', rect(37, 52, 2, 1, '#ffcf6b')),
      rect(15, 52, 8, 6, '#c9524a'), rect(14, 51, 10, 1, '#e9e2d0'), rect(16, 57, 6, 1, '#8f3630'));

    // Me
    out.push(rect(57, 34, 8, 3, '#e5484d'), rect(56, 37, 10, 1, '#b5343a'), rect(60, 33, 2, 1, '#ffffff'), rect(57, 38, 8, 5, '#d99a6c'),
      rect(57, 38, 2, 3, '#2a1a14'), rect(63, 39, 1, 1, '#1b1b2b'), rect(60, 41, 5, 2, '#2a1a14'), rect(55, 43, 11, 12, '#2f7d5b'),
      rect(55, 43, 3, 12, '#256549'), rect(56, 55, 15, 3, '#33415f'), rect(68, 58, 4, 8, '#33415f'), rect(68, 66, 6, 2, '#e9e2d0'),
      rect(62, 47, 10, 3, '#3a9870'), rect(72, 47, 2, 3, '#d99a6c'),
      path(range(15).map((i) => [70 + Math.round(i * 31 / 14), 50 - Math.round(i * 13 / 14), 3]), p.rod),
      group('bite', text('!', 58, 24, '#ff7a7a')));

    CATCHES.forEach(([, label], i) => out.push(group(`label${i}`, rect(TIP_X + 13, 45, label.length * 6 + 5, 13, p.box)
      + rect(TIP_X + 12, 50, 1, 3, p.box) + text(label, TIP_X + 16, 48, p.words))));
    out.push(text('MOHAMED LAGRICH', 9, 7, p.title, 2));

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 4}" height="${H * 4}" shape-rendering="crispEdges" role="img">`
      + `<title>Mohamed Lagrich fishing for bugs off a pier in Casablanca</title>${style()}${out.join('')}</svg>\n`;
  }

  return { night: scene(NIGHT), day: scene(DAY) };
}

const fs = require('fs');
for (const [name, svg] of Object.entries(makeScenes())) fs.writeFileSync(`scene-${name}.svg`, svg);
