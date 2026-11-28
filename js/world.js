'use strict';
/* =========================================================
   world.js — 地圖、繪圖（校園／室內）、角色與載具的繪製
   校園、校名與一切人物皆為虛構
   ========================================================= */
const rng = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261126);
const R = (a, b) => a + rng() * (b - a);
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
function noise(g, x, y, w, h, cols, n, sz = 3, a = .5) {
  g.save(); g.globalAlpha = a;
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.fillRect(x + rng() * w, y + rng() * h, sz * R(.5, 1.5), sz * R(.5, 1.5)); }
  g.restore();
}
function tiles(g, x, y, w, h, base, line, s = 24, a = .35) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  noise(g, x, y, w, h, ['#fff', '#000'], (w * h) / 220, 2, .05);
  g.save(); g.strokeStyle = line; g.globalAlpha = a; g.lineWidth = 1; g.beginPath();
  for (let i = x; i <= x + w; i += s) { g.moveTo(i, y); g.lineTo(i, y + h); }
  for (let j = y; j <= y + h; j += s) { g.moveTo(x, j); g.lineTo(x + w, j); }
  g.stroke(); g.restore();
}
function shade(hex, k) { // k<0 darker, >0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
}

/* ---------------- light & shadow state (set by engine) ---------------- */
const ENV = { sx: .45, sy: .25, night: 0, t: 0 };

/* ---------------- MAPS ---------------- */
const MAPS = {};
function newMap(id, w, h, o = {}) {
  const m = { id, w, h, ground: mk(w, h), solids: [], objs: [], doors: [], lights: [], zones: [], indoor: !!o.indoor, name: o.name || id, winLights: [] };
  MAPS[id] = m; return m;
}
const solid = (m, x, y, w, h) => m.solids.push({ x, y, w, h });
function addObj(m, o) { m.objs.push(o); return o; }

/* ---------- building (oblique 3/4 view) ---------- */
function building(m, b) {
  b = Object.assign({ wall: '#efe9dc', trim: '#b4553b', roof: '#b9b5ab', corr: '#5f6e78', win: '#9cc3d8', H: 140, doors: [] }, b);
  b.kind = 'bld'; b.sy = b.y + b.h; b.bx = b.x - 10; b.by = b.y - b.H - 20; b.bw = b.w + b.H; b.bh = b.h + b.H + 60;
  if (!b.nosolid) solid(m, b.x, b.y, b.w, b.h);
  b.floors = b.floors || Math.max(1, Math.round(b.H / 46));
  // window light positions for night
  if (b.lit) {
    const fh = b.H / b.floors;
    for (let f = 0; f < b.floors; f++) for (let wx = b.x + 30; wx < b.x + b.w - 30; wx += 64)
      m.winLights.push({ x: wx + 17, y: b.y + b.h - b.H + f * fh + fh * .45, r: 60, c: '255,236,180', a: .9, b: b });
  }
  b.draw = drawBuilding; addObj(m, b); return b;
}
function drawBuilding(g, b) {
  const { x, y, w, h, H } = b, top = y - H, wy = y + h - H;
  // ground shadow
  const sx = H * ENV.sx, sy = H * ENV.sy;
  g.fillStyle = `rgba(20,25,40,${.22 + ENV.night * .1})`;
  g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w + sx, y + sy); g.lineTo(x + w + sx, y + h + sy); g.lineTo(x + sx, y + h + sy); g.lineTo(x, y + h); g.closePath(); g.fill();
  // wall
  const gr = g.createLinearGradient(0, wy, 0, wy + H); gr.addColorStop(0, shade(b.wall, .08)); gr.addColorStop(1, shade(b.wall, -.12));
  g.fillStyle = gr; g.fillRect(x, wy, w, H);
  if (b.simple) {
    if (b.face) b.face(g, b, x, wy, w, H);
  } else {
    const n = b.floors, fh = H / n;
    for (let f = 0; f < n; f++) {
      const fy = wy + f * fh;
      g.fillStyle = b.corr; g.fillRect(x + 6, fy + 5, w - 12, fh - 16);
      // windows & doors in corridor
      for (let wx = x + 30; wx < x + w - 30; wx += 64) {
        const lit = ENV.night > .3 && b.lit;
        g.fillStyle = lit ? '#ffe9a8' : b.win; g.fillRect(wx, fy + 10, 34, fh - 30);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(wx + 2, fy + 11, 6, fh - 33);
      }
      // railing
      g.fillStyle = shade(b.wall, .15); g.fillRect(x, fy + fh - 13, w, 13);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, fy + fh - 13, w, 2);
      // pillars
      g.fillStyle = b.trim; for (let px = x; px <= x + w - 10; px += 128) g.fillRect(px, fy, 10, fh);
      g.fillRect(x + w - 10, fy, 10, fh);
    }
    // ground-floor doors
    b.doors.forEach(dx => { g.fillStyle = '#3d3a36'; g.fillRect(dx - 16, y + h - 34, 32, 34); g.fillStyle = '#8a6a4c'; g.fillRect(dx - 14, y + h - 32, 13, 32); g.fillRect(dx + 1, y + h - 32, 13, 32); });
  }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + h - 3, w, 3);
  // roof
  g.fillStyle = b.roof; g.fillRect(x, top, w, h);
  g.strokeStyle = shade(b.roof, .25); g.lineWidth = 5; g.strokeRect(x + 2.5, top + 2.5, w - 5, h - 5);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, top + h - 4, w, 4);
  if (b.roofDeco !== false && !b.simple) {
    const k = (x * 7 + y) % 3;
    g.fillStyle = '#7ea6c4'; ell(g, x + w * .2, top + h * .45, 14, 10); ell(g, x + w * .2 + 34, top + h * .45, 14, 10);
    g.fillStyle = '#d7d4cc'; g.fillRect(x + w * .6, top + 18, 40, 24); g.fillRect(x + w * .6 + 50, top + 18, 40, 24);
    if (k == 1) { g.fillStyle = '#3d4f6b'; for (let i = 0; i < 4; i++) g.fillRect(x + w * .35 + i * 30, top + h * .3, 26, h * .4); }
  }
  if (b.roofFn) b.roofFn(g, b, x, top, w, h);
  // sign
  if (b.label) {
    g.font = `700 ${b.lsz || 22}px ${FONT}`; const tw = g.measureText(b.label).width + 26;
    const lx = x + (b.lx != null ? b.lx : w / 2) - tw / 2, ly = wy + 6;
    g.fillStyle = b.lbg || '#7a2f22'; rr(g, lx, ly, tw, (b.lsz || 22) + 12, 4); g.fill();
    worldLabel(b.label, lx + tw / 2, ly + (b.lsz || 22) / 2 + 6, { size: b.lsz || 22 });
  }
}
/* 世界裡的文字：不在低解析度的像素畫面裡畫（中文會糊），而是收集起來，放大後用像素字型清楚地疊上去 */
const LABELS = [];
function worldLabel(text, x, y, o = {}) { LABELS.push({ text, x, y, size: o.size || 16, color: o.color || '#fff6e4', bg: o.bg || null }); }
const FONT = '"Cubic 11",ui-rounded,-apple-system,"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';

/* ---------- trees / props ---------- */
function tree(m, x, y, r = 34, kind = 'round') {
  solid(m, x - 6, y - 6, 12, 10);
  return addObj(m, { kind: 'tree', x, y, r, tk: kind, sy: y, bx: x - r * 1.6, by: y - r * 3, bw: r * 3.6, bh: r * 3.6, seed: rng() * 6, draw: drawTree, hue: rng() });
}
function drawTree(g, t) {
  const { x, y, r } = t, sw = Math.sin(ENV.t * 1.3 + t.seed) * 1.5;
  g.fillStyle = `rgba(20,30,20,${.25})`; ell(g, x + r * ENV.sx * 1.2, y + r * ENV.sy * .8, r * 1.1, r * .55);
  if (t.tk === 'palm') {
    g.strokeStyle = '#8b6a4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - r * 1.4, x + sw * 2, y - r * 2.4); g.stroke();
    const cx = x + sw * 2, cy = y - r * 2.4;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + Math.sin(ENV.t + t.seed) * .05;
      g.fillStyle = i % 2 ? '#3f8b45' : '#4fa152';
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a - .3) * r * .9, cy + Math.sin(a - .3) * r * .5, cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r * .8 + 10);
      g.quadraticCurveTo(cx + Math.cos(a + .3) * r * .9, cy + Math.sin(a + .3) * r * .5, cx, cy); g.fill();
    }
    g.fillStyle = '#6b4d32'; ell(g, cx, cy, 6, 5); return;
  }
  g.fillStyle = '#6e4b33'; g.fillRect(x - 5, y - r * .9, 10, r * .9 + 2);
  const cy = y - r * 1.25, base = t.tk === 'banyan' ? ['#3f7d3a', '#4f9444', '#64ab55', '#7cc165'] : t.tk === 'flame' ? ['#4e8a3c', '#5f9e47', '#e2683c', '#f08a52'] : ['#447f3d', '#56984a', '#69ad59', '#86c56e'];
  g.fillStyle = base[0]; ell(g, x + sw, cy + 6, r * 1.05, r * .9);
  g.fillStyle = base[1]; ell(g, x - r * .4 + sw, cy, r * .65, r * .58); ell(g, x + r * .45 + sw, cy - 2, r * .62, r * .55);
  g.fillStyle = base[2]; ell(g, x - r * .1 + sw, cy - r * .35, r * .62, r * .5);
  g.fillStyle = base[3]; ell(g, x - r * .3 + sw, cy - r * .5, r * .3, r * .22);
  if (t.tk === 'flame') { g.fillStyle = '#ff9c5b'; for (let i = 0; i < 6; i++) ell(g, x + Math.cos(i * 1.7 + t.seed) * r * .6 + sw, cy + Math.sin(i * 2.1) * r * .4, 5, 4); }
}
function lamp(m, x, y, r = 170) {
  m.lights.push({ x, y: y - 58, r, c: '255,222,150', a: 1, lamp: 1 });
  solid(m, x - 3, y - 3, 6, 6);
  return addObj(m, { kind: 'lamp', x, y, sy: y, bx: x - 20, by: y - 80, bw: 40, bh: 90, draw(g) {
    g.fillStyle = 'rgba(0,0,0,.2)'; ell(g, x + 14, y + 4, 16, 4);
    g.fillStyle = '#4a4f55'; g.fillRect(x - 2, y - 60, 4, 60); g.fillRect(x - 2, y - 62, 18, 4);
    g.fillStyle = ENV.night > .2 ? '#fff4c8' : '#d9d9d9'; rr(g, x + 8, y - 62, 14, 7, 3); g.fill();
  } });
}
function bench(m, x, y, w = 60) {
  solid(m, x, y - 8, w, 12);
  addObj(m, { kind: 'p', sy: y + 4, bx: x, by: y - 30, bw: w, bh: 40, draw(g) {
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 4, y + 2, w, 6);
    g.fillStyle = '#8a5f3e'; g.fillRect(x, y - 10, w, 8); g.fillStyle = '#a8774f'; g.fillRect(x, y - 18, w, 6);
    g.fillStyle = '#555'; g.fillRect(x + 4, y - 2, 4, 6); g.fillRect(x + w - 8, y - 2, 4, 6);
  } });
}
function box(m, x, y, w, h, H, top, front, o = {}) { // generic oblique box
  if (!o.nosolid) solid(m, x, y, w, h);
  return addObj(m, Object.assign({ kind: 'box', sy: y + h, bx: x, by: y - H, bw: w + 20, bh: h + H + 10, draw(g) {
    if (!o.noshadow) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 4, y + h - 2, w + H * ENV.sx * .6, 6); }
    g.fillStyle = front; g.fillRect(x, y + h - H, w, H);
    g.fillStyle = top; g.fillRect(x, y - H, w, h);
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, y - H, w, 2);
    if (o.fn) o.fn(g, x, y, w, h, H);
  } }, o));
}

/* ---------------- CHARACTERS ---------------- */
function drawPerson(g, a) {
  const st = a.st, s = a.scale || 1;
  g.save(); g.translate(a.x, a.y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.28)'; ell(g, 0, 0, 11, 4.2);
  const mv = a.moving ? 1 : 0, ph = a.phase || 0, sw = Math.sin(ph) * mv;
  const bob = -Math.abs(Math.sin(ph)) * 1.8 * mv;
  const d = a.dir || 0;
  g.translate(0, bob);
  const skin = st.skin, bot = st.bottom, top = st.top;
  const legC = st.skirt ? skin : bot;
  if (a.sit) { g.translate(0, 8); }
  else if (d === 0 || d === 3) {
    const l1 = Math.max(0, sw) * 3, l2 = Math.max(0, -sw) * 3;
    g.fillStyle = legC; g.fillRect(-6, -17, 5, 15 - l1); g.fillRect(1, -17, 5, 15 - l2);
    if (st.skirt) { g.fillStyle = '#f4f4f4'; g.fillRect(-6, -8 - l1, 5, 5); g.fillRect(1, -8 - l2, 5, 5); }
    g.fillStyle = '#2b2622'; g.fillRect(-6.5, -3 - l1, 6, 3); g.fillRect(.5, -3 - l2, 6, 3);
  } else {
    const k = d === 1 ? -1 : 1;
    g.fillStyle = legC; g.save(); g.translate(0, -17); g.rotate(sw * .5); g.fillRect(-2.5, 0, 5, 15); g.fillStyle = '#2b2622'; g.fillRect(-2.5 + k, 13, 6, 3); g.restore();
    g.fillStyle = shade(legC, -.15); g.save(); g.translate(0, -17); g.rotate(-sw * .5); g.fillRect(-2.5, 0, 5, 15); g.fillStyle = '#2b2622'; g.fillRect(-2.5 + k, 13, 6, 3); g.restore();
  }
  if (st.skirt) { g.fillStyle = bot; g.beginPath(); g.moveTo(-9, -24); g.lineTo(9, -24); g.lineTo(11, -14); g.lineTo(-11, -14); g.closePath(); g.fill(); }
  else { g.fillStyle = bot; g.fillRect(-8, -24, 16, 8); }
  // bag behind (front view)
  if (st.bag && d === 0) { g.fillStyle = shade(st.bag, -.2); g.fillRect(-10, -36, 20, 14); }
  // arms
  const armSw = sw * 3;
  g.fillStyle = top;
  if (d === 0 || d === 3) { rr(g, -12.5, -35 + armSw, 4.5, 14, 2); g.fill(); rr(g, 8, -35 - armSw, 4.5, 14, 2); g.fill();
    g.fillStyle = skin; g.fillRect(-12.5, -22 + armSw, 4.5, 3); g.fillRect(8, -22 - armSw, 4.5, 3); }
  // torso
  g.fillStyle = top; rr(g, -9, -37, 18, 15, 5); g.fill();
  g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(-9, -25, 18, 3);
  if (d === 0) {
    if (st.jacket) { g.fillStyle = '#f3f3f0'; g.beginPath(); g.moveTo(-4, -37); g.lineTo(0, -31); g.lineTo(4, -37); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -23); g.stroke(); }
    else { g.strokeStyle = st.tie || '#24345c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -37); g.lineTo(0, -33); g.lineTo(4, -37); g.stroke(); if (st.tie) { g.fillStyle = st.tie; g.fillRect(-1, -33, 2, 6); } }
    if (st.bag) { g.fillStyle = st.bag; g.fillRect(-8, -37, 2.5, 12); g.fillRect(5.5, -37, 2.5, 12); }
    if (st.badge) { g.fillStyle = st.badge; g.fillRect(3, -33, 4, 3); }
  }
  if (d === 1 || d === 2) {
    const k = d === 1 ? 1 : -1;
    if (st.bag) { g.fillStyle = st.bag; rr(g, k * 6 - 5, -37, 10, 15, 3); g.fill(); }
    g.fillStyle = top; g.save(); g.translate(0, -35); g.rotate(-sw * .6); rr(g, -2.5, 0, 5, 13, 2); g.fill(); g.fillStyle = skin; g.fillRect(-2.5, 12, 5, 3); g.restore();
  }
  if (d === 3 && st.bag) { g.fillStyle = st.bag; rr(g, -9, -37, 18, 16, 4); g.fill(); g.fillStyle = shade(st.bag, -.2); g.fillRect(-7, -26, 14, 3); }
  if (a.phone && d !== 3) { g.fillStyle = '#1d1d1f'; g.fillRect(-3, -30, 7, 10); g.fillStyle = ENV.night > .3 ? '#cfefff' : '#7ac1e6'; g.fillRect(-2, -29, 5, 7); }
  // head
  const hy = a.down ? -43 : -46;
  g.fillStyle = skin; g.beginPath(); g.arc(0, hy, 10.5, 0, Math.PI * 2); g.fill();
  drawHair(g, st, d, hy);
  if (d !== 3) {
    const ex = d === 0 ? [-3.8, 3.8] : d === 1 ? [-4.5] : [4.5];
    g.fillStyle = '#231c18'; ex.forEach(e => { g.beginPath(); g.ellipse(e, hy + (a.down ? 2 : 1), 1.4, a.blink ? .3 : 1.9, 0, 0, 7); g.fill(); });
    if (st.glasses) { g.strokeStyle = '#333'; g.lineWidth = 1.1; ex.forEach(e => { g.strokeRect(e - 3, hy - 1, 6, 4.5); }); if (d === 0) { g.beginPath(); g.moveTo(-.8, hy + 1); g.lineTo(.8, hy + 1); g.stroke(); } }
    if (d === 0) { g.fillStyle = 'rgba(255,120,110,.35)'; ell(g, -6.5, hy + 4, 2.4, 1.5); ell(g, 6.5, hy + 4, 2.4, 1.5);
      g.strokeStyle = '#7a4a3a'; g.lineWidth = 1; g.beginPath(); if (a.mood === 'sad') g.arc(0, hy + 8.5, 2.2, Math.PI * 1.15, Math.PI * 1.85); else if (a.mood === 'happy') g.arc(0, hy + 4.5, 2.4, .2, Math.PI - .2); else { g.moveTo(-1.5, hy + 6.5); g.lineTo(1.5, hy + 6.5); } g.stroke(); }
  }
  g.restore();
}
function drawHair(g, st, d, hy) {
  const c = st.hair, hs = st.hs || 'short';
  g.fillStyle = c;
  if (d === 3) { g.beginPath(); g.arc(0, hy, 11, 0, Math.PI * 2); g.fill();
    if (hs === 'pony') { g.fillRect(-2.5, hy + 6, 5, 12); ell(g, 0, hy + 18, 3.5, 3); g.fillStyle = st.tieC || '#e0612f'; g.fillRect(-3, hy + 5, 6, 2.5); }
    if (hs === 'long') { rr(g, -10.5, hy, 21, 20, 6); g.fill(); }
    if (hs === 'bob') { rr(g, -11, hy, 22, 10, 5); g.fill(); }
    return; }
  g.beginPath(); g.arc(0, hy - 1.5, 11, Math.PI * 1.0, Math.PI * 2.0); g.fill();
  if (hs === 'short' || hs === 'spiky' || hs === 'adultM' || hs === 'buzz') {
    if (d === 0) { g.beginPath(); g.moveTo(-11, hy - 1); g.quadraticCurveTo(-5, hy - 6, 0, hy - 3); g.quadraticCurveTo(6, hy - 7, 11, hy - 1); g.lineTo(11, hy - 6); g.lineTo(-11, hy - 6); g.fill(); }
    else { const k = d === 1 ? 1 : -1; g.beginPath(); g.moveTo(k * 11, hy - 4); g.lineTo(k * 11, hy + 5); g.lineTo(k * 5, hy - 2); g.lineTo(-k * 10, hy - 3); g.fill(); }
    if (hs === 'spiky') { for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 3.2 - 2.5, hy - 9); g.lineTo(i * 3.2 + (d === 1 ? -3 : d === 2 ? 3 : 0), hy - 16 + Math.abs(i)); g.lineTo(i * 3.2 + 2.5, hy - 9); g.fill(); } }
    if (hs === 'adultM') { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-9, hy - 9, 3, 3); g.fillRect(6, hy - 9, 3, 3); }
  } else {
    // girls
    if (d === 0) { g.beginPath(); g.moveTo(-11, hy); g.quadraticCurveTo(-4, hy - 8, 3, hy - 4); g.quadraticCurveTo(8, hy - 7, 11, hy); g.lineTo(11, hy - 7); g.lineTo(-11, hy - 7); g.fill();
      if (hs === 'long') { g.fillRect(-12, hy - 2, 4, 18); g.fillRect(8, hy - 2, 4, 18); }
      if (hs === 'bob') { rr(g, -12.5, hy - 3, 5, 13, 2); g.fill(); rr(g, 7.5, hy - 3, 5, 13, 2); g.fill(); }
      if (hs === 'pony') { g.fillRect(-11.5, hy - 2, 3, 7); g.fillRect(8.5, hy - 2, 3, 7); }
      if (hs === 'bun') { ell(g, 0, hy - 12, 5, 4.5); }
    } else {
      const k = d === 1 ? 1 : -1;
      g.beginPath(); g.moveTo(k * 11, hy - 3); g.lineTo(k * 10, hy + 6); g.lineTo(k * 2, hy - 3); g.fill();
      g.beginPath(); g.moveTo(-k * 11, hy - 4); g.lineTo(-k * 11, hy + (hs === 'long' ? 16 : hs === 'bob' ? 9 : 4)); g.lineTo(-k * 4, hy + (hs === 'long' ? 16 : 6)); g.lineTo(-k * 3, hy - 4); g.fill();
      if (hs === 'pony') { g.beginPath(); g.moveTo(-k * 9, hy - 6); g.quadraticCurveTo(-k * 20, hy, -k * 15, hy + 12); g.lineTo(-k * 11, hy + 4); g.fill(); g.fillStyle = st.tieC || '#e0612f'; g.fillRect(-k * 12 - 1.5, hy - 6, 3, 4); }
      if (hs === 'bun') { ell(g, -k * 6, hy - 11, 5, 4.5); }
    }
  }
}
function drawPortrait(cvOut, st, mood) {
  const cv = mk(36, 36), g = cv.getContext('2d'); const w = cv.width, h = cv.height;
  g.clearRect(0, 0, w, h);
  const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, st.pbg || '#ffd8b8'); grd.addColorStop(1, shade(st.pbg || '#ffd8b8', -.25)); g.fillStyle = grd; g.fillRect(0, 0, w, h);
  const k = w / 34; g.save(); g.translate(w / 2, h * .47 + 46 * k); g.scale(k, k);
  drawPerson(g, { x: 0, y: 0, st, dir: 0, mood, scale: 1 });
  g.restore();
  const o = cvOut.getContext('2d'); o.imageSmoothingEnabled = false; o.clearRect(0, 0, cvOut.width, cvOut.height); o.drawImage(cv, 0, 0, cvOut.width, cvOut.height);
}

/* ---------- vehicles ---------- */
function drawCar(g, v) {
  g.save(); g.translate(v.x, v.y); if (v.dir < 0) g.scale(-1, 1);
  if (v.type === 'scooter') {
    g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 0, 4, 22, 5);
    g.fillStyle = '#222'; ell(g, -14, 0, 5, 5); ell(g, 14, 0, 5, 5);
    g.fillStyle = v.color; rr(g, -16, -10, 32, 10, 4); g.fill(); g.fillRect(10, -20, 5, 12);
    g.restore();
    drawPerson(g, { x: v.x - 2 * v.dir, y: v.y - 4, st: v.rider, dir: v.dir > 0 ? 2 : 1, scale: .85, sit: true });
    g.save(); g.translate(v.x, v.y); if (v.dir < 0) g.scale(-1, 1);
    g.fillStyle = v.helmet; g.beginPath(); g.arc(-2, -46, 9, Math.PI, 0); g.fill(); g.fillRect(-11, -47, 18, 4);
    g.restore(); return;
  }
  const L = v.type === 'bus' ? 120 : 70;
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -L / 2 + 6, -4, L, 16, 6); g.fill();
  g.fillStyle = '#1d1d1d'; [-L / 2 + 14, L / 2 - 14].forEach(wx => { g.fillRect(wx - 7, 4, 14, 6); g.fillRect(wx - 7, -26, 14, 5); });
  g.fillStyle = shade(v.color, -.2); rr(g, -L / 2, -22, L, 28, 8); g.fill();
  g.fillStyle = v.color; rr(g, -L / 2, -30, L, 26, 8); g.fill();
  g.fillStyle = shade(v.color, .2);
  if (v.type === 'bus') { rr(g, -L / 2 + 4, -42, L - 8, 24, 5); g.fill(); g.fillStyle = '#2c3d4f'; for (let i = 0; i < 6; i++) g.fillRect(-L / 2 + 8 + i * 18, -40, 14, 8); }
  else { rr(g, -16, -40, 34, 24, 6); g.fill(); g.fillStyle = '#2c3d4f'; g.fillRect(14, -38, 6, 20); g.fillRect(-20, -38, 5, 20); }
  g.fillStyle = ENV.night > .3 ? '#fff6c0' : '#f2f2e0'; g.fillRect(L / 2 - 4, -26, 4, 6); g.fillRect(L / 2 - 4, -12, 4, 6);
  g.fillStyle = '#c0392b'; g.fillRect(-L / 2, -26, 3, 6); g.fillRect(-L / 2, -12, 3, 6);
  g.restore();
}

/* ======================================================
   CAMPUS  (2800 x 2400)
   北：操場、球場、藝術館｜中：至善樓・明德樓（教室）、弘道樓（輔導處）
   南：行政大樓、升旗廣場、校門、青禾路｜西：側門小路、車棚
   東南：老庭園（日式石燈籠）｜校外南側：店家、河濱公園
   ====================================================== */
function buildCampus() {
  const m = newMap('campus', 2800, 2400, { name: '校園' });
  const g = m.ground.getContext('2d');
  // base grass
  g.fillStyle = '#76b257'; g.fillRect(0, 0, m.w, m.h);
  noise(g, 0, 0, m.w, m.h, ['#69a64d', '#84bf64', '#6fab52', '#8fca6e'], 26000, 4, .55);
  // ---- roads ----
  const asphalt = (x, y, w, h) => { g.fillStyle = '#4a4e54'; g.fillRect(x, y, w, h); noise(g, x, y, w, h, ['#3e4247', '#575b61'], w * h / 90, 2, .6); };
  asphalt(0, 0, 160, 2400);               // 側門小路
  asphalt(0, 1950, 2800, 130);            // 青禾路
  tiles(g, 160, 0, 40, 1950, '#c6beaf', '#8d8576', 20);   // sidewalk west
  tiles(g, 160, 1880, 2640, 70, '#c6beaf', '#8d8576', 22); // sidewalk north of road
  tiles(g, 0, 2080, 2800, 44, '#c6beaf', '#8d8576', 22);  // sidewalk south
  g.fillStyle = '#e8c547'; g.fillRect(0, 2012, 2800, 3); g.fillRect(0, 2018, 2800, 3);
  g.fillStyle = '#f2f2f2'; for (let x = 0; x < 2800; x += 70) { g.fillRect(x, 1982, 36, 3); g.fillRect(x, 2050, 36, 3); }
  for (let y = 0; y < 1950; y += 70) g.fillRect(78, y, 3, 36);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let x = 1230; x < 1380; x += 26) g.fillRect(x, 1956, 14, 118); // crosswalk
  g.fillStyle = '#d9473a'; g.fillRect(160, 1946, 2640, 4);
  // ---- campus inner ground: paths ----
  const conc = (x, y, w, h, s = 30) => tiles(g, x, y, w, h, '#d8d1c2', '#a89f8e', s, .3);
  conc(1240, 1520, 120, 360);  // gate path
  conc(1150, 1360, 300, 170);  // 穿堂
  conc(560, 1480, 1480, 44);   // corridor south of 行政大樓
  conc(340, 1060, 1740, 50);   // front of 樸/精
  conc(340, 1300, 1740, 60);   // north of 行政大樓
  conc(1240, 1060, 120, 300);  // center courtyard path
  conc(1120, 780, 180, 290);   // gap between 樸/精
  conc(280, 780, 1960, 70);    // north path
  conc(2060, 1060, 200, 50);   // to 弘道樓
  conc(2140, 420, 60, 960);    // along 弘道樓
  conc(760, 1600, 160, 70);    // to bike shed
  conc(1700, 1600, 130, 60);   // to 福利社
  conc(2140, 1360, 120, 360); conc(1700, 1700, 560, 40); // east connection
  conc(2200, 420, 400, 50);    // art building front
  // plaza (red brick)
  g.fillStyle = '#c4805f'; g.fillRect(900, 1520, 800, 340); noise(g, 900, 1520, 800, 340, ['#b36f51', '#d08f6e'], 5000, 3, .5);
  g.strokeStyle = 'rgba(80,40,25,.25)'; g.lineWidth = 1; g.beginPath();
  for (let y = 1520; y < 1860; y += 14) { g.moveTo(900, y); g.lineTo(1700, y); }
  for (let y = 1520, r = 0; y < 1860; y += 14, r++) for (let x = 900 + (r % 2) * 14; x < 1700; x += 28) { g.moveTo(x, y); g.lineTo(x, y + 14); }
  g.stroke();
  // flag circle garden
  g.fillStyle = '#e9e1d0'; g.beginPath(); g.arc(1300, 1660, 88, 0, 7); g.fill();
  g.fillStyle = '#5fa04a'; g.beginPath(); g.arc(1300, 1660, 74, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const a = rng() * 7, r = R(30, 70); g.fillStyle = ['#f6c344', '#ef7b6b', '#fff', '#c66bd1'][i % 4]; g.fillRect(1300 + Math.cos(a) * r, 1660 + Math.sin(a) * r, 4, 4); }
  // ---- track ----
  g.fillStyle = '#b8513a'; rr(g, 300, 190, 1000, 570, 285); g.fill();
  noise(g, 300, 190, 1000, 570, ['#a84833', '#c75c44'], 6000, 2, .4);
  g.save(); rr(g, 380, 270, 840, 410, 205); g.clip();
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#6eae50' : '#7bbb5b'; g.fillRect(380 + i * 60, 270, 60, 410); }
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.strokeRect(470, 330, 660, 290); g.beginPath(); g.moveTo(800, 330); g.lineTo(800, 620); g.stroke();
  g.beginPath(); g.arc(800, 475, 55, 0, 7); g.stroke(); g.strokeRect(470, 405, 70, 140); g.strokeRect(1060, 405, 70, 140);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6;
  for (let i = 1; i < 6; i++) { const o = i * 13.3; rr(g, 300 + o, 190 + o, 1000 - 2 * o, 570 - 2 * o, 285 - o); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) g.fillRect(700, 190 + i * 13.3, 3, 12);
  // ---- basketball courts ----
  g.fillStyle = '#4f9a72'; g.fillRect(1440, 220, 640, 440);
  [1470, 1780].forEach(cx => {
    g.fillStyle = '#3c78a8'; g.fillRect(cx, 240, 270, 400);
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(cx + 10, 250, 250, 380);
    g.beginPath(); g.moveTo(cx + 10, 440); g.lineTo(cx + 260, 440); g.stroke(); g.beginPath(); g.arc(cx + 135, 440, 34, 0, 7); g.stroke();
    g.fillStyle = '#c8553d'; g.fillRect(cx + 105, 250, 60, 70); g.fillRect(cx + 105, 560, 60, 70);
    g.strokeRect(cx + 105, 250, 60, 70); g.strokeRect(cx + 105, 560, 60, 70);
    g.beginPath(); g.arc(cx + 135, 250, 105, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(cx + 135, 630, 105, Math.PI, 0); g.stroke();
  });
  // ---- 老庭園 ----
  g.fillStyle = '#6a9e4c'; g.fillRect(2240, 1420, 460, 440); noise(g, 2240, 1420, 460, 440, ['#5d9142', '#78ad58'], 3000, 4, .5);
  g.fillStyle = '#d9cfb4'; g.beginPath(); g.moveTo(2260, 1840); g.bezierCurveTo(2350, 1700, 2560, 1780, 2520, 1560); g.lineTo(2550, 1560); g.bezierCurveTo(2600, 1800, 2380, 1740, 2300, 1850); g.fill();
  g.fillStyle = '#3d7fa3'; ell(g, 2450, 1600, 120, 62); g.fillStyle = '#5a9fc4'; ell(g, 2440, 1594, 104, 50);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) ell(g, 2400 + R(-60, 80), 1590 + R(-30, 30), R(8, 18), 2);
  for (let i = 0; i < 7; i++) { g.fillStyle = '#b9b2a2'; ell(g, 2330 + i * 40, 1700 + Math.sin(i) * 20, 13, 8); }
  solid(m, 2340, 1550, 220, 100);
  // ---- south side: shops & park ----
  g.fillStyle = '#cfc7b6'; g.fillRect(160, 2124, 1820, 276);
  g.fillStyle = '#6aa64f'; g.fillRect(1980, 2124, 820, 276); noise(g, 1980, 2124, 820, 276, ['#5e9a44', '#7ab65a'], 3000, 4, .5);
  g.fillStyle = '#d8ccb0'; g.beginPath(); g.moveTo(1990, 2160); g.bezierCurveTo(2200, 2130, 2350, 2230, 2790, 2200); g.lineTo(2790, 2240); g.bezierCurveTo(2350, 2270, 2200, 2170, 1990, 2200); g.fill();
  const rg = g.createLinearGradient(0, 2290, 0, 2400); rg.addColorStop(0, '#4a90bd'); rg.addColorStop(1, '#2f6f9c');
  g.fillStyle = rg; g.fillRect(1980, 2290, 820, 110); g.fillStyle = 'rgba(255,255,255,.3)'; for (let i = 0; i < 40; i++) g.fillRect(1990 + rng() * 800, 2300 + rng() * 90, R(12, 30), 2);
  g.fillStyle = '#b8a98a'; g.fillRect(1980, 2280, 820, 12);
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(2430, 2124, 150, 276); // under-bridge shade
  solid(m, 1980, 2295, 820, 105);
  // ---- map edges ----
  solid(m, -50, -50, 2900, 50); solid(m, -50, 2400, 2900, 50); solid(m, -50, 0, 50, 2400); solid(m, 2800, 0, 50, 2400);

  /* ---------- campus wall ---------- */
  const wall = (x, y, w, h) => box(m, x, y, w, h, 22, '#c9b99c', '#dccdb0', { fn(g2, x2, y2, w2, h2, H2) { g2.fillStyle = '#6b6b6b'; for (let i = x2 + 6; i < x2 + w2; i += 14) g2.fillRect(i, y2 - H2 - 16, 2, 16); g2.fillRect(x2, y2 - H2 - 16, w2, 2); } });
  wall(200, 110, 2540, 14); wall(200, 110, 14, 1460); wall(200, 1690, 14, 190); wall(2726, 110, 14, 1780);
  wall(200, 1866, 1030, 14); wall(1370, 1866, 1370, 14);
  // gate structure
  box(m, 1205, 1848, 30, 34, 90, '#a77452', '#8f6043');
  box(m, 1365, 1848, 30, 34, 90, '#a77452', '#8f6043');
  addObj(m, { kind: 'p', sy: 1882, bx: 1190, by: 1700, bw: 230, bh: 190, draw(g2) {
    g2.fillStyle = '#7a2f22'; g2.fillRect(1200, 1752, 200, 34); g2.fillStyle = '#5c231a'; g2.fillRect(1200, 1786, 200, 6);
    worldLabel('青 禾 高 級 中 學', 1300, 1770, { size: 20, color: '#fff3dc' });
  } });
  // guard booth
  building(m, { x: 1420, y: 1800, w: 70, h: 50, H: 54, simple: 1, wall: '#e8e2d4', roof: '#9a8f80', label: '警衛室', lsz: 12, face(g2, b, x, y, w, H) { g2.fillStyle = '#9cc3d8'; g2.fillRect(x + 10, y + 16, 50, 22); } });

  /* ---------- buildings ---------- */
  const B = {};
  B.pu = building(m, { x: 360, y: 920, w: 760, h: 140, H: 150, label: '至善樓（高二）', lit: 1, doors: [740] });
  B.jing = building(m, { x: 1300, y: 920, w: 760, h: 140, H: 150, label: '明德樓・圖書館', lit: 1, doors: [1680] });
  B.qin = building(m, { x: 2200, y: 640, w: 200, h: 680, H: 130, label: '弘道樓・輔導處', lx: 100, lit: 1, doors: [2300] });
  B.cheng1 = building(m, { x: 600, y: 1360, w: 550, h: 120, H: 120, label: '行政大樓', wall: '#f1ebdf' });
  B.cheng2 = building(m, { x: 1450, y: 1360, w: 550, h: 120, H: 120, label: '學務處・教務處', wall: '#f1ebdf' });
  // 穿堂 roof (non-solid bridge)
  addObj(m, { kind: 'p', sy: 1480, bx: 1140, by: 1220, bw: 330, bh: 270, draw(g2) {
    const top = 1360 - 120;
    g2.fillStyle = '#b9b5ab'; g2.fillRect(1150, top, 300, 70); g2.fillStyle = '#efe9dc'; g2.fillRect(1150, top + 70, 300, 46);
    g2.fillStyle = '#5f6e78'; g2.fillRect(1156, top + 75, 288, 30); g2.fillStyle = '#b4553b'; g2.fillRect(1150, top + 70, 10, 120); g2.fillRect(1440, top + 70, 10, 120);
    g2.fillStyle = '#7a2f22'; rr(g2, 1240, top + 80, 120, 24, 4); g2.fill(); worldLabel('青 禾 穿 堂', 1300, top + 92, { size: 15, color: '#fff6e4' });
  } });
  B.art = building(m, { x: 2220, y: 260, w: 380, h: 160, H: 96, label: '藝術館（美術班）', wall: '#f3e2cf', trim: '#7a8f9b', lit: 1, doors: [2400] });
  B.stage = building(m, { x: 690, y: 770, w: 220, h: 50, H: 46, simple: 1, label: '司令台', lsz: 14, wall: '#d6cbb8', roof: '#8f8678', face(g2, b, x, y, w, H) { g2.fillStyle = '#b4553b'; g2.fillRect(x, y + H - 8, w, 8); } });
  B.shop = building(m, { x: 1820, y: 1560, w: 330, h: 140, H: 76, simple: 1, label: '福利社', wall: '#f5e9d3', roof: '#a2988a', lit: 1, face(g2, b, x, y, w, H) {
    g2.fillStyle = ENV.night > .3 ? '#ffe6a0' : '#a9cde0'; g2.fillRect(x + 20, y + 34, 180, 36); g2.fillStyle = '#e0612f'; g2.fillRect(x + 14, y + 26, 300, 8);
    for (let i = 0; i < 10; i++) { g2.fillStyle = i % 2 ? '#e0612f' : '#fff'; g2.fillRect(x + 14 + i * 30, y + 26, 30, 8); }
    g2.fillStyle = '#3d3a36'; g2.fillRect(x + 220, y + 34, 70, 42);
  } });
  B.shed = null;
  // bike shed (non solid roof)
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
    const bx = 280 + i * 38, by = 1585 + r * 64;
    box(m, bx, by, 8, 30, 10, '#333', '#555', { noshadow: 1, fn(g2, x, y) { g2.strokeStyle = ['#c0392b', '#2c6fb3', '#222', '#e0b030', '#3a9d5d'][(i + r) % 5]; g2.lineWidth = 2.2; g2.beginPath(); g2.arc(x + 4, y - 4, 7, 0, 7); g2.stroke(); g2.beginPath(); g2.arc(x + 4, y + 22, 7, 0, 7); g2.stroke(); g2.beginPath(); g2.moveTo(x + 4, y - 4); g2.lineTo(x + 4, y + 22); g2.stroke(); } });
  }
  addObj(m, { kind: 'p', sy: 1720, bx: 250, by: 1490, bw: 540, bh: 240, overlay: 1, draw(g2) {
    const pin = player && player.map === 'campus' && player.x > 260 && player.x < 760 && player.y > 1550 && player.y < 1720;
    g2.save(); g2.globalAlpha = pin ? .35 : .95;
    g2.fillStyle = '#5b7d8f'; g2.fillRect(260, 1500, 500, 170); g2.fillStyle = '#4b6b7c'; for (let i = 0; i < 10; i++) g2.fillRect(260 + i * 50, 1500, 3, 170);
    g2.fillStyle = '#3e5866'; g2.fillRect(260, 1670, 500, 10);
    g2.restore(); g2.fillStyle = '#666'; [262, 508, 756].forEach(px => g2.fillRect(px - 2, 1670, 5, 50));
    worldLabel('學生車棚', 510, 1530, { size: 15, color: '#fff' });
  } });
  // shops south of road
  const shops = [['早餐店', '#f2b134', 220], ['文具・影印', '#5b8fd1', 470], ['飲料店', '#4fae7a', 720], ['補習班', '#c45b8a', 970], ['書局', '#8a6ad1', 1220], ['便利商店', '#2e9a5f', 1500]];
  shops.forEach(([n, c, x]) => building(m, { x, y: 2150, w: n === '便利商店' ? 300 : 230, h: 170, H: 70, simple: 1, wall: '#efe6d6', roof: '#a7a196', roofDeco: false,
    face(g2, b, X, Y, W, H) { g2.fillStyle = '#d9cfbf'; for (let i = X + 20; i < X + W - 20; i += 46) g2.fillRect(i, Y + 18, 30, 30); },
    roofFn(g2, b, X, T, W, Hh) {
      // storefront facing the road (north edge of the block)
      g2.fillStyle = '#3d3a36'; g2.fillRect(X, T, W, 62);
      g2.fillStyle = ENV.night > .25 ? '#ffe9b0' : '#bcd8e8'; g2.fillRect(X + 10, T + 30, W - 20, 28);
      g2.fillStyle = 'rgba(255,255,255,.35)'; for (let i = X + 16; i < X + W - 16; i += 38) g2.fillRect(i, T + 32, 10, 24);
      for (let i = 0; i < W; i += 20) { g2.fillStyle = i / 20 % 2 ? c : '#fff'; g2.fillRect(X + i, T, Math.min(20, W - i), 12); }
      g2.fillStyle = c; rr(g2, X + W / 2 - 62, T + 10, 124, 22, 5); g2.fill();
      worldLabel(n, X + W / 2, T + 21.5, { size: 15, color: '#fff' });
      g2.fillStyle = '#cfc8bb'; g2.fillRect(X + 20, T + 80, 40, 26); g2.fillRect(X + W - 70, T + 90, 46, 22);
      g2.fillStyle = '#7ea6c4'; ell(g2, X + W / 2, T + 120, 14, 10);
    } }));
  m.lights.push({ x: 1650, y: 2120, r: 260, c: '200,255,220', a: 1, lamp: 1 });
  // bridge over park
  addObj(m, { kind: 'p', sy: 2400, bx: 2420, by: 2000, bw: 180, bh: 420, draw(g2) {
    g2.fillStyle = '#8f8a80'; [2440, 2555].forEach(px => { [2200, 2330].forEach(py => g2.fillRect(px, py - 70, 14, 70)); });
    g2.fillStyle = 'rgba(0,0,0,.25)'; g2.fillRect(2430, 2124, 150, 10);
    g2.fillStyle = '#a7a296'; g2.fillRect(2430, 2050, 150, 300); g2.fillStyle = '#5a5d62'; g2.fillRect(2440, 2050, 130, 300);
    g2.fillStyle = '#d7d2c5'; g2.fillRect(2430, 2050, 8, 300); g2.fillRect(2572, 2050, 8, 300);
    g2.fillStyle = '#fff'; for (let y = 2060; y < 2340; y += 40) g2.fillRect(2503, y, 4, 20);
  } });

  /* ---------- props: hoops, goals, flag, vending, benches, school stone ---------- */
  [[1605, 252], [1605, 628], [1915, 252], [1915, 628]].forEach(([x, y], i) => addObj(m, { kind: 'p', sy: y + (i % 2 ? 30 : 0), bx: x - 30, by: y - 120, bw: 60, bh: 160, draw(g2) {
    const up = i % 2 === 0; const py = up ? y - 14 : y + 30;
    g2.fillStyle = 'rgba(0,0,0,.2)'; ell(g2, x + 14, py + 3, 12, 4);
    g2.fillStyle = '#777'; g2.fillRect(x - 3, py - 90, 6, 90);
    g2.fillStyle = '#fafafa'; g2.fillRect(x - 26, py - 118, 52, 32); g2.strokeStyle = '#d33'; g2.lineWidth = 2; g2.strokeRect(x - 10, py - 108, 20, 14);
    g2.strokeStyle = '#e8622f'; g2.lineWidth = 2.5; g2.beginPath(); g2.ellipse(x, py - 84, 10, 4, 0, 0, 7); g2.stroke();
  } }));
  [[380, 475], [1220, 475]].forEach(([x, y]) => box(m, x - 6, y - 40, 12, 80, 30, '#eee', '#ddd', { fn(g2, X, Y) { g2.strokeStyle = 'rgba(255,255,255,.7)'; g2.lineWidth = 1; for (let i = 0; i < 8; i++) { g2.beginPath(); g2.moveTo(X, Y - 30 + i * 10); g2.lineTo(X + 12, Y - 30 + i * 10); g2.stroke(); } } }));
  // flagpole
  solid(m, 1296, 1656, 8, 8);
  addObj(m, { kind: 'p', sy: 1664, bx: 1260, by: 1400, bw: 160, bh: 280, draw(g2) {
    g2.fillStyle = 'rgba(0,0,0,.2)'; g2.save(); g2.translate(1300, 1662); g2.rotate(-.35); g2.fillRect(0, -2, 170 * ENV.sx * 2, 4); g2.restore();
    g2.fillStyle = '#c9c9c9'; g2.fillRect(1297, 1440, 6, 224); g2.fillStyle = '#f2d061'; ell(g2, 1300, 1440, 5, 5);
    g2.fillStyle = '#c84a3a'; g2.beginPath(); g2.moveTo(1303, 1448);
    for (let i = 0; i <= 10; i++) g2.lineTo(1303 + i * 7, 1448 + Math.sin(ENV.t * 4 - i * .7) * 3 * (i / 10));
    for (let i = 10; i >= 0; i--) g2.lineTo(1303 + i * 7, 1490 + Math.sin(ENV.t * 4 - i * .7) * 3 * (i / 10));
    g2.fill();
  } });
  box(m, 1235, 1555, 130, 30, 34, '#8c8478', '#a59c8e', { fn(g2, x, y, w, h, H) { worldLabel('敦品 勵學', x + w / 2, y + h - H / 2, { size: 16, color: '#fff4d6' }); } });
  const vend = (x, y, c) => { box(m, x, y, 34, 26, 56, shade(c, -.2), c, { fn(g2, X, Y, w, h, H) { g2.fillStyle = ENV.night > .3 ? '#fff6d0' : '#d8eef8'; g2.fillRect(X + 4, Y + h - H + 6, 26, 26); g2.fillStyle = '#222'; g2.fillRect(X + 8, Y + h - 12, 18, 6); } }); m.lights.push({ x: x + 17, y: y + 10, r: 90, c: '210,240,255', a: .9 }); };
  vend(1176, 1180, '#d64545'); vend(1214, 1180, '#3d7fc9'); vend(1870, 1720, '#e0a030');
  [[520, 1200], [860, 1200], [1500, 1200], [1880, 1200], [980, 1580], [1560, 1580], [980, 1800], [1560, 1800], [2300, 1780], [600, 760], [2100, 2200], [2300, 2230]].forEach(([x, y]) => bench(m, x, y));
  // lanterns in garden
  [[2300, 1520], [2600, 1540], [2330, 1810], [2640, 1760]].forEach(([x, y]) => box(m, x - 8, y - 6, 16, 12, 40, '#b8b1a2', '#a39c8d', { fn(g2, X, Y) { g2.fillStyle = '#8f8878'; g2.fillRect(X - 6, Y - 42, 28, 8); g2.fillStyle = ENV.night > .3 ? '#ffd88a' : '#6d675c'; g2.fillRect(X + 3, Y - 32, 10, 9); } }));
  m.lights.push({ x: 2300, y: 1490, r: 80, c: '255,200,120', a: .8 }, { x: 2600, y: 1510, r: 80, c: '255,200,120', a: .8 });
  addObj(m, { kind: 'p', sy: 1440, bx: 2240, by: 1390, bw: 200, bh: 60, draw(g2) { g2.fillStyle = '#6b4d32'; g2.fillRect(2260, 1410, 4, 30); g2.fillRect(2340, 1410, 4, 30); g2.fillStyle = '#efe4c8'; g2.fillRect(2250, 1400, 104, 22); worldLabel('老庭園・舊時代石燈籠', 2302, 1416, { size: 13, color: '#5a3d27' }); } });

  /* ---------- trees ---------- */
  for (let x = 260; x < 2700; x += 120) if (x < 1180 || x > 1420) tree(m, x + R(-10, 10), 160 + R(-6, 6), R(28, 38));
  for (let y = 240; y < 1500; y += 130) tree(m, 250 + R(-6, 6), y, R(28, 36));
  for (let y = 240; y < 1420; y += 140) tree(m, 2680, y, R(28, 36));
  [[1110, 1180], [1420, 1190], [700, 1250], [1960, 1250], [420, 1250], [2080, 1180]].forEach(([x, y]) => tree(m, x, y, R(32, 40), 'flame'));
  [[2290, 1470, 54], [2660, 1650, 58], [2560, 1830, 46], [2300, 1640, 40]].forEach(([x, y, r]) => tree(m, x, y, r, 'banyan'));
  [[960, 1700], [1640, 1700], [960, 1840], [1640, 1840], [1180, 1560], [1420, 1560]].forEach(([x, y]) => tree(m, x, y, 30, 'palm'));
  [[2060, 2170], [2200, 2150], [2700, 2160], [2760, 2260], [2050, 2260]].forEach(([x, y]) => tree(m, x, y, R(30, 40)));
  for (let x = 220; x < 2780; x += 260) tree(m, x, 1912, 22);
  [[2120, 470], [2160, 860], [2680, 520], [1360, 720], [1060, 720]].forEach(([x, y]) => tree(m, x, y, 30));

  /* ---------- lamps ---------- */
  [[1220, 1600], [1380, 1600], [1220, 1760], [1380, 1760], [1220, 1440], [1380, 1440], [560, 1110], [960, 1110], [1600, 1110], [2000, 1110], [1240, 1290], [1360, 1290],
   [1110, 840], [1310, 840], [700, 850], [1900, 850], [2180, 1000], [2180, 1350], [700, 1530], [1900, 1530], [800, 1700], [300, 1905], [800, 1905], [1100, 1905], [1500, 1905], [1900, 1905], [2300, 1905], [2700, 1905],
   [2050, 2215], [2300, 2190], [2650, 2215], [2400, 1700], [1760, 1740], [2240, 460]].forEach(([x, y]) => lamp(m, x, y));

  /* ---------- doors ---------- */
  m.doors.push({ x: 720, y: 1056, w: 40, h: 26, to: 'classroom', tx: 980, ty: 690, label: '高二3班' });
  m.doors.push({ x: 2280, y: 1316, w: 40, h: 26, to: 'counsel', tx: 400, ty: 520, label: '輔導處' });
  m.doors.push({ x: 1660, y: 1056, w: 40, h: 26, to: 'library', tx: 500, ty: 630, label: '圖書館' });
  m.doors.push({ x: 2380, y: 416, w: 40, h: 26, to: 'art', tx: 500, ty: 600, label: '美術教室' });

  /* ---------- NPC zones ---------- */
  m.zones = {
    plaza: [920, 1540, 760, 300], court: [1460, 250, 600, 380], track: [400, 290, 800, 370], yard: [380, 1110, 1700, 180],
    north: [300, 790, 1900, 50], shed: [260, 1720, 600, 120], street: [180, 1890, 2600, 40], south: [200, 2090, 1780, 30], park: [2000, 2140, 760, 120], garden: [2260, 1680, 300, 160]
  };
  return m;
}

/* ======================= INTERIORS ======================= */
function interiorBase(id, w, h, name, floorFn, wallC = '#efe6d5') {
  const m = newMap(id, w, h, { indoor: 1, name });
  const g = m.ground.getContext('2d');
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h);
  floorFn(g, 40, 150, w - 80, h - 190);
  // top wall
  const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, shade(wallC, -.05)); gr.addColorStop(1, wallC);
  g.fillStyle = gr; g.fillRect(40, 0, w - 80, 150);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(40, 144, w - 80, 6);
  g.fillStyle = shade(wallC, -.25); g.fillRect(40, 136, w - 80, 8);
  // side walls
  g.fillStyle = shade(wallC, -.3); g.fillRect(0, 0, 40, h); g.fillRect(w - 40, 0, 40, h);
  g.fillStyle = shade(wallC, -.35); g.fillRect(0, h - 40, w, 40);
  solid(m, 0, 0, w, 150); solid(m, 0, 0, 40, h); solid(m, w - 40, 0, 40, h); solid(m, 0, h - 40, w, 40);
  return { m, g };
}
const woodFloor = (g, x, y, w, h) => { g.fillStyle = '#c69a68'; g.fillRect(x, y, w, h); for (let j = y; j < y + h; j += 22) { g.fillStyle = (j / 22) % 2 ? '#c0935f' : '#cba06f'; g.fillRect(x, j, w, 21); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, j + 21, w, 1); for (let i = x + ((j / 22) % 3) * 70; i < x + w; i += 210) g.fillRect(i, j, 1, 21); } };
const tileFloor = (g, x, y, w, h) => tiles(g, x, y, w, h, '#e4ddd0', '#b9b0a0', 40, .5);
function exitDoor(m, g, x, to, tx, ty) {
  const y = m.h - 40;
  g.fillStyle = '#7a5a3e'; g.fillRect(x - 36, y, 72, 40); g.fillStyle = '#ffe9a8'; g.globalAlpha = .55; g.fillRect(x - 30, y + 2, 60, 36); g.globalAlpha = 1;
  m.solids = m.solids.filter(s => !(s.y === m.h - 40 && s.w === m.w));
  solid(m, 0, y, x - 36, 40); solid(m, x + 36, y, m.w - x - 36, 40);
  m.doors.push({ x: x - 36, y: y + 22, w: 72, h: 30, to, tx, ty, label: '出口' });
}
function deskSet(m, x, y, rot) {
  // desk footprint ~ 56x26 ; chair north of it
  box(m, x - 14, y - 34, 28, 12, 10, '#5d6a77', '#4a5561', { nosolid: 1, noshadow: 1 });
  box(m, x - 28, y - 12, 56, 24, 16, '#d9b27c', '#a77c4a', { fn(g2, X, Y, w, h, H) { g2.fillStyle = '#efe7da'; g2.fillRect(X + 10, Y - H + 4, 18, 13); g2.fillStyle = '#2f3d55'; g2.fillRect(X + 34, Y - H + 6, 12, 9); } });
}
function buildClassroom() {
  const { m, g } = interiorBase('classroom', 1100, 780, '高二3班 教室', woodFloor);
  // blackboard
  g.fillStyle = '#7a5a3e'; g.fillRect(286, 16, 528, 108); g.fillStyle = '#2f5d4a'; g.fillRect(294, 22, 512, 94);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `24px "Kaiti TC","BiauKai",serif`; g.fillText('值日生：陳宇翔', 316, 58); g.fillText('明天 數學小考 ch.4', 316, 96);
  g.fillStyle = '#ffe28a'; g.fillText('★ 晚自習 18:30', 620, 58);
  // clock, bulletin
  g.fillStyle = '#fff'; g.beginPath(); g.arc(900, 64, 30, 0, 7); g.fill(); g.strokeStyle = '#5a4636'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#e8d5b0'; g.fillRect(120, 30, 130, 90); [['#f6c344', 130, 40], ['#ef7b6b', 190, 46], ['#9fd3f2', 140, 80], ['#fff', 196, 84]].forEach(([c, x, y]) => { g.fillStyle = c; g.fillRect(x, y, 44, 30); });
  g.fillStyle = '#7a5a3e'; g.font = `700 13px ${FONT}`; g.fillText('班級公約：互相尊重', 124, 134);
  // windows on top wall right
  [960].forEach(x => { g.fillStyle = '#a9d4ee'; g.fillRect(x, 24, 90, 90); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(x, 24, 90, 90); });
  // teacher desk
  box(m, 480, 176, 140, 34, 30, '#b07c4b', '#8a5f37');
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) deskSet(m, 190 + c * 140, 290 + r * 92);
  exitDoor(m, g, 980, 'campus', 740, 1100);
  // fluorescent lights
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) m.lights.push({ x: 250 + c * 300, y: 300 + r * 250, r: 320, c: '235,245,255', a: 1 });
  m.seat = (c, r) => ({ x: 190 + c * 140, y: 290 + r * 92 - 16 });
  m.zones = { aisle: [120, 240, 860, 420] };
  return m;
}
function buildCounsel() {
  const { m, g } = interiorBase('counsel', 820, 620, '輔導處・晤談室', (g, x, y, w, h) => { g.fillStyle = '#d9cdb8'; g.fillRect(x, y, w, h); g.fillStyle = '#b9a6c9'; rr(g, 180, 250, 460, 260, 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; rr(g, 196, 266, 428, 228, 24); g.fill(); }, '#eee6da');
  g.fillStyle = '#a9d4ee'; g.fillRect(560, 26, 180, 90); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(560, 26, 180, 90);
  g.fillStyle = '#8a6a4c'; g.fillRect(80, 20, 200, 110); for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) { g.fillStyle = ['#e0612f', '#3d8bd9', '#f2b134', '#58a66b', '#9b6bd1'][(i + j) % 5]; g.fillRect(88 + j * 21, 28 + i * 34, 16, 28); }
  g.fillStyle = '#fff8e8'; g.fillRect(330, 34, 180, 76); g.fillStyle = '#7a5a3e'; g.font = `700 17px ${FONT}`; g.fillText('你不需要一個人扛', 344, 66); g.font = `13px ${FONT}`; g.fillText('有任何事，都可以來聊聊', 352, 92);
  box(m, 210, 200, 400, 50, 34, '#7c8fb0', '#5f7192');  // sofa back
  box(m, 300, 340, 220, 70, 20, '#d8b484', '#a98552'); // table
  box(m, 210, 440, 120, 50, 26, '#7c8fb0', '#5f7192'); box(m, 490, 440, 120, 50, 26, '#7c8fb0', '#5f7192');
  [[80, 200], [720, 200], [80, 520]].forEach(([x, y]) => box(m, x, y, 34, 30, 30, '#7a5a3e', '#6a4a30', { fn(g2, X, Y) { g2.fillStyle = '#4f9a43'; ell(g2, X + 17, Y - 40, 26, 20); g2.fillStyle = '#69b357'; ell(g2, X + 10, Y - 46, 14, 10); } }));
  addObj(m, { kind: 'p', sy: 372, bx: 380, by: 300, bw: 60, bh: 60, draw(g2) { g2.fillStyle = '#fff'; g2.fillRect(392, 322, 26, 16); g2.fillStyle = '#9fd3f2'; g2.fillRect(392, 322, 26, 5); g2.fillStyle = '#e8b04a'; ell(g2, 450, 330, 9, 6); } });
  exitDoor(m, g, 410, 'campus', 2300, 1360);
  m.lights.push({ x: 410, y: 320, r: 420, c: '255,240,215', a: 1 });
  m.zones = { room: [120, 260, 560, 280] };
  return m;
}
function buildLibrary() {
  const { m, g } = interiorBase('library', 1000, 720, '明德樓・圖書館', tileFloor, '#e7e0d0');
  g.fillStyle = '#a9d4ee'; [120, 420, 720].forEach(x => { g.fillRect(x, 26, 160, 90); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(x, 26, 160, 90); });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = 110 + c * 290, y = 230 + r * 120;
    box(m, x, y, 200, 26, 70, '#8a6a4c', '#7a5a3e', { fn(g2, X, Y, w, h, H) { for (let s = 0; s < 3; s++) for (let i = 0; i < 18; i++) { g2.fillStyle = ['#c0392b', '#2c6fb3', '#e0b030', '#3a9d5d', '#8e5bb5', '#e67e22'][(i * 7 + s + c) % 6]; g2.fillRect(X + 6 + i * 10.6, Y + h - H + 6 + s * 21, 8, 17); } } });
  }
  [[160, 560], [560, 560]].forEach(([x, y]) => { box(m, x, y, 260, 50, 18, '#d8b484', '#a98552'); });
  exitDoor(m, g, 500, 'campus', 1680, 1100);
  m.lights.push({ x: 300, y: 400, r: 420, c: '240,248,255', a: 1 }, { x: 700, y: 400, r: 420, c: '240,248,255', a: 1 });
  m.zones = { room: [100, 470, 800, 60] };
  return m;
}
function buildArt() {
  const { m, g } = interiorBase('art', 1000, 700, '藝術館・美術教室', (g, x, y, w, h) => { g.fillStyle = '#d6d0c4'; g.fillRect(x, y, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = ['#e0612f', '#3d8bd9', '#f2b134', '#58a66b', '#9b6bd1'][i % 5]; g.globalAlpha = .25; ell(g, x + rng() * w, y + rng() * h, R(3, 9), R(2, 6)); } g.globalAlpha = 1; }, '#f1ebe0');
  [[90, 24, 140, 100, '#f6c344'], [260, 30, 110, 90, '#7ec1e8'], [400, 22, 160, 104, '#ef7b6b'], [600, 30, 100, 90, '#9b6bd1']].forEach(([x, y, w, h, c]) => { g.fillStyle = '#7a5a3e'; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.fillStyle = c; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, x + w * .4, y + h * .5, w * .2, h * .18); });
  g.fillStyle = '#a9d4ee'; g.fillRect(760, 26, 180, 90); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(760, 26, 180, 90);
  const easel = (x, y, c) => box(m, x - 10, y - 6, 20, 12, 6, '#7a5a3e', '#6a4a30', { fn(g2, X, Y) { g2.strokeStyle = '#7a5a3e'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(X + 10, Y - 70); g2.lineTo(X - 6, Y + 6); g2.moveTo(X + 10, Y - 70); g2.lineTo(X + 26, Y + 6); g2.stroke(); g2.fillStyle = '#fffdf5'; g2.fillRect(X - 12, Y - 66, 44, 36); g2.fillStyle = c; g2.globalAlpha = .7; ell(g2, X + 10, Y - 48, 12, 9); g2.globalAlpha = 1; } });
  [[200, 280, '#3d8bd9'], [360, 280, '#e0612f'], [520, 280, '#58a66b'], [680, 280, '#f2b134'], [260, 470, '#9b6bd1'], [440, 470, '#ef7b6b'], [620, 470, '#3d8bd9']].forEach(a => easel(...a));
  box(m, 820, 220, 100, 50, 40, '#bfc6cc', '#9aa3ab', { fn(g2, X, Y) { g2.fillStyle = '#7fb4d4'; g2.fillRect(X + 20, Y - 36, 60, 22); } });
  box(m, 820, 420, 60, 40, 30, '#eee', '#ddd', { fn(g2, X, Y) { g2.fillStyle = '#f4f1ea'; ell(g2, X + 30, Y - 50, 16, 20); ell(g2, X + 30, Y - 28, 22, 10); } });
  exitDoor(m, g, 500, 'campus', 2400, 460);
  m.lights.push({ x: 300, y: 380, r: 420, c: '255,248,235', a: 1 }, { x: 700, y: 380, r: 420, c: '255,248,235', a: 1 });
  m.zones = { room: [120, 330, 760, 100] };
  return m;
}

/* ---------- minimap thumbnail ---------- */
function buildMinimap(m) {
  const k = .08, c = mk(m.w * k | 0, m.h * k | 0), g = c.getContext('2d');
  g.drawImage(m.ground, 0, 0, c.width, c.height);
  m.objs.forEach(o => { if (o.kind === 'bld') { g.fillStyle = '#e9dcc6'; g.fillRect(o.x * k, (o.y - o.H * .3) * k, o.w * k, (o.h + o.H * .3) * k); g.strokeStyle = '#6b5a48'; g.lineWidth = 1; g.strokeRect(o.x * k, (o.y - o.H * .3) * k, o.w * k, (o.h + o.H * .3) * k); } });
  m.mini = c; m.miniK = k;
}

/* ---------------- characters' styles (cast) ---------------- */
const U = { shirt: '#fbfbf7', navy: '#2a3554', jacket: '#2e3d66', skirt: '#2a3554' };
const CAST = {
  yuxiang: { name: '陳宇翔', skin: '#f1c7a5', hair: '#1f1a17', hs: 'short', top: U.shirt, bottom: U.navy, bag: '#3d6fb3', tie: '#24345c', pbg: '#bcd7f2' },
  azhe: { name: '阿哲', skin: '#e2b08a', hair: '#2a1d16', hs: 'spiky', top: U.jacket, jacket: 1, bottom: U.navy, bag: '#c0392b', pbg: '#f5c2b4' },
  zhihao: { name: '志豪', skin: '#dba67f', hair: '#1a1512', hs: 'buzz', top: U.shirt, bottom: U.navy, bag: '#333', tie: '#24345c', pbg: '#d5d5d5' },
  xiaoan: { name: '小安', skin: '#f3d0b3', hair: '#3a2a20', hs: 'short', glasses: 1, top: U.shirt, bottom: U.navy, bag: '#7b8794', tie: '#24345c', pbg: '#cfe0d3' },
  ziqing: { name: '張子晴', skin: '#f4cfb0', hair: '#2b1f19', hs: 'pony', tieC: '#e0612f', top: U.shirt, bottom: U.skirt, skirt: 1, bag: '#e07a9a', tie: '#24345c', pbg: '#f8d0de' },
  jiaying: { name: '林佳穎', skin: '#f6d6bc', hair: '#2a2019', hs: 'bob', top: U.jacket, jacket: 1, bottom: U.skirt, skirt: 1, bag: '#f2b134', pbg: '#fde3b0' },
  yating: { name: '雅婷', skin: '#eec4a2', hair: '#1d1613', hs: 'long', top: U.shirt, bottom: U.skirt, skirt: 1, bag: '#58a66b', tie: '#24345c', pbg: '#cfead6' },
  xinyu: { name: '欣妤', skin: '#e9bb98', hair: '#3a281c', hs: 'bun', top: '#f0f0ea', bottom: '#2a3554', bag: '#3d8bd9', tie: '#24345c', pbg: '#c9dcf6' },
  lin: { name: '林老師（導師）', skin: '#f1c9a8', hair: '#2b211b', hs: 'bob', top: '#c97b5a', bottom: '#4a4a5a', skirt: 1, pbg: '#f1dcc6' },
  chen: { name: '陳老師（輔導老師）', skin: '#e9bd99', hair: '#2d2520', hs: 'adultM', glasses: 1, top: '#6f8fae', bottom: '#3e4452', pbg: '#cfdbe8' },
  huang: { name: '黃老師（輔導老師）', skin: '#f2cdb0', hair: '#4a3326', hs: 'long', top: '#8fb08a', bottom: '#4a4a5a', skirt: 1, pbg: '#dfeedb' },
  guard: { name: '警衛伯伯', skin: '#d9a57d', hair: '#9a9a9a', hs: 'adultM', top: '#4a5f7a', bottom: '#2e3542', badge: '#e8c547', pbg: '#d7dde6' },
  auntie: { name: '福利社阿姨', skin: '#e8b994', hair: '#3a2a20', hs: 'bun', top: '#e07a5a', bottom: '#4a4a5a', pbg: '#f6d2c2' },
  stranger: { name: '陌生男子', skin: '#d2a07a', hair: '#1a1512', hs: 'adultM', top: '#3b3b3b', bottom: '#2a2a33', pbg: '#bbb' },
  pei: { name: '珮珮', skin: '#f4cfb0', hair: '#3a281c', hs: 'long', top: U.shirt, bottom: U.skirt, skirt: 1, bag: '#c06bd1', tie: '#24345c', pbg: '#ecd3f5' },
  kai: { name: '凱文', skin: '#e9bb98', hair: '#1d1613', hs: 'short', top: U.jacket, jacket: 1, bottom: U.navy, bag: '#3aa776', pbg: '#cdebd9' },
  mom: { name: '媽媽', skin: '#f0c6a2', hair: '#2b211b', hs: 'bun', top: '#9a6fb0', bottom: '#3e4452', pbg: '#ead9f2' },
  clerk: { name: '店員', skin: '#efc6a4', hair: '#2a1d16', hs: 'short', top: '#2e9a5f', bottom: '#2a2a33', pbg: '#cfead6' },
};
function randStudent() {
  const girl = rng() < .5, jacket = rng() < .35;
  return { skin: ['#f3d0b3', '#e9bb98', '#d9a57d', '#f1c7a5'][rng() * 4 | 0], hair: ['#1d1613', '#2b1f19', '#3a281c', '#4a3326'][rng() * 4 | 0], hs: girl ? ['pony', 'long', 'bob', 'bun'][rng() * 4 | 0] : ['short', 'spiky', 'buzz'][rng() * 3 | 0], glasses: rng() < .2,
    top: jacket ? U.jacket : U.shirt, jacket, bottom: girl ? U.skirt : U.navy, skirt: girl && rng() < .8, bag: ['#e0612f', '#3d8bd9', '#f2b134', '#58a66b', '#9b6bd1', '#333', '#c0392b'][rng() * 7 | 0], tie: '#24345c' };
}
