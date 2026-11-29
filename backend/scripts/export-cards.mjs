// 匯出審定素材給後端：
//  - src/remind.json：提醒小卡素材白名單（js/reminder.js 的 REMIND），每條情境線附上核准案例的代碼清單
//  - src/cases.json：真實判決案例庫（js/cases.js 的 CASES，完整欄位）＋選項代碼的中文描述＋版本雜湊
// 後端只信任這兩份檔案；前端只能送「情境線＋選項代碼」。
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = f => fs.readFileSync(path.join(here, '../../js', f), 'utf8').replace(/'use strict';/, '');
const ctx = { window: {}, console, G: {}, $: () => null, waitFor: () => {} };
vm.createContext(ctx);
vm.runInContext(read('reminder.js') + '\n' + read('cases.js') + '\n' + read('talk.js') + '\n;globalThis.__out = { REMIND, CASES, TALK };', ctx);
const { REMIND, CASES, TALK } = ctx.__out;

// 選項代碼 → 中文描述（給檢索組查詢句用）
const CODE_DESC = { A: {}, B: {}, C: {}, D: { proxy: '分手後請朋友幫忙傳話', locate: '分手後查看對方的共享定位' } };
for (const [id, S] of Object.entries(TALK)) { const st = id[0]; for (const [code, v] of Object.entries(S.intents || {})) { const m = CODE_DESC[st]; m[code] = m[code] ? m[code] + '；' + v.d : v.d; } }

const STORY_NAME = { A: '分手後私訊截圖被轉到群組', D: '分手後被反覆聯絡或守候（跟蹤騷擾）', B: '被要求或被威脅傳私密影像', C: '網友邀約單獨見面' };
const cases = [];
for (const [story, list] of Object.entries(CASES)) for (const c of list) cases.push({ ...JSON.parse(JSON.stringify(c)), story });

const remind = JSON.parse(JSON.stringify(REMIND));
for (const k of Object.keys(remind)) remind[k].cases = cases.filter(c => c.story === k).map(c => ({ id: c.id, tags: c.tags, t: `${c.title}：${c.facts}` }));

const version = crypto.createHash('sha256').update(JSON.stringify(cases)).digest('hex').slice(0, 12);
fs.writeFileSync(path.join(here, '../src/remind.json'), JSON.stringify(remind, null, 1));
fs.writeFileSync(path.join(here, '../src/cases.json'), JSON.stringify({ version, STORY_NAME, CODE_DESC, cases }, null, 1));
console.log(`exported ${cases.length} cases (version ${version}), ${Object.values(CODE_DESC).reduce((n, m) => n + Object.keys(m).length, 0)} code descriptions`);
