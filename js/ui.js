'use strict';
/* =========================================================
   ui.js — 對話、選項、手機、過場、卡片、結局；劇情 API（G）
   ========================================================= */
class Abort extends Error { }
const UI = {};
const sleepRaw = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* ---------- sound ---------- */
let AC = null, soundOn = true;
function tone(f, d = .18, type = 'sine', v = .06, w = 0) {
  if (!soundOn) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const t = AC.currentTime + w, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .05);
}
const SFX = {
  bell() { [659.3, 523.3, 587.3, 392, 392, 587.3, 659.3, 523.3].forEach((f, i) => tone(f, 1.2, 'sine', .07, i * .55)); },
  msg() { tone(988, .1, 'triangle', .05); tone(1318, .12, 'sine', .04, .07); },
  send() { tone(660, .08, 'sine', .05); tone(990, .12, 'sine', .05, .05); },
  sys() { tone(440, .25, 'sine', .04); },
  tick() { tone(1700, .02, 'square', .008); },
  choose() { tone(520, .08, 'triangle', .05); tone(780, .12, 'triangle', .05, .06); },
  card() { tone(300, .15, 'triangle', .05); tone(600, .2, 'triangle', .05, .1); tone(900, .3, 'sine', .04, .2); },
  title() { tone(196, 1.4, 'sine', .06); tone(294, 1.4, 'sine', .04, .1); tone(392, 1.6, 'sine', .03, .25); },
  done() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .4, 'triangle', .05, i * .1)); },
  heart() { tone(70, .15, 'sine', .14); tone(60, .18, 'sine', .12, .2); },
  timer() { tone(880, .05, 'square', .02); },
};
$('#soundBtn').onclick = () => { soundOn = !soundOn; $('#soundBtn').textContent = soundOn ? '🔊' : '🔇'; };

/* ---------- phone contacts not in CAST ---------- */
const PEOPLE = {
  leo: { n: 'Leo', c: '#5b6bd1' }, star: { n: '星星✨', c: '#d1609b' }, mom: { n: '媽媽', c: '#e0a030' }, unknown: { n: '陌生帳號', c: '#555' },
  pei: { n: '珮珮', c: '#c06bd1' }, kai: { n: '凱文', c: '#3aa776' }, yt: { n: '雅婷', c: '#58a66b' },
};
const pinfo = k => PEOPLE[k] || (CAST[k] ? { n: CAST[k].name.replace(/（.*）/, ''), c: CAST[k].pbg ? shade(CAST[k].pbg, -.45) : '#888' } : { n: k, c: '#888' });

/* ================= G : story API ================= */
const G = {
  free: false, locked: false, flags: {}, log: [], cards: [], obj: null, heart: false, doorLock: 0, pend: new Set(), me: 'yuxiang', story: null,
  waypoint(mini) {
    const o = G.obj; if (!o) return null;
    if (mini) { if (o.map === 'campus') return o; const d = MAPS.campus.doors.find(d => d.to === o.map); return d ? { map: 'campus', x: d.x + d.w / 2, y: d.y + 10 } : null; }
    if (o.map === curMap) return o;
    const d = MAPS[curMap].doors.find(d => d.to === o.map) || MAPS[curMap].doors.find(d => d.to === 'campus');
    return d ? { map: curMap, x: d.x + d.w / 2, y: d.y + 12 } : null;
  },
};
function waitFor(executor) {
  return new Promise((res, rej) => { const e = { rej }; G.pend.add(e); executor(v => { G.pend.delete(e); res(v); }); });
}
G.abortAll = () => { G.pend.forEach(e => e.rej(new Abort())); G.pend.clear(); };
G.wait = ms => waitFor(r => setTimeout(r, ms));
G.lock = v => { G.locked = v; G.free = !v; if (v && player) player.moving = false; };

/* ---------- dialogue ---------- */
const dlg = $('#dlg'), dText = $('#dlgText'), dName = $('#dlgName'), dPort = $('#dlgPort');
let typing = null, dlgResolve = null;

UI.advance = () => {
  if ($('#titlecard').classList.contains('show') && UI._titleSkip) { UI._titleSkip(); return true; }
  if (typing) { typing.finish(); return true; }
  if (dlgResolve) { const r = dlgResolve; dlgResolve = null; r(); return true; }
  return false;
};
let TEXT_SPEED = +(localStorage.getItem('lm_speed') || 1);
function typeText(el, text, speed = 26) {
  speed = speed / TEXT_SPEED; if (TEXT_SPEED >= 9) { el.innerHTML = esc(text).replace(/\n/g, '<br>'); return Promise.resolve(); }
  return new Promise(res => {
    let i = 0, done = false; el.innerHTML = '';
    const fin = () => { if (done) return; done = true; el.innerHTML = esc(text).replace(/\n/g, '<br>'); typing = null; res(); };
    typing = { finish: fin };
    const step = () => { if (done) return; i++; el.innerHTML = esc(text.slice(0, i)).replace(/\n/g, '<br>') + '<span class="caret"></span>'; if (i % 3 === 0) SFX.tick(); if (i >= text.length) return fin(); setTimeout(step, /[，。！？…\n]/.test(text[i - 1]) ? speed * 5 : speed); };
    step();
  });
}
G.say = async (who, text, o = {}) => {
  G.lock(true);
  const isN = who === 'narr', isT = who === 'think';
  dlg.className = 'show' + (isN ? ' narr' : isT ? ' think' : '');
  if (!isN && !isT) {
    const st = CAST[who] || (actors[who] && actors[who].st); dName.textContent = o.name || (st ? st.name : who); dPort.style.display = 'block';
    if (st) drawPortrait(dPort, st, o.mood); const a = actors[who]; if (a && a.map === curMap) { if (player && a !== player) { a.dir = faceFrom(player.x - a.x, player.y - a.y); } if (o.mood) a.mood = o.mood; }
  } else { dName.textContent = isN ? '' : (CAST[G.me] ? CAST[G.me].name + '（心裡想）' : '心裡想'); dPort.style.display = isT ? 'block' : 'none'; if (isT) drawPortrait(dPort, CAST[G.me], o.mood); }
  $('#dlgNext').style.opacity = 0;
  await waitFor(async r => { await typeText(dText, text, isN ? 30 : 24); r(); });
  $('#dlgNext').style.opacity = 1;
  if (o.auto) await G.wait(o.auto); else await waitFor(r => { dlgResolve = r; });
  if (!o.keep) dlg.className = '';
};
G.narr = (t, o) => G.say('narr', t, o);
G.think = (t, o) => G.say('think', t, o);

/* ---------- choices ---------- */
let pickFn = null;
UI.pickKey = i => { if (pickFn) pickFn(i); };
G.choose = (prompt, opts, o = {}) => waitFor(async res => {
  G.lock(true);
  const box = $('#choices'); box.innerHTML = '';
  if (prompt) { dlg.className = 'show think'; dName.textContent = o.who || '你要怎麼做？'; dPort.style.display = 'block'; drawPortrait(dPort, CAST[G.me]); dText.innerHTML = esc(prompt).replace(/\n/g, '<br>'); $('#dlgNext').style.opacity = 0; }
  const idx = []; opts.forEach((op, i) => { if (op && op.hide) return; idx.push(i); });
  idx.forEach((i, k) => {
    const op = typeof opts[i] === 'string' ? { t: opts[i] } : opts[i];
    const b = document.createElement('button'); b.className = 'choice' + (op.alt ? ' alt' : ''); b.style.animationDelay = k * .08 + 's';
    b.innerHTML = `<span class="num">${k + 1}</span><span>${esc(op.t)}${op.d ? `<small>${esc(op.d)}</small>` : ''}</span>`;
    b.onclick = () => pick(k); box.appendChild(b);
  });
  box.classList.add('show');
  let timer = null, tleft = o.timer || 0;
  const bar = $('#timerBar');
  if (o.timer) { bar.classList.add('show'); bar.querySelector('i').style.width = '100%'; bar.querySelector('span').textContent = o.timerText || '有人在等你回應……';
    timer = setInterval(() => { tleft -= .1; bar.querySelector('i').style.width = Math.max(0, tleft / o.timer * 100) + '%'; if (Math.abs(tleft % 1) < .05) SFX.timer(); if (tleft <= 0) pick(idx.indexOf(o.def != null ? o.def : idx[idx.length - 1]), true); }, 100); }
  function pick(k, timeout) {
    if (k < 0 || k >= idx.length) return; clearInterval(timer); bar.classList.remove('show'); pickFn = null;
    box.classList.remove('show'); box.innerHTML = ''; dlg.className = ''; SFX.choose();
    const i = idx[k]; const op = typeof opts[i] === 'string' ? { t: opts[i] } : opts[i];
    if (o.log !== false) G.log.push({ q: o.logQ || prompt.split('\n')[0], a: (timeout ? '（時間到）' : '') + op.t });
    res(i);
  }
  pickFn = pick;
});

/* ---------- phone ---------- */
const phone = $('#phone'), phBody = $('#phBody');
let phoneOpen = false;
UI.togglePhone = () => { if (!G.story) return; if (phoneOpen) G.phoneClose(); else { phone.classList.add('show'); phoneOpen = true; } };
G.phone = (title, sub, o = {}) => { $('#phTitle').textContent = title; $('#phSub').textContent = sub || ''; if (!o.keep) phBody.innerHTML = ''; phone.classList.add('show'); phoneOpen = true; if (player) player.phone = 1; };
G.phoneClose = () => { phone.classList.remove('show'); phoneOpen = false; if (player) player.phone = 0; };
function addMsg(m) {
  const el = document.createElement('div');
  if (m.sys) { el.className = 'sys' + (m.alert ? ' alert' : ''); el.textContent = m.sys; SFX.sys(); }
  else {
    const me = m.me !== undefined; const p = me ? null : pinfo(m.f);
    el.className = 'msg' + (me ? ' me' : '');
    const body = m.stk ? `<div class="stk">${m.stk}</div>` : m.img ? `<div class="bb img"><div class="ph">${esc(m.img)}</div></div>` : `<div class="bb">${esc(me ? m.me : m.t)}</div>`;
    el.innerHTML = me ? `<div class="col">${body}<div class="rd">已讀</div></div>` : `<div class="av" style="background:${p.c}">${esc(p.n[0])}</div><div class="col"><div class="nm">${esc(p.n)}</div>${body}</div>`;
    me ? SFX.send() : SFX.msg();
    if (!me && !phoneOpen) toast(`${p.n}：${m.t || m.img || m.stk}`);
  }
  phBody.appendChild(el); phBody.scrollTop = phBody.scrollHeight;
  if (!m.me && !m.sys) { phone.classList.remove('buzz'); void phone.offsetWidth; phone.classList.add('buzz'); }
}
G.msgs = async (list, o = {}) => {
  for (const m of list) {
    if (m.wait) { await G.wait(m.wait); continue; }
    if (m.sys || m.me !== undefined) { await G.wait(m.me !== undefined ? 500 : 450); addMsg(m); continue; }
    const p = pinfo(m.f); const ty = document.createElement('div'); ty.className = 'msg typing'; ty.innerHTML = `<div class="av" style="background:${p.c}">${esc(p.n[0])}</div><div class="bb"><i></i><i></i><i></i></div>`;
    phBody.appendChild(ty); phBody.scrollTop = 1e6;
    try { await G.wait(m.stk || m.img ? 700 : Math.min(1700, 500 + (m.t || '').length * 40) * (o.fast ? .6 : 1)); } finally { ty.remove(); }
    addMsg(m); await G.wait(o.gap || 380);
  }
};
G.me_ = t => waitFor(async r => { await sleepRaw(400); addMsg({ me: t }); r(); });
function toast(t) { const el = $('#toast'); el.innerHTML = `<b>📱</b> ${esc(t)}`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }

/* ---------- objective ---------- */
G.goto = (map, x, y, label, o = {}) => waitFor(res => {
  G.obj = { map, x, y, r: o.r || 46, label }; $('#objText').textContent = label; $('#obj').classList.add('show');
  G.lock(false);
  const chk = () => { if (!G.obj) return; if (player && curMap === map && Math.hypot(player.x - x, player.y - y) < G.obj.r) { G.obj = null; $('#obj').classList.remove('show'); G.lock(true); res(); } else G._chk = requestAnimationFrame(chk); };
  chk();
});
/* 快速前往：直接移動到任務地點（跨地圖時走一般的轉場） */
UI.fastTravel = async () => {
  if (G._ftWait) return; G._ftWait = 1;
  try { for (let i = 0; i < 60 && G._ft; i++) await sleepRaw(50); } finally { G._ftWait = 0; } // 前一次轉場還沒結束就等它
  const o = G.obj; if (!o || !player || G._ft || !G.free) return;
  G._ft = 1; clickTarget = null;
  try {
    if (curMap !== o.map) await travel(o.map, o.x, o.y);
    else { G.free = false; await UI.fade(1); player.x = o.x; player.y = o.y; player.moving = false; cam.x = o.x; cam.y = o.y; await UI.fade(0); if (!G.locked) G.free = true; }
  } finally { G._ft = 0; }
};
$('#objGo').onclick = e => { e.stopPropagation(); UI.fastTravel(); };
G.objective = (label) => { $('#objText').textContent = label; $('#obj').classList.add('show'); };

/* ---------- actors ---------- */
G.place = (id, map, x, y, dir = 0, o = {}) => { const st = CAST[o.st || id] || o.style; const a = actors[id] || makeActor(id, st, map, x, y); Object.assign(a, { map, x, y, dir, tx: null, moving: false, tag: o.tag !== false, quest: !!o.quest, sit: !!o.sit, down: !!o.down, mood: o.mood || null, scale: o.scale || (['lin', 'chen', 'huang', 'guard', 'auntie', 'stranger', 'clerk'].includes(o.st || id) ? 1.12 : 1), talk: o.talk || null, name: o.name || (st && st.name ? st.name.replace(/（.*）/, '') : ''), wander: 0, phone: !!o.phone, ghost: !!o.ghost }); return a; };
G.walk = (id, x, y, o = {}) => { const a = actors[id]; if (!a) return Promise.resolve(); a.tx = x; a.ty = y; a.speed = o.speed || 95; a.ghost = o.ghost != null ? o.ghost : true; a.sit = false; if (o.nowait) return Promise.resolve(); return waitFor(r => { a.onArrive = () => { if (o.dir != null) a.dir = o.dir; r(); }; }); };
G.face = (id, d) => { const a = actors[id]; if (!a) return; a.dir = typeof d === 'number' ? d : faceFrom(actors[d].x - a.x, actors[d].y - a.y); };
G.remove = id => removeActor(id);
G.mood = (id, m) => { if (actors[id]) actors[id].mood = m; };
G.setPlayer = (id, map, x, y, dir = 3) => {
  if (player) { player.isPlayer = 0; }
  const a = G.place(id, map, x, y, dir, { tag: false }); player = a; a.isPlayer = 1; G.me = id; curMap = map; cam.x = x; cam.y = y;
};
G.teleport = async (map, x, y, dir = 3) => { await travel(map, x, y, dir); G.lock(true); };
G.bubble = (id, t, d) => { if (actors[id]) bubble(actors[id], t, d || 2.8); };

/* ---------- camera / cine ---------- */
G.cine = (on, focus, zm = 1.35) => {
  $('#lbTop').classList.toggle('on', !!on); $('#lbBot').classList.toggle('on', !!on); $('#hud').classList.toggle('dim', !!on);
  if (on && focus) { const f = typeof focus === 'string' ? actors[focus] : focus; cam.fx = f.x; cam.fy = f.y - 30 + VH * .17 / (baseZ * zm); zoomMul = zm; G.cineAt = f; }
  if (!on) G.cineAt = null;
  if (!on) { cam.fx = cam.fy = null; zoomMul = 1; }
};
G.focus = (focus, zm) => { const f = typeof focus === 'string' ? actors[focus] : focus; if (zm) zoomMul = zm; cam.fx = f.x; cam.fy = f.y - 30 + VH * .17 / (baseZ * zoomMul); };

/* ---------- time ---------- */
G.setTime = (p, clock, day) => { setPhase(p); clockStr = clock; if (day) dayStr = day; $('#clock').innerHTML = `<b>${clockStr}</b><small>${dayStr}</small>`; };
let cd = null;
G.countdown = (sec, label) => { if (!sec) { cd = null; $('#countdown').classList.remove('show'); return; } cd = { t: sec, label }; $('#countdown').classList.add('show'); };

/* ---------- cinematic cards ---------- */
UI.fade = v => new Promise(r => { $('#fade').classList.toggle('on', !!v); setTimeout(r, 520); });
G.fade = v => waitFor(async r => { await UI.fade(v); r(); });
G.title = (no, name, sub) => waitFor(async res => {
  G.lock(true); const tc = $('#titlecard'); $('#tcNo').textContent = no; $('#tcName').textContent = name; $('#tcSub').textContent = sub || '';
  $('#lbTop').classList.add('on'); $('#lbBot').classList.add('on');
  tc.classList.remove('show'); void tc.offsetWidth; tc.classList.add('show'); SFX.title();
  let done = false; const fin = () => { if (done) return; done = true; UI._titleSkip = null; tc.classList.remove('show'); $('#lbTop').classList.remove('on'); $('#lbBot').classList.remove('on'); setTimeout(res, 300); };
  UI._titleSkip = fin; setTimeout(fin, 4200);
});
G.banner = (t, sub) => waitFor(res => { const b = $('#banner'); b.innerHTML = `<b>${esc(t)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); SFX.done(); setTimeout(res, 2600); });
G.heartbeat = on => { G.heart = on; if (on) { G._hb = setInterval(SFX.heart, 860); } else clearInterval(G._hb); };

/* ---------- 章節筆記（審定的法律與求助說明；依劇情規則挑選） ---------- */
function cardBackHTML(c) {
  return `<div class="kh">${c.kind ? esc(c.kind) : '法律筆記'}・可能性，不是預言</div><h3 class="t">${c.icon} ${esc(c.title)}</h3>
    <div class="aiSay note"><b>📓 為什麼記下這頁</b><span>${esc(c.why)}</span></div>
    ${c.secs.map(s => `<div class="sec ${s.law ? 'law' : ''} ${s.help ? 'helpS' : ''}"><h4>${s.law ? '⚖️ ' : s.help ? '🤝 ' : '• '}${esc(s.h)}${s.law ? '<span class="review ok">✓ 法律成員審定</span>' : ''}</h4><p>${esc(s.p)}</p></div>`).join('')}
    <button class="btn pri wide" id="cardOk">收進筆記本，繼續 →</button>`;
}
G.card = c => waitFor(res => {
  G.lock(true); G.cards.push(c);
  $('#cardFront').innerHTML = `<div class="big">${c.icon}</div><h3>${c.kind ? esc(c.kind) : '法律筆記'}</h3><div>${esc(c.sub || '')}</div><small style="margin-top:14px;opacity:.85">點一下翻開</small>`;
  $('#cardBack').innerHTML = cardBackHTML(c);
  $('#cardOk').onclick = () => { $('#cardWrap').classList.toggle('show', false); res(); };
  const card = $('#card'); card.classList.remove('flip'); $('#cardWrap').classList.add('show'); SFX.card();
  $('#cardFront').onclick = () => card.classList.add('flip');
  setTimeout(() => card.classList.add('flip'), 1100);
});
G.note = ctx => G.card(AI.pickNote(ctx));
G.aiCard = G.note; // backward compatible name

/* ---------- 關鍵時刻：預設選項 → 角色依選擇回應 → 審定回饋（初賽不設自由文字） ---------- */
G.talk = id => waitFor(async res => {
  const S = TALK[id], phoneCh = S.channel === 'phone'; G.lock(true);
  let intent = S.def, lastText = '', rounds = 0, lastWho = S.speakers[0];
  const used = new Set();
  for (let round = 1; round <= S.maxRounds; round++) {
    let h = [...id].reduce((n, c) => n + c.charCodeAt(0), round); const order = S.suggest.map((_, i) => i).filter(i => !used.has(i));
    if (round > 1 && order.length < 2) break; // 沒有新的選項可回，就不再追問
    rounds = round;
    for (let i = order.length - 1; i > 0; i--) { h = (h * 9301 + 49297) % 233280; const j = h % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    const nm = pinfo(lastWho).n;
    const k = await G.choose(round === 1 ? S.ask : `${nm}還在等你回應。這次你要怎麼說？`, order.map(i => ({ t: S.suggest[i].t })), { log: false, who: round === 1 ? '換你回應' : '接著回應' });
    used.add(order[k]);
    const pick = S.suggest[order[k]]; lastText = pick.t; intent = pick.i;
    if (phoneCh) addMsg({ me: pick.t }); else await G.say(G.me, pick.t, { auto: 700 });
    const reps = (S.fallback[intent] || S.fallback[S.def]).map(([who, t]) => ({ who, t }));
    for (const rp of reps) { if (!['narr', 'think', G.me].includes(rp.who)) lastWho = rp.who; if (phoneCh) await G.msgs([{ f: rp.who, t: rp.t }], { fast: true }); else await G.say(rp.who, rp.t); }
    if (!S.final || S.final.includes(intent)) break;
  }
  const good = S.good.includes(intent), [cg, ct] = S.coach[intent] || S.coach[S.def];
  AI.tagCount['t:' + intent] = 1;
  await UI.coach(S, { intent, coach: { good: cg, tip: ct } }, lastText, good);
  G.talkLog.push({ id, title: S.title, text: lastText, intent, good, coach: { good: cg, tip: ct }, rounds });
  G.log.push({ q: S.title, a: `「${lastText}」` });
  res({ intent, i: S.intents[intent].i, text: lastText, good });
});
UI.coach = (S, r, text, good) => waitFor(res => {
  const c = r.coach || {}, box = $('#coach');
  box.innerHTML = `<div class="coachHead"><span>📝 這一步的回饋</span><small>審定文字・示範版本</small></div>
    <p class="said">你選了：「${esc(text)}」</p>
    <div class="intentTag ${good ? 'good' : 'warn'}">${good ? '✓ ' : '💡 '}${esc(S.intents[r.intent].d)}</div>
    <p class="cg">✓ ${esc(c.good || '')}</p><p class="ct">💡 ${esc(c.tip || '')}</p>
    <details><summary>這一幕在練習什麼</summary><p>${esc(S.skill)}</p><ul>${S.rubric.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
    <button class="btn pri wide" id="coachOk">繼續 ▶</button>`;
  box.classList.add('show'); SFX.done();
  $('#coachOk').onclick = () => { box.classList.remove('show'); res(); };
});
UI.safetyPause = kind => waitFor(res => {
  G.heartbeat(false); const box = $('#safety');
  box.innerHTML = `<div class="sfIcon">🫶</div><h3>練習先暫停一下</h3>
    <p>${kind === 'pii' ? '你剛剛好像寫到了真實的個人資料。這個練習不需要真名、學校或電話，已經幫你遮起來了。' : '你剛剛寫的話，聽起來可能是你真實的感受或遭遇。如果是這樣，謝謝你說出來——你不用一個人面對。'}</p>
    ${kind === 'pii' ? '' : `<div class="item"><b>👨‍👩‍👧 找一位信任的大人</b>家長、導師、輔導老師都可以。可以這樣開口：「我想跟你說一件事，我需要幫忙。」</div>
    <div class="item em"><b>🚨 有立即危險時</b>找身邊的大人，或撥打 110；113 保護專線 24 小時。</div>`}
    <p class="note">這個遊戲不是通報管道，不會保存你寫的內容。</p>
    <div class="sfBtns"><button class="btn" id="sfHelp">打開求助資訊</button><button class="btn pri" id="sfGo">${kind === 'pii' ? '好，繼續練習' : '這只是練習，繼續'}</button></div>`;
  box.classList.add('show');
  $('#sfHelp').onclick = () => { box.classList.remove('show'); openHelp(); res(); };
  $('#sfGo').onclick = () => { box.classList.remove('show'); res(); };
});

/* ---------- 心情／壓力儀表 ---------- */
G.meter = (label, v, o = {}) => { G._meter = { label, v, bad: !!o.bad, icon: o.icon || '💗' }; renderMeter(); $('#meter').classList.add('show'); };
G.meterAdd = (d, why) => {
  if (!G._meter) return; const m = G._meter; m.v = Math.max(0, Math.min(100, m.v + d)); renderMeter();
  const f = document.createElement('div'); f.className = 'mfloat ' + ((d > 0) !== m.bad ? 'up' : 'down'); f.textContent = (d > 0 ? '+' : '') + d + (why ? ' ' + why : '');
  $('#meter').appendChild(f); setTimeout(() => f.remove(), 2000);
};
G.meterHide = () => { G._meter = null; $('#meter').classList.remove('show'); };
function renderMeter() {
  const m = G._meter; if (!m) return; const good = m.bad ? 100 - m.v : m.v;
  const face = good > 70 ? '🙂' : good > 40 ? '😐' : good > 20 ? '😟' : '😢';
  $('#meter').innerHTML = `<span class="mi">${m.bad ? m.icon : face}</span><span class="ml">${esc(m.label)}</span><span class="mb"><i style="width:${m.v}%;background:${good > 50 ? '#3fbf7f' : good > 25 ? '#f2b134' : '#e5533d'}"></i></span>`;
}

/* ---------- 前測／後測（只存在這次遊玩中，不上傳） ---------- */
const QUIZ = {
  A: [{ s: '截圖是對方自己給我的，我再轉出去就沒關係。', a: '不同意', e: '私人對話是傳給特定的人看的；就算是別人給你的，未經同意公開，仍可能侵害隱私與人格權。' },
    { s: '只是跟著笑、沒有轉傳，就跟這件事無關。', a: '不同意', e: '沉默或附和可能被當成默許；不按讚、刪掉截圖、私下關心、告訴老師，都是能做的事。' },
    { s: '告訴老師私訊被轉傳，就是在告密。', a: '不同意', e: '求助是讓傷害停下來的方法。老師知道後有義務通報，學校應該依規定處理；你和家長也可以直接向學校申請調查。' }],
  D: [{ s: '一直傳訊息、在校門口等，代表很在乎對方。', a: '不同意', e: '對方說不要之後還反覆聯絡、守候，可能讓對方害怕，甚至構成跟蹤騷擾。' },
    { s: '分手後答應「最後一次見面談清楚」，就能好好結束。', a: '不同意', e: '分手是風險升高的時刻；不要單獨赴約，要談就請大人陪同或約在人多的公開場所。' },
    { s: '被反覆聯絡時，要自己去法院才能申請保護令。', a: '不同意', e: '你不用一個人處理：爸媽或家人可以幫你向法院申請保護令，警察也可以主動申請。' }],
  B: [{ s: '傳照片給喜歡的人，只要對方說會刪掉就沒關係。', a: '不同意', e: '照片傳出去就無法收回；「看完就刪」是常見的保證話術。' },
    { s: '如果已經傳過照片，被威脅時是自己的錯。', a: '不同意', e: '責任在要求與威脅的人身上。任何時候求助都不算太晚。' },
    { s: '被威脅散布照片時，最好自己先處理，不要讓大人知道。', a: '不同意', e: '自己處理常常讓對方得寸進尺；保留證據、找大人與平台協助才是保護自己的方式。' }],
  C: [{ s: '網友說自己幾歲，就可以相信。', a: '不同意', e: '網路上的年齡與身分很容易造假；見面前要有大人知道、在公開場所、帶朋友。' },
    { s: '對方說「不要告訴別人」，代表我們感情很好。', a: '不同意', e: '要求保密、讓你和身邊的人隔開，是重要的警訊。' },
    { s: '已經答應見面，到了現場就不能反悔。', a: '不同意', e: '你永遠可以改變心意——就算已經到現場，也可以轉身離開、找人幫忙。' }],
};
G.quiz = (story, phase) => waitFor(res => {
  G.lock(true); const Q = QUIZ[story], ans = [];
  const box = $('#quiz'); let i = 0;
  const show = () => {
    const q = Q[i];
    box.innerHTML = `<div class="qHead">${phase === 'pre' ? '開始之前：你怎麼想？' : '走完這條線：現在你怎麼想？'}<small>${i + 1} / ${Q.length}・沒有標準答案，只存在這次遊玩中</small></div>
      <p class="qS">「${esc(q.s)}」</p><div class="qBtns">${['同意', '不確定', '不同意'].map(x => `<button class="btn">${x}</button>`).join('')}</div>`;
    $$('#quiz .qBtns .btn').forEach(b => b.onclick = () => { ans.push(b.textContent); SFX.choose(); i++; if (i < Q.length) show(); else { box.classList.remove('show'); (G.quizAns[story] = G.quizAns[story] || {})[phase] = ans; res(); } });
  };
  show(); box.classList.add('show');
});

/* ---------- ending ---------- */
G.end = e => waitFor(async res => {
  await G.quiz(G.story, 'post');
  await G.reminder(G.story);
  G.lock(true); G.obj = null; $('#obj').classList.toggle('show', false); G.phoneClose(); G.countdown(0); G.heartbeat(false);
  const sec = Math.round((performance.now() - G.t0) / 1000);
  const save = JSON.parse(localStorage.getItem('lm2_end') || '{}'); (save[G.story] = save[G.story] || {})[e.id] = 1; localStorage.setItem('lm2_end', JSON.stringify(save));
  const all = STORIES[G.story].endings, locked = all.filter(x => !save[G.story][x.id]);
  const nx = NEXT[G.story], review = AI.review(G.story);
  const said = G.talkLog || [], best = said.find(x => x.good) || said[0];
  const qa = (G.quizAns || {})[G.story] || {}, Q = QUIZ[G.story];
  const sayHTML = said.length ? `<div class="saidBox"><div class="aiHead">💬 你在關鍵時刻的選擇</div>
      ${best ? `<div class="bestLine"><small>${best.good ? '這次最好的一步' : '你的一個選擇'}</small>「${esc(best.text)}」<span>${esc(best.coach ? best.coach.good : '')}</span></div>` : ''}
      <ol>${said.map(x => `<li class="${x.good ? 'g' : 'w'}"><small>${esc(x.title)}</small>「${esc(x.text)}」<em>${x.good ? '✓' : '💡'} ${esc(TALK[x.id].intents[x.intent].d)}</em></li>`).join('')}</ol>
      <p class="note">只顯示在這個畫面，不會被保存或上傳。</p></div>` : '';
  const quizHTML = qa.pre && qa.post ? `<div class="quizBox"><div class="aiHead">🧭 你的想法有沒有改變？</div>${Q.map((q, i) => `<div class="qRow"><p>「${esc(q.s)}」</p><div><span>開始前：<b>${esc(qa.pre[i])}</b></span><span>現在：<b class="${qa.post[i] === q.a ? 'ok' : ''}">${esc(qa.post[i])}</b></span></div><small>${esc(q.e)}</small></div>`).join('')}</div>` : '';
  $('#endBox').innerHTML = `<div class="kh">${esc(STORIES[G.story].title)}・結局 ${Object.keys(save[G.story]).length}/${all.length}</div>
    <h2>${esc(e.title)}</h2><p class="lead">${esc(e.text)}</p>
    ${sayHTML}${quizHTML}
    <details class="caseFold" open><summary>📰 這次的真實案例小卡</summary>${caseCardHTML(G.story, G.lastCase)}</details>
    <div class="aiReview"><div class="aiHead">📋 這條線的回顧</div>
      ${review.map(t => `<p>${esc(t)}</p>`).join('')}
      ${locked.length ? `<p class="hint">💡 ${esc(HINTS[G.story][locked[0].id])}</p>` : '<p class="hint">🏆 這條線的結局你都看過了。</p>'}
      <div class="nextRow"><button class="btn" id="endNext">推薦下一條：${esc(STORIES[nx.k].title)} →</button><small>${esc(nx.why)}</small></div>
      <p class="note">回顧文字為審定模板，依你的選擇挑選；不會保存或上傳。</p></div>
    <div class="endGrid"><div><h4>你的選擇紀錄</h4><ol>${G.log.map(l => `<li><small>${esc(l.q)}</small>${esc(l.a)}</li>`).join('')}</ol></div>
    <div><h4>筆記本（${G.cards.length} 頁）</h4>${G.cards.map(c => `<div class="mini">${c.icon} ${esc(c.title)}</div>`).join('')}
    <h4 style="margin-top:14px">所有結局</h4>${all.map(x => `<div class="mini ${save[G.story][x.id] ? '' : 'lock'}">${save[G.story][x.id] ? '✓ ' + esc(x.t) : '🔒 ？？？'}</div>`).join('')}
    <p class="note">遊玩時間：${Math.floor(sec / 60)} 分 ${sec % 60} 秒</p></div></div>
    <div class="endBtns"><button class="btn pri" id="endRetry">↺ 重玩這條線，試試別的選擇</button><button class="btn" id="endMenu">回主選單</button></div>`;
  $('#end').classList.add('show');
  $('#endRetry').onclick = () => { $('#end').classList.toggle('show', false); startStory(G.story); };
  $('#endNext').onclick = () => { $('#end').classList.toggle('show', false); startStory(nx.k); };
  $('#endMenu').onclick = () => { $('#end').classList.toggle('show', false); toMenu(); };
  res();
});

/* ---------- AI panel ---------- */
UI.openAI = () => { renderAIPanel(); $('#aiPanel').classList.add('show'); $('#scrim').classList.add('show'); };
UI.closeAI = () => { $('#aiPanel').classList.toggle('show', false); if (!$('#help').classList.contains('show')) $('#scrim').classList.toggle('show', false); };
$('#aiBtn').onclick = UI.openAI; $('#aiClose').onclick = UI.closeAI; $('#menuAI').onclick = UI.openAI;

/* ---------- tick ---------- */
UI.tick = dt => {
  const B = document.body.classList; B.toggle('talking', dlg.classList.contains('show') || $('#choices').classList.contains('show')); B.toggle('phoneOn', phoneOpen); B.toggle('cine', $('#lbBot').classList.contains('on'));
  $('#objGo').style.display = G.obj && G.free ? '' : 'none';
  if (G.obj && player) {
    const wp = G.waypoint(); let d = '';
    if (wp && wp.map === curMap) d = Math.round(Math.hypot(player.x - wp.x, player.y - wp.y) / 10) + ' m';
    $('#objDist').textContent = d;
  }
  if (cd) { cd.t = Math.max(0, cd.t - dt); const m = Math.floor(cd.t / 60), s = Math.floor(cd.t % 60); $('#countdown').innerHTML = `${esc(cd.label)}<b>${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</b>`; }
};

/* ---------- pause / help / menu ---------- */
UI.togglePause = () => { if (!G.story) return; $('#pause').classList.toggle('show'); };
$('#pauseResume').onclick = () => $('#pause').classList.remove('show');
$('#pauseQuit').onclick = () => { $('#pause').classList.remove('show'); toMenu(); };
$('#menuBtn').onclick = () => UI.togglePause();
const openHelp = () => { $('#help').classList.add('show'); $('#scrim').classList.add('show'); };
const closeHelp = () => { $('#help').classList.remove('show'); $('#scrim').classList.remove('show'); };
$('#helpBtn').onclick = openHelp; $('#helpClose').onclick = closeHelp; $('#scrim').onclick = () => { closeHelp(); UI.closeAI(); };
$('#exitBtn').onclick = () => { closeHelp(); if (G.story) toMenu(); };
$('#phoneBtn').onclick = () => UI.togglePhone();

function resetWorld() {
  G.abortAll(); cancelAnimationFrame(G._chk);
  for (const id in actors) if (!id.startsWith('amb') && !id.startsWith('bb')) removeActor(id);
  G.obj = null; G.flags = {}; G.log = []; G.cards = []; G.heartbeat(false); G.countdown(0); G.cine(false); G.phoneClose(); phBody.innerHTML = '';
  $('#obj').classList.remove('show'); dlg.className = ''; $('#choices').classList.remove('show'); $('#timerBar').classList.remove('show');
  typing = null; dlgResolve = null; pickFn = null; player = null; AI.tagCount = {}; AI.last = null; AI.lastCard = null; G.talkLog = []; G.quizAns = {}; G.extraCodes = []; G.lastCase = null; G.meterHide(); $('#coach').classList.remove('show'); $('#safety').classList.remove('show'); $('#reminder').classList.remove('show'); $('#quiz').classList.remove('show');
}
function toMenu() {
  resetWorld(); G.story = null; flyover = true; curMap = 'campus'; setPhase('afternoon');
  $('#hud').classList.remove('on'); $('#menu').classList.add('show'); renderMenu();
}
function renderMenu() {
  const save = JSON.parse(localStorage.getItem('lm2_end') || '{}');
  $('#storyList').innerHTML = Object.entries(STORIES).map(([k, s]) => {
    const got = Object.keys(save[k] || {}).length;
    return `<button class="story" data-k="${k}"><canvas width="88" height="88" data-st="${s.hero}"></canvas><div><div class="tg">${esc(s.tag)}</div><b>${esc(s.title)}</b><p>${esc(s.blurb)}</p><small>主角：${esc(CAST[s.hero].name)}・約 ${s.mins} 分鐘・結局 ${got}/${s.endings.length}</small></div></button>`;
  }).join('');
  $$('#storyList canvas').forEach(c => drawPortrait(c, CAST[c.dataset.st]));
  $$('.story').forEach(b => b.onclick = () => startStory(b.dataset.k));
}
async function startStory(k) {
  resetWorld(); $('#menu').classList.remove('show');
  await UI.fade(1);
  flyover = false; G.story = k; AI.checkHealth(); G.t0 = performance.now(); $('#hud').classList.add('on');
  const s = STORIES[k];
  try { await G.quiz(k, 'pre'); await s.run(G); } catch (e) { if (!(e instanceof Abort)) console.error(e); }
}
