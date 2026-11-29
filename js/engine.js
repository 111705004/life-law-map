'use strict';
/* =========================================================
   engine.js — 遊戲迴圈、輸入、角色、鏡頭、光影、HUD、劇情 API
   ========================================================= */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cvs = $('#game'), ctx = cvs.getContext('2d');
const lc = mk(10, 10), lctx = lc.getContext('2d');
let DPR = 1, VW = 0, VH = 0, baseZ = 1, zoomMul = 1, curZ = 1;
/* 像素風：世界先畫在 1/PX 解析度的畫布，再用最近鄰放大 */
const PX = 3, pc = mk(10, 10), pctx = pc.getContext('2d');
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
  cvs.width = VW * DPR | 0; cvs.height = VH * DPR | 0; pc.width = Math.ceil(VW / PX); pc.height = Math.ceil(VH / PX); lc.width = VW / 2 | 0; lc.height = VH / 2 | 0;
  baseZ = Math.max(.7, Math.min(1.45, Math.min(VW / 1050, VH / 700)));
}
addEventListener('resize', resize); resize();

/* ---------- build world ---------- */
buildCampus(); buildClassroom(); buildCounsel(); buildLibrary(); buildArt();
buildMinimap(MAPS.campus);

/* ---------- actors ---------- */
const actors = {}; let player = null, curMap = 'campus';
function makeActor(id, st, map, x, y, o = {}) {
  const a = Object.assign({ id, st, map, x, y, dir: 0, phase: 0, moving: false, speed: 95, tx: null, ty: null, scale: 1, name: st.name || '', blinkT: rng() * 4 }, o);
  actors[id] = a; return a;
}
function removeActor(id) { delete actors[id]; }
const ambient = [];
const AMB_LINES = ['今天午餐吃什麼', '數學考卷發了嗎', '欸你作業借我抄', '社團幾點集合？', '好想放寒假', '學測倒數…', '等一下去福利社？', '你昨天有看那個直播嗎', '這題我不會啦', '下禮拜段考欸', '天氣好冷', '晚自習要帶便當嗎', '欸那是誰', '體育課要跑八百…', '我耳機呢'];
function spawnAmbient(phase) {
  ambient.forEach(a => removeActor(a.id)); ambient.length = 0;
  const m = MAPS.campus, Z = m.zones;
  const plan = phase === 'night' || phase === 'dusk'
    ? { yard: 5, north: 3, street: 4, south: 4, park: 1, shed: 3 }
    : phase === 'morning' ? { plaza: 10, street: 8, shed: 6, yard: 6, north: 3, south: 3 }
      : { plaza: 7, court: 6, track: 6, yard: 10, north: 5, shed: 3, street: 5, south: 4, park: 3, garden: 2 };
  let n = 0;
  for (const z in plan) for (let i = 0; i < plan[z]; i++) {
    const [x, y, w, h] = Z[z]; const a = makeActor('amb' + (n++), randStudent(), 'campus', x + rng() * w, y + rng() * h, { zone: z, speed: R(45, 80), wander: 1, wait: R(0, 4) });
    if (z === 'street' || z === 'south') { a.st = Object.assign(a.st, rng() < .4 ? { top: ['#7a8b99', '#c97b5a', '#5a6e5a', '#333'][rng() * 4 | 0], jacket: 0, bottom: '#3a3a44', skirt: 0, bag: null } : {}); a.scale = rng() < .4 ? 1.1 : 1; }
    if (z === 'track') { a.runner = 1; a.ang = rng() * 6.28; a.speed = R(.25, .4); a.st.top = '#f6e27a'; a.st.jacket = 0; }
    ambient.push(a);
  }
  // basketball players
  if (phase !== 'night' && phase !== 'morning' && phase !== 'dusk') for (let i = 0; i < 4; i++) { const a = makeActor('bb' + i, Object.assign(randStudent(), { top: i < 2 ? '#e8e8e8' : '#3d7fc9', jacket: 0, bag: null }), 'campus', 1500 + rng() * 200, 300 + rng() * 300, { zone: 'court', speed: 120, wander: 1, wait: 0, baller: 1 }); ambient.push(a); }
  // chatter groups
  ambient.filter(a => a.wander && !a.runner && rng() < .25).forEach(a => a.chat = 1);
}
const ball = { x: 1600, y: 400, h: 0, vh: 0, owner: null };

/* ---------- vehicles ---------- */
const cars = [];
(function () {
  const cols = ['#d64545', '#f0f0f0', '#3d7fc9', '#2b2b2b', '#e0a030', '#9aa5b1', '#4e8f5a'];
  for (let i = 0; i < 9; i++) { const lane = i % 2; cars.push({ x: rng() * 2800, y: lane ? 2050 : 1985, dir: lane ? -1 : 1, v: R(150, 230), vmax: 0, type: i === 3 ? 'bus' : i % 3 === 1 ? 'scooter' : 'car', color: cols[i % cols.length], rider: randStudent(), helmet: ['#e0612f', '#fff', '#3d8bd9', '#f2b134'][i % 4] }); }
  for (let i = 0; i < 4; i++) cars.push({ x: i % 2 ? 50 : 110, y: rng() * 1900, vert: 1, dir: i % 2 ? 1 : -1, v: R(120, 180), type: i % 2 ? 'scooter' : 'car', color: cols[(i + 3) % cols.length], rider: randStudent(), helmet: '#fff' });
  cars.forEach(c => c.vmax = c.v);
})();

/* ---------- input ---------- */
const keys = {}; let clickTarget = null;
// 用實體按鍵位置判斷（e.code），中文／注音輸入法開著時也能操作
const keyName = e => (e.code && /^Key[A-Z]$/.test(e.code)) ? e.code.slice(3).toLowerCase() : (e.code === 'Space' ? ' ' : (e.key || '').toLowerCase());
addEventListener('keydown', e => {
  if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const k = keyName(e); keys[k] = 1; if (k !== (e.key || '').toLowerCase()) keys[(e.key || '').toLowerCase()] = 1;
  if (['e', ' ', 'enter'].includes(k)) { if (UI.advance()) e.preventDefault(); else tryInteract(); }
  if (e.key === 'Escape') UI.togglePause();
  if (/^[1-4]$/.test(e.key)) UI.pickKey(+e.key - 1);
  if (k === 'p' || e.key === 'Tab') { e.preventDefault(); UI.togglePhone(); }
  if (k === 'f' && G.obj) { e.preventDefault(); UI.fastTravel(); }
});
addEventListener('keyup', e => { keys[keyName(e)] = 0; keys[(e.key || '').toLowerCase()] = 0; });
cvs.addEventListener('pointerdown', e => {
  if (UI.advance()) return;
  if (!G.free || !player) return;
  const w = screenToWorld(e.clientX, e.clientY); clickTarget = w;
  const near = nearestTalk(w.x, w.y, 40); if (near && dist(near, player) < 90) { clickTarget = null; tryInteract(near); }
});
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- collision ---------- */
function blocked(m, x, y, r = 9) {
  for (const s of m.solids) if (x + r > s.x && x - r < s.x + s.w && y + r * .5 > s.y && y - r * .5 < s.y + s.h) return true;
  return false;
}
function moveActor(a, dx, dy, m) {
  if (!dx && !dy) return;
  if (a.ghost) { a.x += dx; a.y += dy; return; }
  if (!blocked(m, a.x + dx, a.y)) a.x += dx; else a.bump = (a.bump || 0) + 1;
  if (!blocked(m, a.x, a.y + dy)) a.y += dy; else a.bump = (a.bump || 0) + 1;
}
function faceFrom(dx, dy) { return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }

/* ---------- camera ---------- */
const cam = { x: 1300, y: 1700, fx: null, fy: null };
function screenToWorld(sx, sy) { return { x: (sx - VW / 2) / curZ + cam.x, y: (sy - VH / 2) / curZ + cam.y }; }
function worldToScreen(x, y) { return { x: (x - cam.x) * curZ + VW / 2, y: (y - cam.y) * curZ + VH / 2 }; }

/* ---------- time of day ---------- */
const PH = {
  morning: { tint: [255, 214, 160, .12], dark: 0, sx: -.5, sy: .32, sky: 'morning' },
  noon: { tint: null, dark: 0, sx: .18, sy: .18 },
  afternoon: { tint: [255, 196, 120, .14], dark: 0, sx: .55, sy: .3 },
  sunset: { tint: [255, 120, 60, .26], dark: .16, sx: .95, sy: .42 },
  dusk: { tint: [110, 70, 160, .28], dark: .42, sx: .9, sy: .4 },
  night: { tint: [30, 40, 90, .2], dark: .66, sx: .3, sy: .2 },
};
let phase = 'morning', phaseObj = PH.morning, clockStr = '07:38', dayStr = '週一';
function setPhase(p) { phase = p; phaseObj = PH[p]; ENV.sx = phaseObj.sx; ENV.sy = phaseObj.sy; ENV.night = phaseObj.dark; spawnAmbient(p); }

/* ---------- particles (leaves / dust) ---------- */
const parts = []; for (let i = 0; i < 40; i++) parts.push({ x: rng() * 2800, y: rng() * 2400, v: R(14, 30), s: R(.5, 1.4), r: rng() * 6, c: ['#e8a33d', '#d9663b', '#9cc95a', '#f2c14e'][i % 4] });

/* ---------- interaction ---------- */
function nearestTalk(x, y, r) {
  let best = null, bd = r;
  for (const id in actors) { const a = actors[id]; if (a.map !== curMap || a === player || !(a.talk || a.wander)) continue; const d = Math.hypot(a.x - x, a.y - y); if (d < bd) { bd = d; best = a; } }
  return best;
}
const bubbles = [];
function bubble(a, text, t = 2.6) { bubbles.push({ a, text, t, max: t }); }
function tryInteract(target) {
  if (!G.free || !player) return;
  const a = target || nearestTalk(player.x, player.y, 70); if (!a) return;
  a.dir = faceFrom(player.x - a.x, player.y - a.y); a.wait = 3; a.tx = null;
  if (a.talk) { const line = Array.isArray(a.talk) ? a.talk[(a.talkI = ((a.talkI || 0) + 1)) % a.talk.length] : a.talk; bubble(a, line, 3); if (a.onTalk) a.onTalk(); }
  else bubble(a, AMB_LINES[rng() * AMB_LINES.length | 0]);
}

/* =================== UPDATE =================== */
let last = performance.now(), T = 0, flyover = true;
function update(dt) {
  T += dt; ENV.t = T;
  const m = MAPS[curMap];
  // player
  if (player && G.free) {
    let dx = 0, dy = 0;
    if (keys.a || keys.arrowleft) dx--; if (keys.d || keys.arrowright) dx++;
    if (keys.w || keys.arrowup) dy--; if (keys.s || keys.arrowdown) dy++;
    if (dx || dy) clickTarget = null;
    if (!dx && !dy && clickTarget) { const ex = clickTarget.x - player.x, ey = clickTarget.y - player.y, d = Math.hypot(ex, ey); if (d < 6) clickTarget = null; else { dx = ex / d; dy = ey / d; } }
    const L = Math.hypot(dx, dy);
    if (L) {
      const sp = (keys.shift ? 230 : 150) * dt; const bx = player.x, by = player.y;
      moveActor(player, dx / L * sp, dy / L * sp, m); player.dir = faceFrom(dx, dy); player.moving = true; player.phase += dt * (keys.shift ? 16 : 11);
      if (clickTarget && Math.hypot(player.x - bx, player.y - by) < .3) clickTarget = null;
    } else player.moving = false;
    // doors
    for (const d of m.doors) if (player.x > d.x && player.x < d.x + d.w && player.y > d.y - 6 && player.y < d.y + d.h) { if (!G.doorLock) { G.doorLock = 1; travel(d.to, d.tx, d.ty); } break; }
  } else if (player && !player.scripted) player.moving = false;
  // scripted / ambient
  for (const id in actors) {
    const a = actors[id]; if (a === player && G.free) continue;
    if (a.map !== curMap && !a.tx) continue;
    a.blinkT -= dt; a.blink = a.blinkT < 0; if (a.blinkT < -.12) a.blinkT = R(2, 5);
    if (a.runner) { a.ang += a.speed * dt; const x = 800 + Math.cos(a.ang) * 455, y = 475 + Math.sin(a.ang) * 248; a.dir = faceFrom(x - a.x, y - a.y); a.x = x; a.y = y; a.moving = true; a.phase += dt * 14; continue; }
    if (a.tx != null) {
      const ex = a.tx - a.x, ey = a.ty - a.y, d = Math.hypot(ex, ey);
      if (d < 3) { a.tx = null; a.moving = false; if (a.onArrive) { const f = a.onArrive; a.onArrive = null; f(); } if (a.wander) a.wait = R(1.5, 5); }
      else { const sp = Math.min(d, a.speed * dt); const ox = a.x, oy = a.y; moveActor(a, ex / d * sp, ey / d * sp, MAPS[a.map]); a.dir = faceFrom(ex, ey); a.moving = true; a.phase += dt * 10;
        if (a.wander && Math.hypot(a.x - ox, a.y - oy) < sp * .3) { a.stuck = (a.stuck || 0) + dt; if (a.stuck > .6) { a.tx = null; a.stuck = 0; a.wait = R(.5, 2); } } }
    } else if (a.wander) {
      a.moving = false; a.wait -= dt;
      if (a.wait < 0) {
        if (a.chat && rng() < .5) { a.wait = R(3, 7); if (Math.hypot(a.x - cam.x, a.y - cam.y) < 600 && rng() < .5) bubble(a, AMB_LINES[rng() * AMB_LINES.length | 0], 2.4); a.dir = rng() * 4 | 0; }
        else { const [x, y, w, h] = MAPS[a.map].zones[a.zone]; a.tx = x + rng() * w; a.ty = y + rng() * h; }
      }
    }
  }
  // basketball
  const ballers = ambient.filter(a => a.baller);
  if (ballers.length && curMap === 'campus') {
    if (!ball.owner || rng() < .004) ball.owner = ballers[rng() * ballers.length | 0];
    const o = ball.owner; ball.x += (o.x + 8 - ball.x) * .2; ball.y += (o.y - ball.y) * .2;
    ball.vh -= 900 * dt; ball.h += ball.vh * dt; if (ball.h < 0) { ball.h = 0; ball.vh = 260; }
    if (rng() < .003) { o.tx = 1605 + R(-30, 30); o.ty = rng() < .5 ? 300 : 580; }
  }
  // cars
  if (curMap === 'campus') for (const c of cars) {
    let blockedAhead = false;
    const ppl = player ? [player] : [];
    for (const p of ppl) { if (c.vert) { if (Math.abs(p.x - c.x) < 40 && (p.y - c.y) * c.dir > 0 && (p.y - c.y) * c.dir < 110) blockedAhead = true; } else if (Math.abs(p.y - c.y) < 34 && (p.x - c.x) * c.dir > 0 && (p.x - c.x) * c.dir < 130) blockedAhead = true; }
    c.v += ((blockedAhead ? 0 : c.vmax) - c.v) * Math.min(1, dt * (blockedAhead ? 6 : 1.2));
    if (c.vert) { c.y += c.dir * c.v * dt; if (c.y > 2450) c.y = -80; if (c.y < -80) c.y = 2450; }
    else { c.x += c.dir * c.v * dt; if (c.x > 2950) c.x = -150; if (c.x < -150) c.x = 2950; }
  }
  // camera
  const fx = cam.fx != null ? cam.fx : player ? player.x : cam.x, fy = cam.fy != null ? cam.fy : player ? player.y - 20 : cam.y;
  if (flyover) { cam.x = 1400 + Math.cos(T * .05) * 700; cam.y = 1100 + Math.sin(T * .07) * 600; }
  else { cam.x += (fx - cam.x) * Math.min(1, dt * 4); cam.y += (fy - cam.y) * Math.min(1, dt * 4); }
  const tz = baseZ * (MAPS[curMap].indoor ? Math.min(1.25, Math.max(.8, Math.min(VW / MAPS[curMap].w, VH / MAPS[curMap].h) * 1.05) / baseZ * 1.0) : 1) * zoomMul * (flyover ? .8 : 1);
  curZ += (tz - curZ) * Math.min(1, dt * 3);
  const hw = VW / 2 / curZ, hh = VH / 2 / curZ;
  if (m.w > hw * 2) cam.x = Math.max(hw, Math.min(m.w - hw, cam.x)); else cam.x = m.w / 2;
  if (m.h > hh * 2) cam.y = Math.max(hh, Math.min(m.h - hh, cam.y)); else cam.y = m.h / 2;
  // bubbles
  for (let i = bubbles.length - 1; i >= 0; i--) { bubbles[i].t -= dt; if (bubbles[i].t <= 0) bubbles.splice(i, 1); }
  // particles
  for (const p of parts) { p.y += p.v * dt; p.r += dt * 2; if (p.y > 2400) { p.y = -10; p.x = rng() * 2800; } }
}

/* =================== RENDER =================== */
function render() {
  const ctx = pctx, cvs = pc, DPR = 1 / PX; LABELS.length = 0;
  const m = MAPS[curMap];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1c1916'; ctx.fillRect(0, 0, cvs.width, cvs.height);
  const z = curZ * DPR;
  ctx.setTransform(z, 0, 0, z, (-cam.x * curZ + VW / 2) * DPR, (-cam.y * curZ + VH / 2) * DPR);
  const vx = cam.x - VW / 2 / curZ - 200, vy = cam.y - VH / 2 / curZ - 200, vw = VW / curZ + 400, vh = VH / curZ + 400;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(m.ground, 0, 0);
  // objective ground ring
  const wp = G.waypoint();
  if (wp && wp.map === curMap) { const pr = (T * 1.2) % 1; ctx.strokeStyle = `rgba(255,190,60,${1 - pr})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(wp.x, wp.y, 20 + pr * 30, (20 + pr * 30) * .45, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,190,60,.35)'; ell(ctx, wp.x, wp.y, 22, 10); }
  // doors highlight
  m.doors.forEach(d => { ctx.fillStyle = `rgba(255,220,120,${.25 + Math.sin(T * 3) * .1})`; ctx.fillRect(d.x, d.y, d.w, 8); });
  // drawables
  const list = [];
  for (const o of m.objs) { if (o.bx + o.bw < vx || o.bx > vx + vw || o.by + o.bh < vy || o.by > vy + vh) continue; list.push(o); }
  for (const id in actors) { const a = actors[id]; if (a.map === curMap && a.x > vx && a.x < vx + vw && a.y > vy && a.y < vy + vh) { if (G.cineAt && a.wander && Math.hypot(a.x - G.cineAt.x, a.y - G.cineAt.y) < 140) continue; list.push({ sy: a.y, a }); } }
  if (curMap === 'campus') { for (const c of cars) if (c.x > vx - 100 && c.x < vx + vw + 100 && c.y > vy && c.y < vy + vh) list.push({ sy: c.y + 6, c }); if (ambient.some(a => a.baller)) list.push({ sy: ball.y + 1, ball: 1 }); }
  if (wp && wp.map === curMap) list.push({ sy: wp.y + 1, beam: wp });
  list.sort((p, q) => (p.overlay ? 1e9 : p.sy) - (q.overlay ? 1e9 : q.sy));
  for (const o of list) {
    if (o.a) drawPerson(ctx, o.a);
    else if (o.c) drawCar(ctx, o.c);
    else if (o.ball) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(ctx, ball.x, ball.y, 5, 2); ctx.fillStyle = '#e8762f'; ctx.beginPath(); ctx.arc(ball.x, ball.y - 8 - ball.h * .06, 5, 0, 7); ctx.fill(); }
    else if (o.beam) { const b = o.beam, gr = ctx.createLinearGradient(0, b.y - 160, 0, b.y); gr.addColorStop(0, 'rgba(255,190,60,0)'); gr.addColorStop(1, 'rgba(255,190,60,.55)'); ctx.fillStyle = gr; ctx.fillRect(b.x - 14, b.y - 160, 28, 160); ctx.fillStyle = '#ffbe3c'; const by = b.y - 70 + Math.sin(T * 3) * 6; ctx.beginPath(); ctx.moveTo(b.x - 11, by - 12); ctx.lineTo(b.x + 11, by - 12); ctx.lineTo(b.x, by + 4); ctx.fill(); }
    else o.draw(ctx, o);
  }
  // leaves
  if (!m.indoor && phase !== 'night') for (const p of parts) { if (p.x < vx || p.x > vx + vw || p.y < vy || p.y > vy + vh) continue; ctx.save(); ctx.translate(p.x + Math.sin(p.y / 50) * 20, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.globalAlpha = .8; ctx.fillRect(-4 * p.s, -2 * p.s, 8 * p.s, 4 * p.s); ctx.restore(); }
  // interact hint
  const hint = $('#hint');
  if (player && G.free) { const n = nearestTalk(player.x, player.y, 70); if (n) { const s = worldToScreen(n.x, n.y + 10); hint.style.display = 'block'; hint.style.left = s.x + 'px'; hint.style.top = s.y + 'px'; } else hint.style.display = 'none'; } else hint.style.display = 'none';

  /* ---- lighting ---- */
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const P = phaseObj;
  const dark = m.indoor ? (phase === 'night' ? .12 : 0) : P.dark;
  if (P.tint && !m.indoor) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(${P.tint[0]},${P.tint[1]},${P.tint[2]},${P.tint[3] * 2.2})`; ctx.fillRect(0, 0, cvs.width, cvs.height); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(${P.tint[0]},${P.tint[1]},${P.tint[2]},${P.tint[3] * .5})`; ctx.fillRect(0, 0, cvs.width, cvs.height); }
  if (dark > 0) {
    const k = .5; lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lc.width, lc.height);
    lctx.fillStyle = `rgba(8,12,34,${dark})`; lctx.fillRect(0, 0, lc.width, lc.height);
    lctx.globalCompositeOperation = 'destination-out';
    const lights = m.lights.concat(m.winLights, dynLights());
    for (const L of lights) { const s = worldToScreen(L.x, L.y); const r = L.r * curZ; if (s.x < -r || s.x > VW + r || s.y < -r || s.y > VH + r) continue; const gr = lctx.createRadialGradient(s.x * k, s.y * k, 0, s.x * k, s.y * k, r * k); gr.addColorStop(0, `rgba(0,0,0,${L.a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); lctx.fillStyle = gr; lctx.fillRect((s.x - r) * k, (s.y - r) * k, r * 2 * k, r * 2 * k); }
    ctx.drawImage(lc, 0, 0, cvs.width, cvs.height);
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights) { if (!L.lamp && !L.car) continue; const s = worldToScreen(L.x, L.y); const r = L.r * curZ * .7 * DPR; const x = s.x * DPR, y = s.y * DPR; if (x < -r || x > cvs.width + r || y < -r || y > cvs.height + r) continue; const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${L.c},${.22 * dark})`); gr.addColorStop(1, `rgba(${L.c},0)`); ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // vignette
  const vg = ctx.createRadialGradient(cvs.width / 2, cvs.height / 2, cvs.height * .35, cvs.width / 2, cvs.height / 2, cvs.height * .9);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.35 + (G.heart ? .25 + Math.max(0, Math.sin(T * 7)) * .25 : 0)})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, cvs.width, cvs.height);
  if (G.heart) { ctx.fillStyle = `rgba(160,20,30,${Math.max(0, Math.sin(T * 7)) * .12})`; ctx.fillRect(0, 0, cvs.width, cvs.height); }

  drawMinimap(); drawOffArrow(wp);
}
/* 放大像素畫面，再把文字（招牌、名牌、對話泡泡）以清晰的像素字型疊上 */
function blit() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pc, 0, 0, pc.width * PX * DPR, pc.height * PX * DPR);
  const z = curZ * DPR;
  ctx.setTransform(z, 0, 0, z, (-cam.x * curZ + VW / 2) * DPR, (-cam.y * curZ + VH / 2) * DPR);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.globalAlpha = 1 - ENV.night * .35;
  for (const L of LABELS) { ctx.font = `${L.size}px ${FONT}`; ctx.fillStyle = L.color; ctx.fillText(L.text, L.x, L.y); }
  ctx.globalAlpha = 1;
  renderLabels();
}
function renderLabels() {
  // name tags & bubbles — laid out so labels never overlap each other
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const placed = LABELS.map(L => { ctx.font = `${L.size}px ${FONT}`; return { x: L.x, y: L.y, w: ctx.measureText(L.text).width + 8, h: L.size + 6 }; });
  const slot = (x, y, w, h) => {
    let yy = y;
    for (let k = 0; k < 8; k++) {
      const hit = placed.find(r => Math.abs(r.x - x) < (r.w + w) / 2 + 3 && Math.abs(r.y - yy) < (r.h + h) / 2 + 2);
      if (!hit) break; yy = hit.y - (hit.h + h) / 2 - 3;
    }
    placed.push({ x, y: yy, w, h }); return yy;
  };
  const wrap = (text, maxW) => {
    const lines = []; let cur = '';
    for (const ch of text) { if (ctx.measureText(cur + ch).width > maxW && cur) { lines.push(cur); cur = ch; } else cur += ch; }
    if (cur) lines.push(cur); return lines.slice(0, 3);
  };
  const tagList = [];
  for (const id in actors) {
    const a = actors[id]; if (a.map !== curMap || !a.tag || !a.name) continue;
    if (player && a !== player && dist(a, player) > 260 && !a.alwaysTag && !a.quest) continue;
    tagList.push(a);
  }
  tagList.sort((p, q) => (q.quest ? 1 : 0) - (p.quest ? 1 : 0) || q.y - p.y);
  ctx.font = `700 12px ${FONT}`;
  for (const a of tagList) {
    const w = ctx.measureText(a.name).width + 14, y = slot(a.x, a.y - 66 * (a.scale || 1), w, 18); a._tagY = y;
    ctx.fillStyle = a.quest ? 'rgba(224,97,47,.94)' : 'rgba(20,20,24,.75)'; rr(ctx, a.x - w / 2, y - 9, w, 18, 9); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(a.name, a.x, y + .5);
  }
  ctx.font = `600 13px ${FONT}`;
  for (const b of bubbles) {
    if (b.a.map !== curMap) continue;
    const lines = wrap(b.text, 180), lh = 17, w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 22, h = lines.length * lh + 10;
    const base = (b.a.tag && b.a._tagY != null && tagList.includes(b.a) ? b.a._tagY - 9 - 8 : b.a.y - 70 * (b.a.scale || 1)) - h / 2;
    const x = b.a.x, y = slot(x, base, w, h + 8);
    ctx.globalAlpha = Math.max(0, Math.min(1, b.t * 3, (b.max - b.t) * 6));
    ctx.fillStyle = '#fffdf8'; rr(ctx, x - w / 2, y - h / 2, w, h, 12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 5, y + h / 2 - 1); ctx.lineTo(x + 5, y + h / 2 - 1); ctx.lineTo(x, y + h / 2 + 6); ctx.fill();
    ctx.fillStyle = '#2b2622'; lines.forEach((l, i) => ctx.fillText(l, x, y - h / 2 + 5 + lh / 2 + i * lh + .5));
    ctx.globalAlpha = 1;
  }
}
function dynLights() {
  const out = [];
  if (curMap === 'campus') for (const c of cars) if (c.type !== 'scooter' || 1) out.push({ x: c.vert ? c.x : c.x + c.dir * 60, y: c.vert ? c.y + c.dir * 50 : c.y - 14, r: 120, c: '255,240,190', a: .9, car: 1 });
  if (player && player.phone) out.push({ x: player.x, y: player.y - 30, r: 70, c: '190,230,255', a: .7 });
  return out;
}

/* ---------- minimap ---------- */
const mmc = $('#minimap'), mmx = mmc.getContext('2d');
function drawMinimap() {
  const W = mmc.width, H = mmc.height; mmx.clearRect(0, 0, W, H);
  const m = MAPS[curMap]; const show = $('#hud').classList.contains('on');
  if (!show) return;
  mmx.save(); mmx.beginPath(); mmx.arc(W / 2, H / 2, W / 2 - 4, 0, 7); mmx.clip();
  mmx.fillStyle = '#1e2a22'; mmx.fillRect(0, 0, W, H);
  const C = MAPS.campus, k = C.miniK * 2.2;
  const px = curMap === 'campus' && player ? player.x : (G.lastCampusPos || { x: 1300, y: 1700 }).x, py = curMap === 'campus' && player ? player.y : (G.lastCampusPos || { x: 1300, y: 1700 }).y;
  mmx.globalAlpha = .95; mmx.drawImage(C.mini, W / 2 - px * k, H / 2 - py * k, C.mini.width * 2.2, C.mini.height * 2.2); mmx.globalAlpha = 1;
  if (phaseObj.dark > .3) { mmx.fillStyle = `rgba(10,15,40,${phaseObj.dark * .5})`; mmx.fillRect(0, 0, W, H); }
  const toMM = (x, y) => [W / 2 + (x - px) * k, H / 2 + (y - py) * k];
  for (const id in actors) { const a = actors[id]; if (a.map !== 'campus' || !a.quest) continue; const [x, y] = toMM(a.x, a.y); mmx.fillStyle = '#e0612f'; mmx.beginPath(); mmx.arc(x, y, 4, 0, 7); mmx.fill(); }
  const wp = G.waypoint(true);
  if (wp) { let [x, y] = toMM(wp.x, wp.y); const dx = x - W / 2, dy = y - H / 2, d = Math.hypot(dx, dy), rmax = W / 2 - 12; if (d > rmax) { x = W / 2 + dx / d * rmax; y = H / 2 + dy / d * rmax; }
    mmx.fillStyle = '#ffbe3c'; mmx.strokeStyle = '#3a2a00'; mmx.lineWidth = 2; star(mmx, x, y, 8); }
  mmx.restore();
  // player arrow
  mmx.save(); mmx.translate(W / 2, H / 2); const ang = player ? [Math.PI, -Math.PI / 2, Math.PI / 2, 0][player.dir] : 0; mmx.rotate(ang);
  mmx.fillStyle = '#fff'; mmx.strokeStyle = '#000'; mmx.lineWidth = 1.5; mmx.beginPath(); mmx.moveTo(0, -8); mmx.lineTo(6, 7); mmx.lineTo(0, 3); mmx.lineTo(-6, 7); mmx.closePath(); mmx.fill(); mmx.stroke(); mmx.restore();
  mmx.strokeStyle = 'rgba(255,255,255,.85)'; mmx.lineWidth = 4; mmx.beginPath(); mmx.arc(W / 2, H / 2, W / 2 - 4, 0, 7); mmx.stroke();
  mmx.fillStyle = '#fff'; mmx.font = `700 12px ${FONT}`; mmx.textAlign = 'center'; mmx.fillText('N', W / 2, 16);
}
function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.stroke(); g.fill(); }
function drawOffArrow(wp) {
  const el = $('#offArrow');
  if (!wp || wp.map !== curMap || !G.free) { el.style.display = 'none'; return; }
  const s = worldToScreen(wp.x, wp.y - 40), mx = 60;
  if (s.x > mx && s.x < VW - mx && s.y > mx && s.y < VH - mx) { el.style.display = 'none'; return; }
  const cx = VW / 2, cy = VH / 2, dx = s.x - cx, dy = s.y - cy, k = Math.min((VW / 2 - mx) / Math.abs(dx || 1), (VH / 2 - mx) / Math.abs(dy || 1));
  el.style.display = 'block'; el.style.left = cx + dx * k + 'px'; el.style.top = cy + dy * k + 'px'; el.style.transform = `translate(-50%,-50%) rotate(${Math.atan2(dy, dx)}rad)`;
}

/* ---------- map travel ---------- */
async function travel(to, x, y, dir = 3) {
  G.free = false; await UI.fade(1);
  if (curMap === 'campus' && player) G.lastCampusPos = { x: player.x, y: player.y };
  curMap = to; if (player) { player.map = to; player.x = x; player.y = y; player.dir = dir; }
  cam.x = x; cam.y = y; clickTarget = null;
  $('#placeName').textContent = MAPS[to].name; $('#placeName').classList.remove('show'); void $('#placeName').offsetWidth; $('#placeName').classList.add('show');
  await UI.fade(0); G.doorLock = 0; if (!G.locked) G.free = true;
}

/* ---------- main loop ---------- */
function frame(now) {
  if (typeof G === 'undefined' || typeof UI === 'undefined') { last = now; return requestAnimationFrame(frame); } // 等其他腳本載入完
  const dt = Math.min(window.DTCAP || .05, (now - last) / 1000); last = now;
  try { update(dt); render(); blit(); UI.tick(dt); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
setPhase('afternoon');
requestAnimationFrame(frame);
