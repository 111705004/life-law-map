'use strict';
/* =========================================================
   reminder.js — 個人提醒小卡（Notion：AI × 法律 用途一）
   - 依本次練習的「預設選項」組合一張小卡：練習重點、一項行動、一句口訣、求助入口
   - 素材全部是審定白名單；AI 只能回傳素材代碼（本機後端），失敗或未連線 → 固定規則
   - 小卡在裝置端用 canvas 產生，下載不會上傳任何資料
   - 不是人格測驗、診斷或風險分級；不貼標籤
   ========================================================= */
const REMIND = {
  A: {
    focus: [
      { id: 'A-f-stop', tags: ['stop', 'support', 'deflect', 'question', 'principle', 'empathy'], t: '對方的私人對話，不是可以公開的東西。看到有人轉傳時，可以先停下來，不再傳出去。' },
      { id: 'A-f-impact', tags: ['mock', 'cheer', 'joke', 'minimize', 'attack'], t: '多轉一次截圖，就多一群人看到；被轉傳的人，收也收不回來。' },
      { id: 'A-f-repair', tags: ['honest', 'apologize', 'apology', 'ally', 'invite'], t: '承認自己的部分、尊重對方需要的時間，是修復的開始。' },
      { id: 'A-f-help', tags: ['accompany', 'family', 'tell', 'record'], t: '告訴你信任的老師，學校應該依規定處理；求助不是告密。' },
    ],
    action: [
      { id: 'A-a-nolike', tags: ['mock', 'cheer', 'silent', 'joke'], t: '下次看到別人的私訊截圖：不轉傳、不按讚、把它刪掉。' },
      { id: 'A-a-dm', tags: ['support', 'comfort', 'apologize', 'empathy'], t: '私訊被轉傳的同學一句：「錯的不是你。」' },
      { id: 'A-a-adult', tags: ['accompany', 'family', 'secret', 'minimize', 'tell', 'record'], t: '朋友說出低落的話時，不幫忙保密，陪他找信任的大人。' },
      { id: 'A-a-say', tags: ['stop', 'deflect', 'principle', 'question', 'backdown'], t: '練習一句安全的停止：「這是人家的私訊，刪掉吧。」' },
    ],
    motto: [
      { id: 'A-m-stop', tags: [], t: '先停、再想、找人幫。' },
      { id: 'A-m-repair', tags: ['honest', 'apologize', 'apology'], t: '說實話、不催促、慢慢修。' },
    ],
  },
  D: {
    focus: [
      { id: 'D-f-two', tags: ['chase', 'wait', 'locate'], t: '你覺得是深情，對方可能覺得是害怕。對方說「不要」之後，就停下來。' },
      { id: 'D-f-respect', tags: ['respect'], t: '尊重「不要」，也照顧自己的難過；分手很痛，可以找人聊。' },
      { id: 'D-f-safe', tags: ['refuse', 'tell', 'meet', 'silent'], t: '被反覆聯絡或守候時，說出不願意、保存紀錄、讓大人知道，你不用一個人面對。' },
    ],
    action: [
      { id: 'D-a-record', tags: ['refuse', 'silent'], t: '把訊息和通話紀錄都截圖保存，關掉共享定位。' },
      { id: 'D-a-company', tags: ['tell', 'meet'], t: '分手後不單獨赴約；上下學請朋友或家人陪。' },
      { id: 'D-a-talk', tags: ['chase', 'wait', 'locate', 'respect', 'proxy'], t: '想挽回、很難過的時候，先找朋友或輔導老師聊聊，而不是一直聯絡對方。' },
    ],
    motto: [{ id: 'D-m-1', tags: [], t: '說不要、存紀錄、找人陪。' }],
  },
  B: {
    focus: [
      { id: 'B-f-boundary', tags: ['refuse', 'refuse_clear', 'decline', 'question', 'block'], t: '「不要」不需要理由；越是被催促，越要停下來。' },
      { id: 'B-f-notfault', tags: ['comply', 'delay', 'ignore', 'share'], t: '就算已經傳過，被威脅也不是你的錯；任何時候求助都不晚。' },
      { id: 'B-f-tell', tags: ['tell', 'partial', 'hint', 'seek_help'], t: '讓信任的人知道，旁觀者常常看得更清楚。' },
    ],
    action: [
      { id: 'B-a-save', tags: ['block', 'comply', 'seek_help'], t: '被威脅時：不回應、不再傳、截圖保存，找大人和平台檢舉。' },
      { id: 'B-a-info', tags: ['share', 'deflect'], t: '還不確定對方是誰時，先不給學校、班級和制服照。' },
      { id: 'B-a-tell', tags: ['hide', 'tell', 'partial'], t: '把讓你不舒服的對話，拿給一位信任的人看。' },
    ],
    motto: [{ id: 'B-m-1', tags: [], t: '不要、不傳、找人說。' }],
  },
  C: {
    focus: [
      { id: 'C-f-signals', tags: ['agree', 'share', 'partial'], t: '單獨、保密、催促同時出現，就是該停下來的警訊。' },
      { id: 'C-f-change', tags: ['accept'], t: '就算答應了、到現場了，你永遠可以改變心意離開。' },
      { id: 'C-f-friend', tags: ['ask_parent', 'bring_friend', 'tell', 'question', 'refuse', 'decline'], t: '讓朋友或大人知道，警訊就更容易被看見。' },
    ],
    action: [
      { id: 'C-a-rule', tags: ['ask_parent', 'refuse', 'bring_friend'], t: '跟家人約好：網友邀約一定先說；見面選白天、人多、帶朋友。' },
      { id: 'C-a-info', tags: ['share', 'partial'], t: '先不告訴網友學校和班級。' },
      { id: 'C-a-leave', tags: ['accept', 'agree'], t: '現場覺得不對勁：走到人多、燈亮的地方，打給家人。' },
    ],
    motto: [{ id: 'C-m-1', tags: [], t: '不單獨、不保密、不急著答應。' }],
  },
};
const HELP_LINE = '不必獨自解決：告訴信任的老師，學校應該依規定處理。立即危險撥 110；113 保護專線、1925 安心專線 24 小時；性影像處理中心 02-6605-7373。';

function reminderCodes() { return [...new Set([...(G.talkLog || []).map(x => x.intent), ...(G.extraCodes || [])])]; }
function rulePick(list, codes) {
  return list.map((c, i) => ({ c, i, s: c.tags.reduce((n, t) => n + (codes.includes(t) ? 1 : 0), 0) })).sort((a, b) => b.s - a.s || a.i - b.i)[0].c;
}
async function composeReminder(story) {
  const R = REMIND[story], codes = reminderCodes(), t0 = performance.now();
  let pick = { focus: rulePick(R.focus, codes).id, action: rulePick(R.action, codes).id, motto: rulePick(R.motto, codes).id }, source = 'rules', note = '固定規則組合（未連上模型）';
  const rc0 = rulePickCase(story, codes); let caseId = rc0 ? rc0.id : null, caseSource = 'rules', retrieval = null;
  if (AI.endpoint && AI.status.state === 'ready') {
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
      const r = await fetch(AI.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Access-Code': window.LM_AI_CODE || '' }, body: JSON.stringify({ story, codes }), signal: ctl.signal });
      clearTimeout(to); const j = await r.json().catch(() => ({}));
      const ok = k => R[k].some(x => x.id === j[k]);
      if (r.ok && ok('focus') && ok('action') && ok('motto')) {
        pick = { focus: j.focus, action: j.action, motto: j.motto }; source = 'claude'; note = `Claude 從審定素材中選出代碼（${j.model || ''}），已通過白名單驗證`;
        if (j.case === 'none') { caseId = null; caseSource = 'claude'; }
        else if ((CASES[story] || []).some(c => c.id === j.case)) { caseId = j.case; caseSource = 'claude'; }
        else if (validCaseRecord(j.caseRecord, story, j.case)) { (CASES[story] = CASES[story] || []).push(j.caseRecord); caseId = j.case; caseSource = 'claude'; }
        retrieval = j.retrieval && Array.isArray(j.retrieval.cands) ? j.retrieval : null;
      }
      else note = ({ daily_limit: '今日 AI 用量已達上限', rate_limited: '請求太頻繁', bad_access_code: '通行碼不正確', no_api_key: '後端尚未設定 API 金鑰' }[j.error] || '模型輸出不合格或後端錯誤') + '，已回退固定規則';
    } catch (e) { note = '模型連線失敗或逾時，已回退固定規則'; }
  }
  const get = (k) => R[k].find(x => x.id === pick[k]);
  AI.lastCard = { story, codes, pick, source, note, caseId, caseSource, retrieval, ms: Math.round(performance.now() - t0) };
  G.lastCase = (CASES[story] || []).find(c => c.id === caseId) || null;
  renderAIPanel();
  return { focus: get('focus'), action: get('action'), motto: get('motto'), source, note, case: G.lastCase };
}

/* ---------- 在裝置端畫出像素風小卡（可下載 PNG，不上傳） ---------- */
const CARD_COLORS = { D: ['#ffc8dd', '#b5179e', '#2b2d42'], A: ['#ffd166', '#ef476f', '#26547c'], B: ['#9bf6ff', '#7b2cbf', '#22223b'], C: ['#caffbf', '#f77f00', '#1d3557'] };
function wrapLines(g, text, maxW) { const out = []; let cur = ''; for (const ch of text) { if (g.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ch; } else cur += ch; } if (cur) out.push(cur); return out; }
function pxRect(g, x, y, w, h, fill, border = '#111', b = 6) { g.fillStyle = border; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + b, y + b, w - b * 2, h - b * 2); }
async function drawReminderCard(cv, story, rc) {
  try { await document.fonts.load('24px "Cubic 11"'); } catch (e) { }
  const scratch = mk(cv.width, 2000);
  const h = paintCard(scratch.getContext('2d'), cv.width, 2000, story, rc, true);
  cv.height = h; paintCard(cv.getContext('2d'), cv.width, h, story, rc, false);
}
function paintCard(g, W, H, story, rc, measure) {
  const [bg, accent, ink] = CARD_COLORS[story];
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#111'; g.fillRect(0, 0, W, H);
  g.fillStyle = bg; g.fillRect(8, 8, W - 16, H - 16);
  for (let y = 8; y < H - 8; y += 16) for (let x = 8 + ((y / 16) % 2) * 8; x < W - 8; x += 16) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y, 4, 4); }
  const F = s => `${s}px "Cubic 11", ${FONT}`;
  g.textBaseline = 'top';
  pxRect(g, 28, 28, W - 56, 100, accent);
  g.fillStyle = '#fff'; g.font = F(22); g.fillText('LawMap｜人生法律地圖', 50, 44);
  g.font = F(34); g.fillText(`練習小卡｜${STORIES[story].title}`, 50, 78);
  const pc = mk(40, 40); drawPortrait(pc, CAST[STORIES[story].hero]);
  pxRect(g, W - 168, 148, 130, 130, '#fff'); g.drawImage(pc, W - 162, 154, 118, 118);
  let y = 148;
  const sec = (title, text, size, fill, narrow) => {
    const bw = narrow ? W - 212 : W - 56;
    g.font = F(size); const lines = wrapLines(g, text, bw - 44); const h = 60 + lines.length * (size + 12);
    pxRect(g, 28, y, bw, h, fill);
    g.fillStyle = accent; g.font = F(20); g.fillText(title, 48, y + 18);
    g.fillStyle = ink; g.font = F(size); lines.forEach((l, i) => g.fillText(l, 48, y + 50 + i * (size + 12)));
    y += h + 18;
  };
  sec('▶ 這次練習提醒', rc.focus.t, 30, '#fffdf3', true);
  y = Math.max(y, 296);
  sec('▶ 你可以試的一個行動', rc.action.t, 30, '#fffdf3', false);
  let ms = 48; g.font = F(ms); while (g.measureText(rc.motto.t).width > W - 120 && ms > 24) { ms -= 2; g.font = F(ms); }
  const mw = g.measureText(rc.motto.t).width + 64;
  pxRect(g, (W - mw) / 2, y, mw, 96, ink); g.fillStyle = bg; g.fillText(rc.motto.t, (W - mw) / 2 + 32, y + (96 - ms) / 2); y += 116;
  sec('▶ 求助入口', HELP_LINE, 22, '#e9fff1', false);
  g.fillStyle = ink; g.font = F(17);
  const foot = wrapLines(g, '這張小卡只反映一次虛構練習，不是人格測驗、診斷或風險分級。內容經團隊法律成員審定；實際情況仍依具體事實判斷。', W - 80);
  foot.forEach((l, i) => g.fillText(l, 40, y + i * 26));
  return y + foot.length * 26 + 36;
}
G.reminder = story => waitFor(async res => {
  const rc = await composeReminder(story);
  const box = $('#reminder');
  box.innerHTML = `<div class="rmIn"><div class="rmHead">🎴 你的練習小卡<small>${rc.source === 'claude' ? '由 Claude 從審定素材中挑選' : '依本次選擇以固定規則組合'}・在你的裝置上產生</small></div>
    <canvas id="rmCv" width="720" height="900"></canvas>
    <div class="rmCase"><div class="rmCaseHead">📰 真實案例小卡<small>${rc.source === 'claude' ? '由 Claude 從核准案例清單挑選' : '依本次選擇以固定規則挑選'}</small></div>${caseCardHTML(story, rc.case)}</div>
    <div class="rmBtns"><button class="btn" id="rmDl">⬇ 下載小卡（PNG）</button><button class="btn pri" id="rmOk">看本次回顧 ▶</button></div>
    <p class="note">下載只存在你的裝置，不會上傳任何資料；小卡下載與資料分析是兩件不同的事，本 demo 不收集任何資料。</p></div>`;
  box.classList.add('show');
  await drawReminderCard($('#rmCv'), story, rc);
  $('#rmDl').onclick = () => { const a = document.createElement('a'); a.download = `練習小卡-${STORIES[story].title}.png`; a.href = $('#rmCv').toDataURL('image/png'); a.click(); };
  $('#rmOk').onclick = () => { box.classList.remove('show'); res(rc); };
});
