/* =========================================================
   人生法律地圖・AI 陪練員後端（只在本機執行，不公開部署）

   POST /card  { story: "A"|"B"|"C", codes: ["stop", "honest", ...] }
            → { focus, action, motto, source: "claude", model }
   GET  /health → { ok, model, hasKey }

   依 Notion「AI × 法律如何整合・用途一」：學生完成虛構情境後，AI 依本次「預設選項」的代碼，
   從法律與教育成員審定的素材中，挑出最適合的「練習提醒、一項行動、一句口訣」組成個人小卡。

   安全界線
   - 只限本機：只接受 localhost 的請求與來源；就算被誤部署到網路上也一律拒絕。
   - 輸入只有選項代碼（白名單驗證），沒有任何自由文字或個資。
   - Claude 只能回傳素材代碼：JSON Schema 用 enum 限制在該情境的審定素材內；後端與前端各再驗證一次。
   - 不保存任何請求；金鑰只在 .dev.vars，不會送到瀏覽器。
   ========================================================= */
import Anthropic from '@anthropic-ai/sdk';
import REMIND from './remind.json';

const DEFAULT_MODEL = 'claude-opus-5-5';
const ALL_TAGS = new Set(Object.values(REMIND).flatMap(R => ['focus', 'action', 'motto'].flatMap(k => R[k].flatMap(x => x.tags))));

const SYSTEM = `你是教育遊戲「人生法律地圖・交友篇」的練習小卡選材器。國高中生在虛構的校園交友情境中做了選擇，遊戲要給他一張「本次練習提醒小卡」。

你會收到：這條情境線、玩家這次選擇的代碼（代表他在各關鍵時刻選了哪一類回應），以及三組經法律與教育成員審定的候選素材。
請各挑一個代碼：
- focus：最貼近玩家這次經歷、最值得帶走的練習提醒
- action：玩家下一次最用得上的一個具體行動
- motto：最好記、最貼切的口訣

原則：
- 玩家若有可能傷害別人的選擇（例如 mock、cheer、joke），挑能讓他看見影響、並給出可行替代行動的素材，不挑責備或貼標籤的角度。
- 玩家若處在風險中（例如 comply、share、accept），優先挑「不是你的錯、可以怎麼保護自己與求助」的素材。
- 玩家若已做出保護自己或別人的選擇，挑能肯定並延伸那個行動的素材。
你不撰寫任何文字，只回傳代碼。`;

const json = (body, status, cors) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    // 只在本機運作
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) return json({ error: 'local_only' }, 403, {});
    if (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return json({ error: 'origin_not_allowed' }, 403, {});
    const cors = { 'Access-Control-Allow-Origin': origin || 'http://localhost:8766', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const model = env.MODEL || DEFAULT_MODEL;

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET' && url.pathname === '/health') return json({ ok: true, model, hasKey: !!env.ANTHROPIC_API_KEY }, 200, cors);
    if (req.method !== 'POST' || url.pathname !== '/card') return json({ error: 'not_found' }, 404, cors);

    let body;
    try { const raw = await req.text(); if (raw.length > 2000) throw 0; body = JSON.parse(raw); } catch { return json({ error: 'bad_request' }, 400, cors); }
    const R = REMIND[body.story];
    if (!R) return json({ error: 'bad_story' }, 400, cors);
    const codes = Array.isArray(body.codes) ? [...new Set(body.codes)].filter(c => typeof c === 'string' && ALL_TAGS.has(c)).slice(0, 20) : [];
    if (!env.ANTHROPIC_API_KEY) return json({ error: 'no_api_key' }, 503, cors);

    const ids = k => R[k].map(x => x.id);
    const payload = {
      情境線: body.story, 玩家這次的選擇代碼: codes,
      候選素材: Object.fromEntries(['focus', 'action', 'motto'].map(k => [k, R[k].map(x => ({ 代碼: x.id, 內容: x.t, 適合的選擇: x.tags }))])),
    };
    const schema = {
      type: 'object', additionalProperties: false, required: ['focus', 'action', 'motto'],
      properties: { focus: { type: 'string', enum: ids('focus') }, action: { type: 'string', enum: ids('action') }, motto: { type: 'string', enum: ids('motto') } },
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
      return json({ focus: out.focus, action: out.action, motto: out.motto, source: 'claude', model: resp.model }, 200, cors);
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) return json({ error: 'upstream_rate_limited' }, 429, cors);
      if (e instanceof Anthropic.AuthenticationError) return json({ error: 'bad_api_key' }, 502, cors);
      if (e instanceof Anthropic.APIConnectionTimeoutError) return json({ error: 'upstream_timeout' }, 504, cors);
      if (e instanceof Anthropic.APIError) return json({ error: 'upstream_error', status: e.status }, 502, cors);
      return json({ error: 'internal' }, 500, cors);
    }
  },
};
