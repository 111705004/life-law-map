// 評估案例小卡的選卡方式：固定規則／只用檢索／RAG＋Claude／全部交給 Claude
// 用法：LAWMAP_CODE=<展示通行碼> node scripts/eval-rag.mjs
// 評估集是團隊預先標註的虛構選擇歷程（「可接受的案例」可有多個；none 代表不應該配案例），
// 正式使用前應請法律與教育成員複核標註。每次執行會呼叫 Claude 約 26 次（受每分鐘 10 次限制，自動放慢）。
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const API = process.env.LAWMAP_API || 'https://lifemap-ai.traceback-nextwave.workers.dev';
const CODE = process.env.LAWMAP_CODE;
if (!CODE) { console.error('請設定 LAWMAP_CODE'); process.exit(1); }
const H = { Origin: 'https://111705004.github.io', 'X-Access-Code': CODE, 'Content-Type': 'application/json' };

const EVAL = [
  { id: 'A1', story: 'A', codes: ['cheer', 'mock'], ok: ['case-A-2213'], why: '跟著轉傳、起鬨' },
  { id: 'A2', story: 'A', codes: ['stop', 'support'], ok: ['case-A-2213'], why: '出聲停止、支持被轉傳者' },
  { id: 'D1', story: 'D', codes: ['chase', 'locate'], ok: ['case-D-115', 'case-D-61'], why: '一直聯絡＋查看定位' },
  { id: 'D2', story: 'D', codes: ['respect', 'proxy'], ok: ['case-D-1395'], why: '停止聯絡但請朋友傳話' },
  { id: 'D3', story: 'D', codes: ['chase', 'wait'], ok: ['case-D-692', 'case-D-1395', 'case-D-61'], why: '一直傳訊＋校門口守候' },
  { id: 'D4', story: 'D', codes: ['refuse', 'tell'], ok: ['case-D-61', 'case-D-692'], why: '被聯絡者說不要、告訴大人' },
  { id: 'D5', story: 'D', codes: ['meet'], ok: ['case-D-692', 'case-D-61'], why: '被聯絡者想單獨見面' },
  { id: 'B1', story: 'B', codes: ['comply', 'share'], ok: ['case-B-6093'], why: '照做、給出個資' },
  { id: 'B2', story: 'B', codes: ['refuse_clear', 'block', 'seek_help'], ok: ['case-B-525'], why: '清楚拒絕、封鎖、求助' },
  { id: 'B3', story: 'B', codes: ['tell', 'partial'], ok: ['case-B-412', 'case-B-525'], why: '告訴朋友' },
  { id: 'C1', story: 'C', codes: ['accept', 'agree'], ok: ['none'], why: '網友邀約：答應赴約、保密' },
  { id: 'C2', story: 'C', codes: ['ask_parent', 'bring_friend'], ok: ['none'], why: '網友邀約：問家人、帶朋友' },
  { id: 'D6', story: 'D', codes: ['respect'], ok: ['case-D-1395', 'case-D-692', 'none'], why: '只有尊重（任一案例或不配皆可）' },
];

// 固定規則（與前端 js/cases.js 的 rulePickCase 相同）
const ctx = { window: {}, console, G: {}, $: () => null, waitFor: () => {}, esc: s => s, HELP_LINE: '' };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(here, '../../js/cases.js'), 'utf8').replace(/'use strict';/, '') + ';globalThis.__c = { CASES, rulePickCase };', ctx);
const { rulePickCase } = ctx.__c;

const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;
async function call(url, opt) { const wait = 6500 - (Date.now() - last); if (wait > 0) await sleep(wait); last = Date.now(); const t = Date.now(); const r = await fetch(url, opt); return { j: await r.json(), ms: Date.now() - t }; }

const rows = [];
for (const e of EVAL) {
  const rule = (rulePickCase(e.story, e.codes) || { id: 'none' }).id;
  const ret = await call(`${API}/rag?story=${e.story}&codes=${e.codes.join(',')}`, { headers: H });
  const top1 = (ret.j.cands && ret.j.cands[0] && ret.j.cands[0].id) || 'none';
  const rag = await call(`${API}/card`, { method: 'POST', headers: H, body: JSON.stringify({ story: e.story, codes: e.codes, mode: 'rag' }) });
  const all = await call(`${API}/card`, { method: 'POST', headers: H, body: JSON.stringify({ story: e.story, codes: e.codes, mode: 'all' }) });
  const row = { ...e, rule, top1, retMode: ret.j.mode, cands: (ret.j.cands || []).map(x => `${x.id}(${x.vec ?? '—'})`).join(' '), rag: rag.j.case || 'ERR:' + rag.j.error, ragMs: rag.ms, all: all.j.case || 'ERR:' + all.j.error, allMs: all.ms };
  rows.push(row); console.log(e.id, '| rule', rule, '| top1', top1, '| rag', row.rag, '| all', row.all);
}
const hit = (k) => rows.filter(r => r.ok.includes(r[k])).length;
const avg = k => Math.round(rows.reduce((n, r) => n + r[k], 0) / rows.length);
const summary = {
  n: rows.length,
  固定規則: hit('rule'), 只用檢索: hit('top1'), 'RAG＋Claude': hit('rag'), '全部交給 Claude': hit('all'),
  'RAG＋Claude 平均延遲(ms)': avg('ragMs'), '全部交給 Claude 平均延遲(ms)': avg('allMs'),
};
console.log(summary);
const md = [`# 案例小卡選卡評估（${new Date().toISOString().slice(0, 10)}）`, '',
  `評估集 ${rows.length} 組虛構選擇歷程（團隊預標，待法律與教育成員複核）。命中＝挑出的案例在「可接受」清單內；網友邀約線應回答 none。`, '',
  '| 方法 | 命中 |', '| --- | --- |', ...['固定規則', '只用檢索', 'RAG＋Claude', '全部交給 Claude'].map(k => `| ${k} | ${summary[k]} / ${rows.length} |`), '',
  `平均延遲：RAG＋Claude ${summary['RAG＋Claude 平均延遲(ms)']} ms；全部交給 Claude ${summary['全部交給 Claude 平均延遲(ms)']} ms`, '',
  '| 題 | 情境 | 選擇 | 可接受 | 固定規則 | 檢索第一名 | RAG＋Claude | 全部交給 Claude | 檢索候選（相似度） |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ...rows.map(r => `| ${r.id} | ${r.why} | ${r.codes.join(', ')} | ${r.ok.join(', ')} | ${r.rule} ${r.ok.includes(r.rule) ? '✓' : '✗'} | ${r.top1} ${r.ok.includes(r.top1) ? '✓' : '✗'} | ${r.rag} ${r.ok.includes(r.rag) ? '✓' : '✗'} | ${r.all} ${r.ok.includes(r.all) ? '✓' : '✗'} | ${r.cands} |`)].join('\n');
fs.writeFileSync(path.join(here, '../eval-results.md'), md);
console.log('寫入 backend/eval-results.md');
