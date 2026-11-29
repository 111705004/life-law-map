/* =========================================================
   rag.js — 審定判決庫的檢索（RAG）
   1) 建索引：判決庫（cases.json，由 npm run cards 從 js/cases.js 匯出）每一則
      組成「情境＋主題＋標題＋事實＋提醒」文字，用 Workers AI 的多語 embedding
      （@cf/baai/bge-m3，1024 維）轉成向量，存進 Vectorize（metadata：story、review）。
      判決庫版本一變（雜湊不同），第一個請求會自動重建索引，不需要手動操作。
   2) 檢索：把「情境線＋玩家這次的選擇（代碼轉成中文描述）」轉成查詢向量，
      在同一條情境線內找最相近的判決，再加上標籤吻合度做混合排序，取前 k 則當候選。
   3) 候選交給 Claude 挑一則或回答 none；學生看到的永遠是審定過的摘要，不是模型寫的文字。
   任何一步失敗（沒有綁定、索引還在建、服務錯誤）都會退回「標籤比對」，不會讓遊戲壞掉。
   ========================================================= */
import DB from './cases.json';

const EMB_MODEL = '@cf/baai/bge-m3';
const TAG_W = 0.03; // 每吻合一個標籤加的分數（混合排序）

export const CASES = DB.cases;
export const caseText = c => [
  `情境：${DB.STORY_NAME[c.story]}`, `主題：${c.topic}`, `標題：${c.title}`, `事實：${c.facts}`, `提醒：${c.lesson}`,
].join('\n');
export function queryText(story, codes) {
  const m = DB.CODE_DESC[story] || {};
  const ds = codes.map(c => m[c]).filter(Boolean);
  return `情境：${DB.STORY_NAME[story]}\n玩家這次的選擇：${ds.join('、') || '（沒有特別的選擇）'}`;
}
const pool = (env, story) => CASES.filter(c => c.story === story && (env.REQUIRE_REVIEWED !== '1' || c.review !== 'pending'));

async function embed(env, texts) {
  const r = await env.AI.run(EMB_MODEL, { text: texts });
  return r.data;
}

// 判決庫版本變了就重建索引（用 KV 記錄已建的版本）
export async function ensureIndex(env) {
  if (!env.AI || !env.VECTORIZE || !env.LIMITS) return null;
  const key = 'rag:indexed:' + DB.version;
  if (await env.LIMITS.get(key)) return 'ready';
  const vecs = await embed(env, CASES.map(caseText));
  await env.VECTORIZE.upsert(CASES.map((c, i) => ({ id: c.id, values: vecs[i], metadata: { story: c.story, review: c.review } })));
  await env.LIMITS.put(key, new Date().toISOString());
  return 'built';
}

// 回傳 { mode, query, cands: [{ c, vec, tag, score }] }
export async function retrieve(env, story, codes, k = 3) {
  const P = pool(env, story);
  const tagScore = c => c.tags.filter(t => codes.includes(t)).length;
  const byTags = mode => ({ mode, cands: P.map(c => ({ c, vec: null, tag: tagScore(c), score: tagScore(c) * TAG_W })).filter(x => x.tag > 0).sort((a, b) => b.score - a.score).slice(0, k) });
  if (!P.length) return { mode: 'empty', cands: [] };
  try {
    const st = await ensureIndex(env);
    if (!st) return byTags('tags（未綁定向量服務）');
    const q = queryText(story, codes);
    const [qv] = await embed(env, [q]);
    const res = await env.VECTORIZE.query(qv, { topK: Math.min(20, P.length + 4), filter: { story }, returnMetadata: 'none' });
    const sim = Object.fromEntries((res.matches || []).map(m => [m.id, m.score]));
    if (!Object.keys(sim).length) return byTags('tags（索引建立中）');
    const cands = P.map(c => ({ c, vec: sim[c.id] ?? null, tag: tagScore(c) }))
      .filter(x => x.vec !== null)
      .map(x => ({ ...x, score: x.vec + TAG_W * x.tag }))
      .sort((a, b) => b.score - a.score).slice(0, k);
    return { mode: st === 'built' ? 'rag（剛重建索引）' : 'rag', query: q, cands };
  } catch (e) {
    return byTags('tags（檢索失敗：' + String(e.message || e).slice(0, 60) + '）');
  }
}

// 回傳給前端的案例欄位白名單（判決庫變大後，前端不必內建所有案例）
export const publicCase = c => c && ({ id: c.id, story: c.story, topic: c.topic, title: c.title, facts: c.facts, court: c.court, lesson: c.lesson, src: c.src, note: c.note || '', review: c.review });
export const DB_VERSION = DB.version;
