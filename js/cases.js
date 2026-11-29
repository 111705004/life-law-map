'use strict';
/* =========================================================
   cases.js — 真實判決案例小卡（核准清單）
   - 每一則都對照司法院裁判書系統的判決原文整理（2026/11/29 核對字號與內容）
   - 學生版摘要：去識別化、不含露骨描述；只說明「這個案件」法院怎麼認定，不代表所有情況
   - AI 只能從這份清單回傳案例代碼（或 none）；後續可改用 RAG 從更大的審定判決庫檢索候選
   - review：'pending' 表示摘要待法律成員審定；審定後改為日期字串
   ========================================================= */
const CASES = {
  A: [
    {
      id: 'case-A-2213', tags: ['mock', 'cheer', 'joke', 'stop', 'question', 'support', 'deflect', 'silent', 'apologize', 'comfort', 'principle', 'empathy', 'honest', 'tell', 'record'],
      topic: '截圖被貼到群組', title: '只給你看的，不代表可以貼出去',
      facts: '一位代購賣家和客人談生意沒談成，就把客人的通訊軟體頭像和兩人的對話截圖，貼到臉書和 LINE 群組，提醒同行小心。客人認為自己的隱私和肖像被侵害，提起民事訴訟。',
      court: '最高法院指出：對方只在原本的通訊軟體公開頭像，不代表同意被貼到其他平台和群組；要看是否超過對方同意公開的方式、範圍和對象。原審沒有仔細審酌，因此把案件發回重新審理。',
      lesson: '私訊是傳給你一個人看的。對方傳給你，不代表同意你轉給別人看；未經同意公開，可能侵害對方的隱私。',
      src: { court: '最高法院', no: '113 年度台上字第 2213 號', kind: '民事判決', date: '2024-12-12', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=TPSV%2c113%2c%e5%8f%b0%e4%b8%8a%2c2213%2c20241212%2c1' },
      note: '這件是成年人之間的民事案件，案件已發回重審，最後結果以後續判決為準。', ages: 'adults', status: 'remanded', review: 'pending',
    },
  ],
  D: [
    {
      id: 'case-D-1395', tags: ['chase', 'wait', 'proxy', 'respect', 'refuse', 'tell'],
      topic: '分手後託人傳話、守候', title: '被封鎖了，還透過朋友找她',
      facts: '一名成年人和曾交往的未成年女生分手後，對方封鎖了他所有的社群帳號。他仍在一年多的時間裡，透過對方的朋友打聽她的行蹤、請朋友幫忙傳話，多次在補習班外守候，還在她下課時尾隨、想送禮物。',
      court: '法院認定構成跟蹤騷擾罪；因為是成年人故意對少年犯罪，依法加重其刑，判處有期徒刑 5 個月（得易科罰金）。',
      lesson: '對方封鎖你，就是很清楚的「不要」。透過別人反覆傳話施壓、守候、尾隨，都可能構成跟蹤騷擾。',
      src: { court: '臺灣新北地方法院', no: '114 年度簡字第 1395 號', kind: '刑事簡易判決', date: '2025-06-09', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=PCDM%2c114%2c%e7%b0%a1%2c1395%2c20250609%2c1' },
      ages: 'adult-to-minor', status: 'first', review: 'pending',
    },
    {
      id: 'case-D-692', tags: ['chase', 'wait', 'meet', 'refuse', 'silent', 'tell'],
      topic: '分手後訊息轟炸', title: '「我只是想挽回」，變成上百則訊息',
      facts: '一名成年人和未成年的前女友分手後，不接受分手：一天之內打了很多通電話、傳了上百則訊息。被拒絕後，訊息變成辱罵、要對方還禮物和錢，還傳訊息騷擾她的家人，並到她的學校守候。',
      court: '法院認定構成跟蹤騷擾罪，並因成年人故意對少年犯罪而加重其刑，判處拘役 50 日（得易科罰金）。',
      lesson: '被聯絡的人可以保存所有訊息和通話紀錄，和家人一起報警；警察可以先發出書面告誡，兩年內再犯可以聲請保護令。',
      src: { court: '臺灣新北地方法院', no: '112 年度審簡字第 692 號', kind: '刑事簡易判決', date: '2023-09-05', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=PCDM%2c112%2c%e5%af%a9%e7%b0%a1%2c692%2c20230905%2c1' },
      ages: 'adult-to-minor', status: 'first', review: 'pending',
    },
    {
      id: 'case-D-115', tags: ['locate'],
      topic: '分手後掌握對方位置', title: '偷偷知道你在哪裡，也是騷擾',
      facts: '一名男子不滿前女友提出分手，偷偷在她的車子底盤裝了 GPS 定位器，掌握她的行蹤，還一直傳 LINE 訊息給她。前女友發現定位器後報警。',
      court: '法院認定他用定位器掌握對方行蹤、再傳訊息騷擾，同時構成跟蹤騷擾罪和竊錄他人非公開活動罪，依較重的竊錄罪判處有期徒刑 4 個月（得易科罰金），定位器沒收。',
      lesson: '分手後還在掌握對方的位置，可能讓對方非常害怕，也可能觸法。被聯絡的人記得關閉共享定位、檢查自己的物品。',
      src: { court: '臺灣雲林地方法院', no: '113 年度簡字第 115 號', kind: '刑事簡易判決', date: '2024-08-20', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=ULDM%2c113%2c%e7%b0%a1%2c115%2c20240820%2c1' },
      note: '這件雙方都是成年人，案件與 113 年度簡字第 26 號合併判決。共享定位是否構成跟騷，仍要看具體事實。', ages: 'adults', status: 'first', review: 'pending',
    },
    {
      id: 'case-D-61', tags: ['chase', 'wait', 'locate', 'refuse', 'tell', 'silent'],
      topic: '告誡之後還繼續', title: '警察告誡了，還是不停下來',
      facts: '一名男子和前女友分手後一直要求復合。他幾乎每天打電話、傳簡訊，在她住處附近等她下班，請人到她工作的地方遞紙條，還偷偷在她的機車裝 GPS 定位器。前女友報警、警察對他發出書面告誡後，他仍然持續聯絡和守候。',
      court: '法院認定他構成跟蹤騷擾罪、竊錄他人非公開活動罪等罪，二審維持有罪判決，合併執行有期徒刑 8 個月（得易科罰金）。',
      lesson: '書面告誡是一個很清楚的警告；告誡後還繼續騷擾，被害人可以向法院聲請保護令。被聯絡的人記得保存每一次的紀錄。',
      src: { court: '臺灣高等法院高雄分院', no: '114 年度上易字第 61 號', kind: '刑事判決', date: '2025-06-19', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=KSHM%2c114%2c%e4%b8%8a%e6%98%93%2c61%2c20250619%2c1' },
      ages: 'adults', status: 'appeal', note: '這件雙方都是成年人，一審為高雄地院 113 年度易字第 397 號。', review: 'pending',
    },
  ],
  B: [
    {
      id: 'case-B-6093', tags: ['comply', 'share', 'delay', 'ignore', 'deflect', 'question', 'hide'],
      topic: '用點數換照片', title: '送你點數，其實是陷阱',
      facts: '一名成年人在網路遊戲認識一位國中女生，用送遊戲點數當誘因，要她自拍私密照片。後來她拒絕，對方就用散布照片威脅，逼她視訊。',
      court: '法院認定他引誘少年自行拍攝性影像，以及用脅迫的方式要求（未遂），判決有罪；最高法院駁回上訴，判決確定。',
      lesson: '被要求拍攝、傳送的學生，在法律上是被保護的一方；法律處罰的是要求、引誘或威脅的人。用點數、禮物換照片是警訊。',
      src: { court: '最高法院', no: '114 年度台上字第 6093 號', kind: '刑事判決', date: '2026-05-07', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=TPSM%2c114%2c%e5%8f%b0%e4%b8%8a%2c6093%2c20260507%2c1' },
      ages: 'adult-to-minor', status: 'final', review: 'pending',
    },
    {
      id: 'case-B-525', tags: ['refuse', 'refuse_clear', 'block', 'seek_help', 'tell', 'partial', 'hint', 'decline'],
      topic: '被威脅視訊', title: '被罵、被逼，都不是你的錯',
      facts: '一名成年人在語音交友 App 和一位高中女生起衝突，辱罵她、要她道歉，接著威脅她透過社群軟體視訊並拍攝私密影像。',
      court: '法院認定構成脅迫少年自行拍攝性影像罪；最高法院駁回上訴，判決確定。',
      lesson: '被要求或被威脅傳私密影像時，你沒有做錯事。先停止回應、保存證據，馬上找信任的大人；也可以請性影像處理中心協助下架。',
      src: { court: '最高法院', no: '114 年度台上字第 525 號', kind: '刑事判決', date: '2025-04-09', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=TPSM%2c114%2c%e5%8f%b0%e4%b8%8a%2c525%2c20250409%2c1' },
      ages: 'adult-to-minor', status: 'final', review: 'pending',
    },
    {
      id: 'case-B-412', tags: ['comply', 'tell', 'seek_help', 'hint', 'partial', 'hide', 'block'],
      topic: '轉傳同學的私密影片', title: '只是轉傳，也要賠償',
      facts: '一名少年從別人那裡收到同學的私密影片，又把影片傳給其他人、貼到社群聊天群組。被傳的同學因此不敢面對人群、害怕到校上課，家人也一起承受很大的壓力。',
      court: '少年法庭先裁定這名少年交付保護管束。民事部分，法院判決這名少年和他的父親連帶賠償被傳的同學 25 萬元，以及同學的父母各 10 萬元。',
      lesson: '收到別人的私密影像，不要轉傳，也不要存；未成年人轉傳一樣要負責，家長也可能一起賠償。被傳的人可以找信任的大人，並請性影像處理中心協助下架。',
      src: { court: '臺灣南投地方法院', no: '114 年度訴字第 412 號', kind: '民事判決', date: '2026-02-25', url: 'https://judgment.judicial.gov.tw/FJUD/data.aspx?ty=JD&id=NTDV%2c114%2c%e8%a8%b4%2c412%2c20260225%2c1' },
      ages: 'minors', status: 'first', note: '這件雙方都是少年；判決為一審民事判決。', review: 'pending',
    },
  ],
  C: [],
};
const CASE_FALLBACK = { title: '先停一下，再決定', body: '這次的選擇，案例庫裡還沒有夠貼近的真實判決，所以不硬配案例。記得：要求保密、一直催促、約單獨見面，都是警訊；先讓信任的大人知道。' };

function validCaseRecord(r, story, id) {
  const str = v => typeof v === 'string' && v.length < 600;
  return !!r && r.id === id && r.story === story && ['topic', 'title', 'facts', 'court', 'lesson'].every(k => str(r[k])) && r.src && str(r.src.court) && str(r.src.no) && /^https:\/\/judgment\.judicial\.gov\.tw\//.test(r.src.url || '') && Array.isArray(r.tags || []);
}
function rulePickCase(story, codes) {
  const L = CASES[story] || []; if (!L.length) return null;
  const sc = L.map((c, i) => ({ c, i, s: c.tags.reduce((n, t) => n + (codes.includes(t) ? 1 : 0), 0) })).sort((a, b) => b.s - a.s || a.i - b.i)[0];
  return sc.s > 0 ? sc.c : null;
}
const fmtDate = d => { const [y, m, dd] = d.split('-').map(Number); return `${y}/${m}/${dd}（民國 ${y - 1911} 年）`; };
function caseCardHTML(story, c) {
  if (!c) return `<div class="caseCard none"><div class="ccHead"><span class="ccTag">📰 案例小卡</span><span class="ccConcept">沒有合適案例</span></div><h4>${esc(CASE_FALLBACK.title)}</h4><p>${esc(CASE_FALLBACK.body)}</p><p class="note">${esc(HELP_LINE)}</p></div>`;
  return `<div class="caseCard"><div class="ccHead"><span class="ccTag">📰 真實案例・${esc(c.topic)}</span>${c.review === 'pending' ? '<span class="ccConcept">摘要待法律成員審定</span>' : `<span class="ccConcept ok">✓ 法律成員審定 ${esc(c.review)}</span>`}</div>
    <h4>${esc(c.title)}</h4>
    <div class="ccRow"><b>發生了什麼</b><p>${esc(c.facts)}</p></div>
    <div class="ccRow"><b>法院怎麼說</b><p>${esc(c.court)}</p></div>
    <div class="ccRow"><b>給你的提醒</b><p>${esc(c.lesson)}</p></div>
    <div class="ccRow src"><b>判決來源</b><p>${esc(c.src.court)} ${esc(c.src.no)} ${esc(c.src.kind)}・${esc(fmtDate(c.src.date))}<br><a href="${c.src.url}" target="_blank" rel="noopener">📄 開啟司法院判決全文 ↗</a><small>全文較長、含法律用語，建議和老師或家人一起閱讀。</small></p></div>
    <p class="note">案例已去識別化並改寫成適合學生的摘要；法律判斷仍依具體事實與年齡而定。${c.note ? esc(c.note) : ''}遊戲中的選擇，不代表你在真實生活中違法。</p></div>`;
}
