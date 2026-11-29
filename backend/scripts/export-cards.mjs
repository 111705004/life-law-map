// 匯出審定的小卡素材（js/reminder.js 的 REMIND）給本機後端。
// 後端只信任這份白名單：前端只能送情境代碼與選項代碼。
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(here, '../../js/reminder.js'), 'utf8');
const ctx = { window: {}, console, G: {}, $: () => null, waitFor: () => {} };
vm.createContext(ctx);
const casesSrc = fs.readFileSync(path.join(here, '../../js/cases.js'), 'utf8');
vm.runInContext(src.replace(/'use strict';/, '') + '\n' + casesSrc.replace(/'use strict';/, '') + '\n;globalThis.__out = { REMIND, CASES };', ctx);
const out = ctx.__out.REMIND;
// 真實判決案例（核准清單）：後端只拿代碼、標籤和簡短摘要給模型挑選
for (const k of Object.keys(out)) out[k].cases = (ctx.__out.CASES[k] || []).map(c => ({ id: c.id, tags: c.tags, t: `${c.title}：${c.facts}` }));
fs.writeFileSync(path.join(here, '../src/remind.json'), JSON.stringify(out, null, 1));
console.log('exported reminder materials');
