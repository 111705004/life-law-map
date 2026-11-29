/* =========================================================
   LawMap 人生法律地圖・AI 選材後端（Cloudflare Worker + Claude）

   POST /card  { story: "A"|"B"|"C", codes: ["stop", "honest", ...] }   header: X-Access-Code
            → { focus, action, motto, source: "claude", model }
   GET  /health                                                           header: X-Access-Code
            → { ok, model, hasKey, codeOk }

   依 Notion「AI × 法律如何整合・用途一」：學生完成虛構情境後，AI 依本次「預設選項」的代碼，
   從法律與教育成員審定的素材中，挑出最適合的「練習提醒、一項行動、一句口訣」組成個人小卡。

   公開部署的防護（防止被盜刷費用）
   1. 展示通行碼：請求必須帶正確的 X-Access-Code（ACCESS_CODE，存成 Cloudflare 加密變數）
   2. 來源白名單：只接受 ALLOWED_ORIGINS 裡的網頁（GitHub Pages、本機）
   3. 每個 IP 每分鐘上限（Cloudflare Rate Limiting）＋每日總量上限（KV，DAILY_LIMIT）
   4. 再加上 Anthropic Console 的每月花費上限（在 Console 設定）
   任何一道沒通過，前端就改用固定規則組合小卡，遊戲照樣能玩。

   資料界線
   - 輸入只有選項代碼（白名單驗證），沒有任何自由文字或個資；不保存任何請求內容。
   - Claude 只能回傳素材代碼：JSON Schema 用 enum 限制在該情境的審定素材內；後端與前端各再驗證一次。
   ========================================================= */
import Anthropic from '@anthropic-ai/sdk';
import REMIND from './remind.json';

import { retrieve, publicCase, CASES, DB_VERSION } from './rag.js';
const DEFAULT_MODEL = 'claude-opus-5-5';
const ALL_TAGS = new Set(Object.values(REMIND).flatMap(R => ['focus', 'action', 'motto', 'cases'].flatMap(k => (R[k] || []).flatMap(x => x.tags))));

const SYSTEM = `你是教育遊戲「LawMap｜人生法律地圖・交友篇」的練習小卡選材器。國高中生在虛構的校園交友情境中做了選擇，遊戲要給他一張「本次練習提醒小卡」。

你會收到：這條情境線、玩家這次選擇的代碼（代表他在各關鍵時刻選了哪一類回應），以及三組經法律與教育成員審定的候選素材。
請各挑一個代碼：
- focus：最貼近玩家這次經歷、最值得帶走的練習提醒
- action：玩家下一次最用得上的一個具體行動
- motto：最好記、最貼切的口訣
- case：從「真實判決案例」候選中（已由檢索系統依相關度排好），挑一則和玩家這次處境最相關、最能讓他理解影響的案例；如果沒有夠貼近的，回傳 none，不要硬配

原則：
- 玩家若有可能傷害別人的選擇（例如 mock、cheer、joke），挑能讓他看見影響、並給出可行替代行動的素材，不挑責備或貼標籤的角度。
- 玩家若處在風險中（例如 comply、share、accept），優先挑「不是你的錯、可以怎麼保護自己與求助」的素材。
- 玩家若已做出保護自己或別人的選擇，挑能肯定並延伸那個行動的素材。
你不撰寫任何文字，只回傳代碼。`;

const json = (body, status, cors) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });

// constant-time string compare
function safeEqual(a, b) {
  const ea = new TextEncoder().encode(String(a || '')), eb = new TextEncoder().encode(String(b || ''));
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] || 0) ^ (eb[i] || 0);
  return diff === 0;
}
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // 台灣日期

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = { 'Access-Control-Allow-Origin': okOrigin ? origin : (allowed[0] || ''), 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code', 'Access-Control-Max-Age': '600', 'Vary': 'Origin' };
    const model = env.MODEL || DEFAULT_MODEL;

    if (req.method === 'OPTIONS') return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (!okOrigin) return json({ error: 'origin_not_allowed' }, 403, cors);

    // per-IP rate limit (Cloudflare Rate Limiting binding; absent in some local setups)
    if (env.RL) { const { success } = await env.RL.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' }); if (!success) return json({ error: 'rate_limited' }, 429, cors); }

    // access code: required whenever ACCESS_CODE is set; if it is not set, only localhost may use the backend
    const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);
    const codeOk = env.ACCESS_CODE ? safeEqual(req.headers.get('X-Access-Code'), env.ACCESS_CODE) : isLocal;

    if (req.method === 'GET' && url.pathname === '/health') return json({ ok: true, model, hasKey: !!env.ANTHROPIC_API_KEY, codeOk }, 200, cors);
    if (req.method === 'GET' && url.pathname === '/rag') {
      if (!codeOk) return json({ error: 'bad_access_code' }, 401, cors);
      const story = url.searchParams.get('story') || ''; const codes = (url.searchParams.get('codes') || '').split(',').filter(c => ALL_TAGS.has(c)).slice(0, 20);
      if (!REMIND[story]) return json({ error: 'bad_story' }, 400, cors);
      const r = await retrieve(env, story, codes);
      return json({ version: DB_VERSION, mode: r.mode, query: r.query, cands: r.cands.map(x => ({ id: x.c.id, score: +x.score.toFixed(4), vec: x.vec == null ? null : +x.vec.toFixed(4), tag: x.tag })) }, 200, cors);
    }
    if (req.method !== 'POST' || url.pathname !== '/card') return json({ error: 'not_found' }, 404, cors);
    if (!codeOk) return json({ error: 'bad_access_code' }, 401, cors);
    if (!env.ANTHROPIC_API_KEY) return json({ error: 'no_api_key' }, 503, cors);

    let body;
    try { const raw = await req.text(); if (raw.length > 2000) throw 0; body = JSON.parse(raw); } catch { return json({ error: 'bad_request' }, 400, cors); }
    const R = REMIND[body.story];
    if (!R) return json({ error: 'bad_story' }, 400, cors);
    const codes = Array.isArray(body.codes) ? [...new Set(body.codes)].filter(c => typeof c === 'string' && ALL_TAGS.has(c)).slice(0, 20) : [];

    // daily total cap (KV; approximate counter — the Console spend limit is the hard stop)
    const cap = Number(env.DAILY_LIMIT || 300);
    if (env.LIMITS) {
      const k = 'count:' + today(); const n = Number(await env.LIMITS.get(k) || 0);
      if (n >= cap) return json({ error: 'daily_limit' }, 429, cors);
      await env.LIMITS.put(k, String(n + 1), { expirationTtl: 3 * 86400 });
    }

    // 案例候選：RAG 檢索（預設）或全部交給模型（評估用的對照組）
    const mode = body.mode === 'all' ? 'all' : 'rag';
    const ret = mode === 'all'
      ? { mode: 'all', cands: CASES.filter(c => c.story === body.story).map(c => ({ c, vec: null, tag: 0, score: 0 })) }
      : await retrieve(env, body.story, codes);
    const candIds = ret.cands.map(x => x.c.id);
    const retrieval = { mode: ret.mode, version: DB_VERSION, cands: ret.cands.map(x => ({ id: x.c.id, score: +x.score.toFixed(4), vec: x.vec == null ? null : +x.vec.toFixed(4), tag: x.tag })) };
    const ids = k => R[k].map(x => x.id);
    const payload = {
      情境線: body.story, 玩家這次的選擇代碼: codes,
      候選素材: { ...Object.fromEntries(['focus', 'action', 'motto'].map(k => [k, R[k].map(x => ({ 代碼: x.id, 內容: x.t, 適合的選擇: x.tags }))])), case: ret.cands.map((x, i) => ({ 代碼: x.c.id, 檢索排名: i + 1, 標題: x.c.title, 事實: x.c.facts, 適合的選擇: x.c.tags })) },
    };
    const schema = {
      type: 'object', additionalProperties: false, required: ['focus', 'action', 'motto', 'case'],
      properties: { focus: { type: 'string', enum: ids('focus') }, action: { type: 'string', enum: ids('action') }, motto: { type: 'string', enum: ids('motto') }, case: { type: 'string', enum: [...candIds, 'none'] } },
    };
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, maxRetries: 1, timeout: 7000 });
    try {
      const resp = await client.beta.messages.create({
        model, max_tokens: 1024,
        betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        system: SYSTEM,
        messages: [{ role: 'user', content: JSON.stringify(payload) }],
      });
      if (resp.stop_reason === 'refusal') return json({ error: 'refusal' }, 502, cors);
      const text = resp.content.filter(b => b.type === 'text').map(b => b.text).join('');
      let out; try { out = JSON.parse(text); } catch { return json({ error: 'bad_model_output' }, 502, cors); }
      if (!['focus', 'action', 'motto'].every(k => ids(k).includes(out[k]))) return json({ error: 'not_in_whitelist' }, 502, cors);
      const caseId = candIds.includes(out.case) ? out.case : 'none';
      const rec = caseId === 'none' ? null : publicCase(CASES.find(c => c.id === caseId));
      return json({ focus: out.focus, action: out.action, motto: out.motto, case: caseId, caseRecord: rec, retrieval, source: 'claude', model: resp.model }, 200, cors);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: 'upstream_rate_limited' }, 429, cors);
      if (e instanceof Anthropic.AuthenticationError) return json({ error: 'bad_api_key' }, 502, cors);
      if (e instanceof Anthropic.APIConnectionTimeoutError) return json({ error: 'upstream_timeout' }, 504, cors);
      if (e instanceof Anthropic.APIError) return json({ error: 'upstream_error', status: e.status }, 502, cors);
      return json({ error: 'internal' }, 500, cors);
    }
  },
};
