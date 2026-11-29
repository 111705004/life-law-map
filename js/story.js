'use strict';
/* =========================================================
   story.js — 三條劇情線（虛構）。法律說明經團隊法律成員審定（2026/11/29）。
   ========================================================= */
const SP = {
  gateOut: [1300, 1925], gateIn: [1300, 1840], shed: [560, 1760], classOut: [740, 1112], shop: [2075, 1730],
  bench: [890, 1240], vend: [1212, 1240], court: [1620, 610], counselOut: [2300, 1356], libOut: [1680, 1112], artOut: [2400, 456],
  garden: [2420, 1720], stage: [800, 860], store: [1650, 2105], park: [2120, 2190], bridge: [2505, 2240],
};
function fillClass(reserved = [], dense = .75, standing = 0) {
  let n = 0; const m = MAPS.classroom;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
    if (reserved.includes(c + ',' + r) || rng() > dense) continue;
    const s = m.seat(c, r);
    if (standing && rng() < .5) G.place('cs' + n++, 'classroom', s.x + R(-40, 40), s.y + 40, rng() * 4 | 0, { style: randStudent(), tag: false });
    else G.place('cs' + n++, 'classroom', s.x, s.y, 3, { style: randStudent(), sit: 1, tag: false });
  }
}
function clearTemp(prefix = 'cs') { for (const id in actors) if (id.startsWith(prefix)) removeActor(id); }
function seat(c, r) { const s = MAPS.classroom.seat(c, r); return [s.x, s.y]; }
async function chapterStart(fn) { await G.fade(1); clearTemp(); G.phoneClose(); G.cine(false); fn(); await G.fade(0); }
function bg(fn) { fn().catch(e => { if (!(e instanceof Abort)) console.error(e); }); }

/* ======================================================
   線二：只給你看（私密影像壓力）
   ====================================================== */
async function storyB(G) {
  const F = { info: 0, boundary: 0, told: 0, sent: 0, blocked: 0 };
  const { say, narr, think, choose, goto, place, walk, face, cine, msgs, card, banner } = G;

  /* ---------- 第一章 ---------- */
  G.setTime('afternoon', '16:40', '週三');
  G.setPlayer('jiaying', 'art', 500, 560, 3);
  place('yating', 'art', 380, 300, 0, { quest: 1, talk: ['你又在跟 Leo 聊天喔？', '這張天空畫得好好看'] });
  for (let i = 0; i < 4; i++) place('cs' + i, 'art', 220 + i * 160, 330, 3, { style: randStudent(), tag: false });
  await G.fade(0);
  await G.title('第一章', '新朋友', '週三 16:40｜藝術館・美術教室');
  G.meter('佳穎的壓力', 15, { bad: 1, icon: '😰' });
  await narr('放學後的美術教室，只剩下顏料和松節油的味道。\n夕陽從窗戶照進來，把畫架的影子拉得好長。');
  await think('這張水彩再修一下天空就好了。');
  await goto('art', 380, 350, '走去雅婷那邊');
  cine(true, 'yating');
  await say('yating', '佳穎，你又在跟那個 Leo 聊天喔？手機一直亮。');
  await say('jiaying', '他人很好啊，會認真看我的畫，還會講哪裡畫得好。');
  await say('yating', '你們認識多久了？');
  await say('jiaying', '三個禮拜吧。在繪圖社群認識的。');
  await say('yating', '你有看過他的臉嗎？');
  await say('jiaying', '……他說他不喜歡拍照。');
  G.bubble('yating', '嗯……', 2);
  cine(false);
  G.phone('Leo', '繪圖社群認識・線上');
  await msgs([{ f: 'leo', t: '今天的畫完成了嗎？想看 🥺' }, { f: 'leo', t: '你是我看過最有天分的人' }]);
  const c1 = await choose('', [{ t: '傳畫的照片' }, { t: '傳畫，再加一張穿制服的自拍' }, { t: '「晚點再給你看～」' }], { logQ: 'Leo 想看你的畫' });
  if (c1 === 0) await msgs([{ me: '', img: '🖼️ 水彩｜傍晚的小鎮' }, { f: 'leo', t: '天啊 好美' }]);
  else if (c1 === 1) { F.info++; await msgs([{ me: '', img: '🖼️ 水彩｜傍晚的小鎮' }, { me: '', img: '🤳 自拍（制服）' }, { f: 'leo', t: '原來你長這樣 好可愛' }, { f: 'leo', t: '這個制服……我好像在哪裡看過耶？' }]); }
  else await msgs([{ me: '晚點再給你看～' }, { f: 'leo', t: '好 我等你喔 只等你' }]);
  await msgs([{ f: 'leo', t: '你是哪間學校的啊？我猜猜看' }]);
  const t1 = await G.talk('B-school');
  if (t1.intent === 'share') { F.info++; G.meterAdd(5, '個資給出去了'); }
  else if (t1.intent === 'decline') F.boundary++;
  else await think('他好像……其實沒說過自己住哪。');
  G.phoneClose();
  await G.aiCard({ story: 'B', scene: 'online', tags: [F.info > 0 && 'info', F.boundary > 0 && 'boundary'] });
  await banner('第一章 完成', '新朋友');

  /* ---------- 第二章 ---------- */
  await chapterStart(() => {
    G.setTime('noon', '12:35', '週四'); G.setPlayer('jiaying', 'campus', ...SP.artOut, 0);
    place('yating', 'library', 340, 556, 0, { sit: 1, quest: 1 });
    for (let i = 0; i < 5; i++) place('cs' + i, 'library', 200 + i * 130, i % 2 ? 556 : 620, i % 2 ? 0 : 3, { style: randStudent(), sit: 1, tag: false });
  });
  await G.title('第二章', '越來越近', '週四 12:35｜午休・明德樓圖書館');
  await narr('午休時間。你跟雅婷約好去圖書館趕美術史報告。');
  G.phone('Leo', '線上');
  await msgs([{ f: 'leo', t: '昨天夢到你耶' }, { f: 'leo', t: '我們這樣……算在一起了嗎？' }]);
  const c3 = await choose('', [{ t: '「我也不知道」' }, { t: '「我們才認識三週，慢慢來」' }, { t: '「算吧♡」' }], { logQ: 'Leo 問你們算不算在一起' });
  if (c3 === 0) await msgs([{ me: '我也不知道' }, { f: 'leo', t: '那就是算 😊' }]);
  else if (c3 === 1) { F.boundary++; await msgs([{ me: '我們才認識三週，慢慢來' }, { f: 'leo', t: '……好吧 我只是太喜歡你了' }]); }
  else await msgs([{ me: '算吧♡' }, { f: 'leo', t: '我好開心！！！' }]);
  await msgs([{ f: 'leo', t: '那你傳一張穿睡衣的照片給我' }, { f: 'leo', t: '我想知道你在家是什麼樣子' }]);
  await think('睡衣……應該還好吧？\n可是……為什麼要睡衣？');
  const t2 = await G.talk('B-pajama');
  if (t2.intent === 'comply') { F.sent = 1; F.info++; await msgs([{ me: '', img: '🤳 照片（睡衣）' }, { f: 'leo', t: '好可愛' }, { f: 'leo', t: '下次可以……再少穿一點嗎 😏' }]); G.meterAdd(25, '他要更多'); await think('……什麼意思。\n胃突然好緊。'); }
  else if (t2.intent === 'refuse' || t2.intent === 'question') { F.boundary++; G.meterAdd(10, '被罪惡感拉扯'); await think('明明是我拒絕，怎麼變成我好像做錯事？'); }
  else G.meterAdd(10);
  G.phoneClose();
  await goto('library', 300, 640, '去圖書館找雅婷', { r: 50 });
  cine(true, 'yating', 1.25);
  const t3 = await G.talk('B-friend');
  if (t3.intent === 'tell' || t3.intent === 'partial') { F.told++; G.meterAdd(-15, '有人知道了'); }
  else await think('我不知道怎麼開口。好像說出來，就是承認自己很笨。');
  cine(false);
  await G.aiCard({ story: 'B', scene: 'photo', tags: [F.sent && 'sent', F.told > 0 && 'told', F.boundary > 0 && 'boundary'] });
  await banner('第二章 完成', '越來越近');

  /* ---------- 第三章 ---------- */
  await chapterStart(() => { G.setTime('night', '21:20', '週四'); G.setPlayer('jiaying', 'campus', ...SP.libOut, 0); });
  await G.title('第三章', '證明', '週四 21:20｜晚自習後・學生車棚');
  await narr('晚自習結束。媽媽說會晚一點來載你，你在車棚旁邊等。\n校園很安靜，只有路燈的嗡嗡聲。');
  await goto('campus', ...SP.shed, '去車棚等媽媽');
  player.phone = 1; cine(true, 'jiaying', 1.4);
  G.phone('Leo', '線上');
  await msgs([{ f: 'leo', t: '在嗎' }, { f: 'leo', t: '我傳了我的給你了' }, { sys: 'Leo 傳送了一張照片（你沒有點開）' }, { f: 'leo', t: '你也要傳 這樣才公平' }, { f: 'leo', t: '只有我會看 看完就刪' }, { f: 'leo', t: '如果你真的喜歡我 就證明給我看' }, { f: 'leo', t: '你不傳 我會覺得你根本不在乎我' }]);
  G.heartbeat(true);
  G.meterAdd(20, '被逼著證明');
  const t4 = await G.talk('B-prove');
  G.heartbeat(false);
  if (t4.intent === 'refuse_clear') { F.boundary += 2; await think('「你會後悔的」……他是什麼意思？'); }
  else if (t4.intent === 'block') { F.blocked = 1; F.boundary++; await msgs([{ sys: '你已封鎖 Leo', alert: 1 }]); G.meterAdd(-10, '終於安靜了'); await think('手還在抖。可是，終於安靜了。'); }
  else if (t4.intent === 'seek_help') { F.boundary++; F.told++; G.meterAdd(-10, '決定說出來'); }
  else if (t4.intent === 'comply') { await narr('你打開相簿，手指停在螢幕上——'); await think('不對。傳了，就會有下一次。\n我不要。'); }
  else { G.meterAdd(10, '他一直傳'); await think('為什麼我覺得自己被逼到牆角？'); }
  G.phoneClose();
  await narr('一台機車的燈從側門小路那邊照過來。\n「佳穎！」——是媽媽。');
  place('mom', 'campus', 330, 1765, 2, { st: 'mom', scale: 1.12 });
  const t5 = await G.talk('B-mom');
  if (t5.intent === 'tell' || t5.intent === 'hint') { F.told += 2; G.meterAdd(-25, '媽媽知道了'); await narr('風很大。你在媽媽背後，斷斷續續地說完了 Leo 的事。\n媽媽把車停到路邊，轉過來抱了你一下。'); }
  else await think('說不出口。\n說出口，好像所有的事就會變成真的。');
  G.remove('mom');
  cine(false);
  await banner('第三章 完成', '證明');

  /* ---------- 第四章 ---------- */
  await chapterStart(() => {
    G.setTime('morning', '07:50', '週五'); G.setPlayer('jiaying', 'campus', ...SP.gateOut, 3);
    place('guard', 'campus', 1445, 1905, 0, { talk: ['早安！', '同學，看路喔'], name: '警衛伯伯' });
    place('yating', 'campus', 900, 1230, 0, { quest: 1 });
  });
  await G.title('第四章', '威脅', '週五 07:50｜校門口');
  await narr('早上。你一走進校門，手機就跳出一則陌生帳號的訊息。');
  G.phone(F.blocked ? '陌生帳號 leo_2nd' : 'Leo', F.blocked ? '你們不是好友' : '線上');
  const who = F.blocked ? 'unknown' : 'leo';
  await msgs([{ f: who, t: F.blocked ? '你以為封鎖我就沒事？' : '早安啊' },
    { f: who, t: F.info ? '我知道你讀哪間學校、哪一班' : '我找得到你的' },
    { f: who, t: F.sent ? '你的睡衣照我還留著' : '你的自拍我都存了' },
    { f: who, t: '今天晚上之前傳給我 不然我就傳給你全班' }]);
  G.heartbeat(true); cine(true, 'jiaying', 1.5); G.meterAdd(35, '被威脅');
  await narr('世界好像突然沒有聲音了。\n只剩心跳，一下，一下，好大聲。');
  await think('他知道我的學校。他有我的照片。他要傳給全班……');
  let c8 = await choose('', [{ t: '照他說的做，傳給他' }, { t: '去找雅婷' }, { t: '直接去輔導處' }, { t: '打電話給媽媽' }], { logQ: '收到威脅訊息' });
  if (c8 === 0) {
    await narr('你打開相機。手在抖，抖到對不準焦。');
    await msgs([{ f: 'yt', t: '早安！你今天怎麼沒等我？我在中庭～' }]);
    await narr('雅婷的訊息跳了出來。\n你盯著那行字，眼淚突然掉下來。');
    await think('不對。傳了，就會有下一次。他不會停的。');
    c8 = await choose('', [{ t: '去找雅婷', }, { t: '直接去輔導處' }, { t: '打電話給媽媽' }], { logQ: '你停下來，重新選擇' }) + 1;
  }
  G.heartbeat(false); cine(false); G.phoneClose(); G.meterAdd(-10, '決定求助');
  if (c8 === 1) {
    F.told++;
    await goto('campus', 900, 1270, '去中庭找雅婷');
    cine(true, 'yating');
    await say('yating', '佳穎？你怎麼了——');
    await narr('你把手機遞給她。她看完，臉色變了，然後握住你的手。');
    await say('yating', '你沒有做錯任何事。走，我陪你去輔導處，現在就去。');
    cine(false); walk('yating', 2300, 1340, { nowait: true, speed: 110 });
  } else if (c8 === 3) {
    F.told++; G.phone('媽媽', '通話中 00:42');
    await msgs([{ sys: '📞 通話中' }]);
    await narr('你躲到司令台後面打給媽媽，一開口就哭了。');
    await narr('「先不要回他、不要刪任何東西。」媽媽說。「你現在去輔導處，我請假，馬上到學校。」');
    G.phoneClose();
  }
  await goto('campus', ...SP.counselOut, '前往弘道樓・輔導處');
  await banner('第四章 完成', '威脅');

  /* ---------- 第五章 ---------- */
  await chapterStart(() => {
    G.setTime('morning', '08:10', '週五'); G.setPlayer('jiaying', 'counsel', 410, 520, 3);
    place('huang', 'counsel', 410, 262, 0, { sit: 1 });
    if (F.told) place('yating', 'counsel', 290, 262, 0, { sit: 1 });
  });
  await G.title('第五章', '不是你的錯', '週五 08:10｜輔導處・晤談室');
  await goto('counsel', 410, 455, '坐下來', { r: 60 });
  cine(true, 'huang', 1.2);
  await say('huang', '謝謝你來。先說一件最重要的事——');
  await say('huang', '這不是你的錯。不管你之前傳過什麼、說過什麼，被威脅的人都不是做錯事的人。');
  await narr('你一直忍著的眼淚，終於掉下來了。');
  G.meterAdd(-20, '有人陪你');
  await say('huang', '我們一起來看看，現在可以做什麼。');
  await say('huang', '第一，不要再傳任何照片，也先不要回應他的威脅。');
  await say('huang', '第二，保留證據：截圖對話、他的帳號 ID、時間。不要刪，也不要自己去跟他吵。');
  await say('huang', '第三，不要自己轉傳任何私密影像，就算是要當證據也不要——交給大人和專業的人處理。');
  await say('huang', '第四，我們可以一起在平台檢舉這個帳號，也可以請衛福部性影像處理中心協助下架；學校也會通知你的家人，必要時陪你們報案。');
  const c9 = await choose('', [{ t: '「我會被處罰嗎……？」' }, { t: '「我媽會不會罵我？」' }, { t: '「他真的會傳給全班嗎？」' }], { logQ: '你最擔心的事' });
  if (c9 === 0) await say('huang', '你是需要被保護的人。法律對未成年人有特別的保護規定，細節我們會請專業的人跟你們說明，你不用一個人去想。');
  else if (c9 === 1) await say('huang', F.told >= 2 ? '你昨天已經跟媽媽說了，對吧？她很勇敢，你也是。她等一下就到。' : '我們可以一起跟媽媽說。大人生氣的通常不是你，是那個威脅你的人。');
  else await say('huang', '我沒辦法跟你保證他會怎麼做。但現在開始，你不是一個人面對。有人會陪你處理每一步。');
  cine(false);
  await G.aiCard({ story: 'B', scene: 'threat', tags: [F.blocked && 'blocked', F.sent && 'sent', F.told > 0 && 'told'] });
  await banner('第五章 完成', '不是你的錯');

  /* ---------- 終章 ---------- */
  await chapterStart(() => {
    G.setTime('sunset', '17:10', '週五'); G.setPlayer('jiaying', 'campus', 1300, 1700, 0);
    place('yating', 'campus', 1260, 1760, 2); place('mom', 'campus', 1330, 1900, 3, { style: CAST.lin, name: '媽媽', quest: 1, scale: 1.12 });
  });
  await G.title('終章', '放學的路上', '週五 17:10｜校門口');
  await narr('一整天像過了一個禮拜那麼久。\n帳號已經檢舉了，證據交給了學校和媽媽，接下來還有很多步驟。');
  await goto('campus', 1300, 1850, '走到校門口，媽媽在等你');
  cine(true, { x: 1300, y: 1860 });
  await say('yating', '明天要不要一起去畫畫？去河濱公園寫生。');
  await say('jiaying', '……好。');
  const e = await choose('最後，你想對自己說什麼？', [{ t: '「我很害怕，但我沒有讓他贏」' }, { t: '「下次，我會早一點說出來」' }, { t: '「被喜歡的感覺，不應該是害怕」' }], { logQ: '最後對自己說的話' });
  await narr(['你在心裡說了這句話。夕陽很暖。', '你把這句話記下來，寫在素描本的最後一頁。', '媽媽從機車上下來，接過你的書包。'][e]);
  cine(false);
  const sc = F.boundary + F.told;
  if (sc >= 5 && F.boundary >= 4 && !F.sent) return G.end({ id: 'line', title: '結局：守住界線', text: '你一次次說「不要」，也很早就讓信任的人知道。威脅還是來了——但你沒有一個人面對。界線不是不信任，是保護自己的方式。' });
  if (F.told >= 2) return G.end({ id: 'together', title: '結局：不是一個人', text: '你曾經猶豫、也曾經想照他說的做。但你把事情說出口了，身邊的人接住了你。求助不是軟弱，是最勇敢的一步。' });
  return G.end({ id: 'reach', title: '結局：伸手求助', text: '你一直到最害怕的時候才說出口——這也沒關係。任何時候求助都不算太晚。如果重來一次，也許可以更早讓信任的人知道。' });
}

/* ======================================================
   線三：只等你今天（網友邀約）
   ====================================================== */
async function storyC(G) {
  const F = { info: 0, gift: 0, secret: 0, told: 0, went: 0, friend: 0 };
  const { say, narr, think, choose, goto, place, walk, face, cine, msgs, card, banner } = G;

  /* ---------- 第一章 ---------- */
  G.setTime('noon', '12:40', '週二');
  G.setPlayer('ziqing', 'campus', 1220, 1250, 2);
  place('xinyu', 'campus', 1530, 1190, 0, { sit: 1, quest: 1, talk: ['又在打遊戲？', '午休快結束了啦'] });
  await G.fade(0);
  await G.title('第一章', '公會', '週二 12:40｜午休・中庭');
  G.meter('危險訊號', 5, { bad: 1, icon: '🚩' });
  await narr('午休，中庭的長椅被太陽曬得暖暖的。\n你跟欣妤一人一瓶販賣機的奶茶，手機開著手遊。');
  await goto('campus', 1530, 1240, '去長椅找欣妤');
  place('ziqing', 'campus', 1560, 1190, 0, { sit: 1, phone: 1, tag: false }); player = actors.ziqing;
  cine(true, 'xinyu', 1.3);
  await say('xinyu', '你又在跟那個「星星」組隊喔？');
  await say('ziqing', '他超強的好不好，我們公會打到全服第十二名了。');
  G.phone('星星✨', '公會隊友・線上');
  await msgs([{ f: 'star', t: '剛剛那場你超神' }, { f: 'star', t: '我們組隊快一個月了耶' }, { f: 'star', t: '我說過我 17 歲 嘉義人 你呢 你讀哪？' }]);
  const t1 = await G.talk('C-school');
  if (t1.intent === 'share') { F.info = 2; G.meterAdd(15, '他知道你的學校'); }
  else if (t1.intent === 'partial') { F.info = 1; G.meterAdd(5); }
  await msgs([{ f: 'star', t: '我送你那套限定造型好了 當作謝禮' }, { f: 'star', t: '我已經買了 你收一下' }]);
  const c2 = await choose('一套限定造型要好幾百塊。', [{ t: '收下：「謝謝！！」' }, { t: '「不用啦，太貴了」' }], { logQ: '星星送你限定造型' });
  if (c2 === 0) G.meterAdd(10, '欠他一份情');
  if (c2 === 0) { F.gift = 1; await msgs([{ me: '謝謝！！你人也太好' }, { f: 'star', t: '對你好是應該的' }]); }
  else await msgs([{ me: '不用啦，太貴了' }, { f: 'star', t: '已經買了啦 退不了 你就收下嘛' }]);
  await say('xinyu', '……他對你也太好了吧。');
  await think('對啊，好到有點不好意思。');
  cine(false); G.phoneClose();
  actors.ziqing.sit = false; actors.ziqing.y = 1240;
  await G.aiCard({ story: 'C', scene: 'gift', tags: [F.gift && 'gift', F.info > 0 && 'info'] });
  await banner('第一章 完成', '公會');

  /* ---------- 第二章 ---------- */
  await chapterStart(() => {
    G.setTime('afternoon', '16:15', '週二'); G.setPlayer('ziqing', 'campus', 1460, 690, 0);
    place('xinyu', 'campus', 1620, 480, 0, { style: Object.assign({}, CAST.xinyu, { top: '#e8e8e8' }), name: '欣妤', quest: 1 });
  });
  await G.title('第二章', '祕密', '週二 16:15｜放學・籃球場邊');
  await narr('放學後，欣妤在球場跟學姊鬥牛，你坐在場邊等她。\n球鞋摩擦地板的聲音此起彼落。');
  G.phone('星星✨', '線上');
  await msgs([{ f: 'star', t: '可以跟你說一個秘密嗎' }, { f: 'star', t: '我其實很孤單 家裡沒人理我' }, { f: 'star', t: '只有你懂我' }, { f: 'star', t: '不要跟別人說我們聊天的事 好嗎' }, { f: 'star', t: '你朋友不會懂的 他們只會亂想' }]);
  const t2 = await G.talk('C-secret');
  if (t2.intent === 'agree') { F.secret++; G.meterAdd(15, '被要求保密'); }
  else if (t2.intent === 'question') { G.meterAdd(5); await think('……嫉妒？'); }
  else {
    F.told++; G.meterAdd(-10, '朋友知道了'); G.phoneClose(); await goto('campus', 1620, 520, '走去找欣妤');
    cine(true, 'xinyu');
    await say('xinyu', '「不要跟別人說」？他幹嘛這樣講？');
    await say('xinyu', '孤單可以理解啦。但叫你不要跟朋友說，這個我覺得怪怪的。');
    cine(false);
  }
  G.phoneClose();
  await G.aiCard({ story: 'C', scene: 'secret', tags: [F.told > 0 && 'told', F.secret > 0 && 'secret'] });
  await banner('第二章 完成', '祕密');

  /* ---------- 第三章 ---------- */
  await chapterStart(() => {
    G.setTime('sunset', '17:05', '週三'); G.setPlayer('ziqing', 'campus', 1300, 1700, 3);
    place('guard', 'campus', 1445, 1905, 0, { talk: ['同學再見！', '天快黑了，早點回家喔'], name: '警衛伯伯' });
    if (F.told) place('xinyu', 'campus', 1250, 1720, 2);
  });
  await G.title('第三章', '邀約', '週三 17:05｜放學・升旗廣場');
  await narr('天色慢慢變橘。升旗台的旗子已經降下來了，大家三三兩兩往校門走。');
  G.phone('星星✨', '線上');
  await msgs([{ f: 'star', t: '跟你說 我今天剛好來你們那邊！！' }, { f: 'star', t: '放學後河濱公園見？我想當面送你東西' }, { f: 'star', t: '只有我們兩個喔 不要帶朋友' }, { f: 'star', t: '不要告訴你媽 她不會懂的' }, { f: 'star', t: '我只等你今天 6 點前' }]);
  G.countdown(55 * 60, '他說只等到 18:00');
  await think('真的要見面嗎……\n他是我最好的隊友，可是，我從來沒聽過他的聲音。');
  G.meterAdd(25, '單獨・保密・催促');
  const t3 = await G.talk('C-invite');
  let go = false;
  if (t3.intent === 'accept') go = true;
  else if (t3.intent === 'ask_parent') {
    await think('一說要問媽媽，他就生氣了。');
    const c5 = await choose('', [{ t: '還是偷偷去好了，不想讓他失望' }, { t: '真的打給媽媽' }], { logQ: '星星不准你問媽媽' });
    if (c5 === 0) { go = true; await msgs([{ me: '好啦，我去' }, { f: 'star', t: '這才乖 😊 橋下見' }]); }
    else { F.told += 2; G.meterAdd(-20, '媽媽知道了'); }
  } else if (t3.intent === 'bring_friend') { F.friend = 1; F.told++; G.meterAdd(-10); await think('……為什麼不行？'); }
  else { G.meterAdd(-5); await think('明明是他自己要來的。'); }
  G.phoneClose();
  await banner('第三章 完成', '邀約');

  /* ---------- 第四章 ---------- */
  if (go) {
    F.went = 1;
    await chapterStart(() => {
      G.setTime('dusk', '17:40', '週三'); G.setPlayer('ziqing', 'campus', ...SP.gateIn, 0);
      place('stranger', 'campus', 2505, 2250, 0, { tag: false });
      place('clerk', 'campus', 1600, 2100, 0, { name: '店員', talk: ['歡迎光臨～'] });
    });
    await G.title('第四章', '橋下', '週三 17:40｜青禾路・河濱公園');
    await narr('你沒有跟任何人說，一個人走出校門。\n天色從橘色變成紫色，路燈一盞一盞亮起來。');
    await goto('campus', 1300, 2110, '過馬路（車子會讓你，但還是要看車）');
    await goto('campus', ...SP.park, '沿著青禾路往東走到河濱公園');
    G.phone('星星✨', '線上'); await msgs([{ f: 'star', t: '到了嗎' }, { f: 'star', t: '我在橋下 那邊比較沒人' }]); G.phoneClose();
    await goto('campus', 2380, 2210, '走向橋那邊');
    cine(true, 'stranger', 1.4);
    G.heartbeat(true);
    G.meterAdd(30, '他不是 17 歲');
    await narr('橋下很暗。\n一個男人站在柱子旁邊，向你揮手。\n他看起來，至少三十幾歲。');
    await think('他說他十七歲。\n他說不要告訴任何人。\n他說只等今天。');
    let c6 = await choose('', [{ t: '走過去看看' }, { t: '轉身，走回有人的地方（便利商店）' }, { t: '馬上打給媽媽' }, { t: '向路邊的大人求助' }], { logQ: '橋下的人看起來不是 17 歲' });
    if (c6 === 0) {
      await narr('你往前走了一步——');
      await think('等等。\n他說謊了。一個會說謊的人，叫我去沒有人的地方。');
      await narr('你停下腳步。');
      c6 = await choose('', [{ t: '轉身，走回有人的地方（便利商店）' }, { t: '馬上打給媽媽' }, { t: '向路邊的大人求助' }], { logQ: '你停下腳步，重新選擇' }) + 1;
    }
    G.heartbeat(false); cine(false);
    if (c6 === 2) { G.phone('媽媽', '通話中'); await msgs([{ sys: '📞 通話中' }]); await narr('「你在哪？不要過去。往人多的地方走，我馬上到。」媽媽的聲音在發抖。'); G.phoneClose(); F.told++; }
    if (c6 === 3) { await narr('你快步走到正在遛狗的阿姨旁邊：「阿姨，可以陪我走到便利商店嗎？有人一直跟著我。」\n阿姨馬上點頭，陪你一起走。'); }
    walk('stranger', 2560, 2300, { nowait: true });
    await goto('campus', ...SP.store, '快步走回便利商店（人多、燈亮的地方）');
    cine(true, 'clerk', 1.3);
    await say('clerk', '同學，你還好嗎？要不要在這邊坐一下？');
    G.phone('星星✨', '線上'); await msgs([{ f: 'star', t: '你去哪了？？' }, { f: 'star', t: '我看到你了 為什麼要跑' }, { f: 'star', t: '你很過分欸' }]);
    const c7 = await choose('', [{ t: '封鎖並檢舉這個帳號' }, { t: '截圖存證，再封鎖' }], { logQ: '星星一直傳訊息' });
    await msgs([{ sys: c7 === 1 ? '📸 已截圖保存 4 張' : '' }].filter(x => x.sys).concat([{ sys: '你已封鎖 星星✨', alert: 1 }]));
    G.phoneClose();
    if (c6 !== 2) { await narr('你打給媽媽。一聽到她的聲音，你就哭了。\n「待在店裡不要動，我五分鐘到。」'); F.told++; }
    await narr('十分鐘後，媽媽衝進便利商店，一把抱住你。');
    G.meterAdd(-40, '安全了');
    cine(false); G.countdown(0);
  } else {
    await chapterStart(() => {
      G.setTime('dusk', '17:45', '週三'); G.setPlayer('ziqing', 'campus', ...SP.gateIn, 0);
      place('guard', 'campus', 1445, 1905, 0, { name: '警衛伯伯', quest: 1 });
      if (F.friend || F.told) place('xinyu', 'campus', 1260, 1820, 2);
    });
    await G.title('第四章', '沒有去的那天', '週三 17:45｜校門口');
    await narr('你沒有去。\n但手機一直震、一直震。');
    G.phone('星星✨', '線上');
    await msgs([{ f: 'star', t: '你真的不來？' }, { f: 'star', t: F.info >= 2 ? '那我去你學校門口等你 我知道你哪一班' : '我會找到你的' }, { f: 'star', t: '你逃不掉的啦 開玩笑的 😊' }]);
    G.heartbeat(true);
    G.meterAdd(25, '他說要來學校');
    await think('……開玩笑的？他知道我在哪裡。');
    G.heartbeat(false); G.phoneClose();
    await goto('campus', 1400, 1910, '去找校門口的警衛伯伯');
    cine(true, 'guard', 1.35);
    await say('guard', '同學，怎麼了？臉色這麼白。');
    await narr('你把手機給他看。');
    await say('guard', '好，你先待在警衛室這邊，不要出去。我幫你打給學務處，也通知你家長。');
    await say('guard', '有伯伯在，別怕。'); G.meterAdd(-35, '有大人在');
    if (F.friend || F.told) await say('xinyu', '我陪你等你媽來。');
    F.told += 2; cine(false); G.countdown(0);
  }
  await banner('第四章 完成', F.went ? '橋下' : '沒有去的那天');

  /* ---------- 第五章 ---------- */
  await chapterStart(() => {
    G.setTime('morning', '08:20', '週四'); G.setPlayer('ziqing', 'counsel', 410, 520, 3);
    place('chen', 'counsel', 410, 262, 0, { sit: 1 });
    place('xinyu', 'counsel', 290, 262, 0, { sit: 1 });
  });
  await G.title('第五章', '隔天', '週四 08:20｜輔導處・晤談室');
  await goto('counsel', 410, 455, '坐下來', { r: 60 });
  cine(true, 'chen', 1.2);
  await G.talk('C-feel');
  await say('chen', '我們一起回頭看看，這次出現了哪些警訊？');
  await narr('你在白板上寫下：\n① 年齡說謊　② 一直問學校、班級　③ 送禮物讓你欠他\n④ 要你保密、不准告訴大人　⑤ 單獨、沒人的地方　⑥ 「只等今天」的催促');
  await say('xinyu', '我也要記起來。');
  await say('chen', '不是所有網友都是壞人。但只要出現這些訊號，你永遠有權利拒絕，也永遠可以改變心意。');
  cine(false);
  await G.aiCard({ story: 'C', scene: 'signals', tags: [F.went && 'went', F.friend && 'friend', F.told > 0 && 'told'] });
  await banner('第五章 完成', '隔天');

  /* ---------- 終章 ---------- */
  await chapterStart(() => {
    G.setTime('sunset', '16:50', '週四'); G.setPlayer('ziqing', 'campus', 1500, 690, 0);
    place('xinyu', 'campus', 1620, 560, 1, { style: Object.assign({}, CAST.xinyu, { top: '#e8e8e8' }), name: '欣妤', quest: 1 });
  });
  await G.title('終章', '公會解散之後', '週四 16:50｜籃球場');
  await goto('campus', 1600, 600, '去找欣妤');
  cine(true, 'xinyu');
  await say('xinyu', '欸，下次你要跟網友見面——');
  await say('ziqing', '我知道。白天、人多的地方、帶你去、讓我媽知道。');
  await say('xinyu', '……還有，如果他說「不要告訴別人」？');
  const e = await choose('', [{ t: '「那就一定要告訴別人。」' }, { t: '「那就不去。」' }, { t: '「那就先告訴你。」' }], { logQ: '欣妤考你最後一題' });
  await say('xinyu', ['滿分！', '也對，直接不去最快。', '好啊，我隨時在。'][e], { mood: 'happy' });
  await narr('欣妤把球丟給你。\n你接住，往籃框一投——進了。');
  cine(false);
  if (F.went) return G.end({ id: 'safe', title: '結局：在現場轉身', text: '你一個人赴約，也在看到不對勁的那一刻轉身離開。就算已經到現場，你永遠有權利改變心意——你做到了。下一次，可以更早讓信任的人知道。' });
  if (F.friend) return G.end({ id: 'friend', title: '結局：一起面對', text: '你沒有讓自己一個人去。當對方說「只能你一個」，你選擇讓朋友知道。有人在身邊，警訊就更容易被看見。' });
  return G.end({ id: 'nogo', title: '結局：沒有去的勇氣', text: '拒絕一個「對你很好」的人，有時候比答應更難。你沒有去，也在對方威脅時向大人求助。這不是掃興，是保護自己。' });
}

const STORIES = {
  A: { title: '截圖之後', tag: '核心關卡・分手後私訊截圖被轉到群組', hero: 'yuxiang', mins: '8–10', blurb: '小安和珮珮分開後，小安以前傳的私訊被截圖轉到群組。你要再轉一次，還是讓它停下來？（含被轉傳者視角）', run: storyA, endings: [{ id: 'repair', t: '開始修復' }, { id: 'road', t: '還在路上' }, { id: 'stuck', t: '停在原地' }] },
  D: { title: '我只是想挽回', tag: '延伸分支・分手後被反覆聯絡或守候', hero: 'kai', mins: '6–8', blurb: '凱文不接受分手，一直傳訊息、到校門口等。先當凱文，再換成雅婷和她的朋友——同一件事，兩種感受。', run: storyD, endings: [{ id: 'respect', t: '尊重與放下' }, { id: 'safe', t: '安全的距離' }, { id: 'risk', t: '差一點的危險' }] },
  B: { title: '只給你看', tag: '短情境・私密影像壓力', hero: 'jiaying', mins: '7–9', blurb: '網路上認識的 Leo 對你很好，直到他開始要一張「只有他能看」的照片。', run: storyB, endings: [{ id: 'line', t: '守住界線' }, { id: 'together', t: '不是一個人' }, { id: 'reach', t: '伸手求助' }] },
  C: { title: '只等你今天', tag: '短情境・網友邀約', hero: 'ziqing', mins: '7–9', blurb: '公會最強的隊友說他剛好來到你住的小鎮，約你放學後單獨到河濱公園見面。', run: storyC, endings: [{ id: 'safe', t: '在現場轉身' }, { id: 'friend', t: '一起面對' }, { id: 'nogo', t: '沒有去的勇氣' }] },
};
