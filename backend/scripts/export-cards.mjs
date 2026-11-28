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
vm.runInContext(src + '\n;globalThis.__out = { REMIND };', ctx);
fs.writeFileSync(path.join(here, '../src/remind.json'), JSON.stringify(ctx.__out.REMIND, null, 1));
console.log('exported reminder materials');
