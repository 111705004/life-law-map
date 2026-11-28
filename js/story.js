'use strict';
/* =========================================================
   story.js — 三條劇情線（虛構）。法律說明皆為待審定示範文字。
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
   線一：群組裡的烏龜（言語衝突與群組起鬨）
   ====================================================== */
async function storyA(G) {
  const F = { mock: 0, care: 0, stand: 0, honest: 0, dm: 0, promise: 0 };
  const { say, narr, think, choose, goto, place, walk, face, cine, msgs, card, banner } = G;

  /* ---------- 第一章 ---------- */
  G.setTime('morning', '07:38', '週一');
  G.setPlayer('yuxiang', 'campus', ...SP.gateOut, 3);
  place('guard', 'campus', 1445, 1905, 0, { talk: ['同學早！', '騎車騎慢一點喔', '今天比較冷，外套穿好'], name: '警衛伯伯' });
  place('azhe', 'campus', 580, 1770, 1, { quest: 1 });
  place('zhihao', 'campus', 620, 1790, 1);
  await G.fade(0);
  await G.title('第一章', '鐘響之前', '週一 07:38｜青禾路・校門口');
  G.meter('小安的心情', 60);
  await narr('十一月的小鎮，早上有點涼。\n校門前的青禾路上，機車一台接一台，對面早餐店的鐵板滋滋作響。');
  await think('又是禮拜一……數學作業最後兩題根本沒寫。');
  await narr('口袋裡的手機震了一下。');
  G.phone('阿哲', '高二3班');
  await msgs([{ f: 'azhe', t: '到了沒' }, { f: 'azhe', t: '車棚等你' }, { f: 'azhe', t: '有好東西給你看 😂😂' }]);
  G.phoneClose();
  await goto('campus', ...SP.shed, '到學生車棚找阿哲（WASD／方向鍵移動，Shift 跑步）');
  cine(true, 'azhe'); face('azhe', 'yuxiang'); face('zhihao', 'yuxiang');
  await say('azhe', '欸宇翔！快過來快過來。', { mood: 'happy' });
  await say('yuxiang', '幹嘛啦，一大早。');
  await say('azhe', '昨天體育課跑八百，小安跑到一半自己絆倒，眼鏡直接飛出去——我有錄到。', { mood: 'happy' });
  await say('zhihao', '真的超扯，他還趴在地上摸眼鏡。');
  await narr('阿哲把手機轉過來。\n畫面裡，小安趴在跑道上，手在地上摸來摸去。旁邊有人在笑，鏡頭晃得很厲害。');
  await say('azhe', '超好笑的啦，我等一下丟班群。');
  const t1 = await G.talk('A-tease');
  if (t1.intent === 'cheer') { F.mock++; G.meterAdd(-10, '影片要被傳出去了'); }
  else if (t1.intent === 'stop') { F.care++; F.stand++; await think('……他會聽進去嗎？'); }
  else if (t1.intent === 'question') { F.care++; await think('……真的不會怎樣嗎？'); }
  else { await think('我其實只是不知道該說什麼。'); }
  SFX.bell();
  await narr('噹——噹——\n早自習的鐘聲從至善樓那邊傳過來。');
  await say('azhe', '走啦走啦，林老師今天要抽查聯絡簿。');
  cine(false);
  walk('azhe', 740, 1100, { nowait: true, speed: 130 }); walk('zhihao', 760, 1110, { nowait: true, speed: 130 });
  await goto('campus', ...SP.classOut, '走到至善樓，進高二3班教室');
  G.remove('azhe'); G.remove('zhihao');
  fillClass(['0,0', '3,2', '4,2', '5,2']);
  place('xiaoan', 'classroom', ...seat(0, 0), 3, { sit: 1, talk: ['……早。', '（他把影片的事當作沒發生，一直盯著課本）'] });
  place('azhe', 'classroom', ...seat(4, 2), 3, { sit: 1, talk: ['等下下課再說啦', '你數學寫完沒，借我看'] });
  place('zhihao', 'classroom', ...seat(5, 2), 3, { sit: 1 });
  place('lin', 'classroom', 680, 196, 0, { talk: ['聯絡簿放桌上喔', '宇翔，坐好'] });
  await goto('classroom', 610, 330, '走到自己的座位（第 4 排）', { r: 50 });
  cine(true, 'lin', 1.15);
  await say('lin', '早自習安靜喔。第一節數學小考，聯絡簿等一下我收。');
  await say('lin', '小安，你今天怎麼坐到前面來了？');
  await say('xiaoan', '……前面比較看得到黑板。');
  await narr('教室後面有人「噗」地笑了一聲。');
  await think('小安平常都坐最後面靠窗的。');
  cine(false);
  await banner('第一章 完成', '鐘響之前');

  /* ---------- 第二章 ---------- */
  await chapterStart(() => {
    G.setTime('noon', '12:20', '週一');
    G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0);
    place('auntie', 'campus', 2040, 1712, 0, { quest: 1, talk: ['同學，要什麼？', '排隊喔排隊喔'] });
    for (let i = 0; i < 6; i++) place('cs' + i, 'campus', 2000 + i * 22 - 60, 1740 + (i % 2) * 18, 3, { style: randStudent(), tag: false });
  });
  await G.title('第二章', '已讀 38', '週一 12:20｜午休前・福利社');
  await narr('第四節一下課，整棟至善樓的人都往福利社衝。\n走廊上有人邊跑邊喊「幫我買一份！」');
  await goto('campus', ...SP.shop, '去福利社買午餐');
  cine(true, 'auntie');
  await say('auntie', '同學，要什麼？今天雞排便當有加滷蛋喔。');
  await choose('', ['雞排便當', '菠蘿麵包＋紅茶', '茶葉蛋就好，省錢'], { log: false });
  await say('auntie', '好～拿去，小心燙。');
  cine(false);
  await narr('你才剛接過便當，手機就連震了好幾下。');
  G.phone('高二3班 🏫', '38 位成員');
  await msgs([{ f: 'azhe', img: '▶ 影片｜小安八百公尺.mp4　0:12' }, { f: 'azhe', t: '本班短跑王 🐢' }, { f: 'zhihao', t: '哈哈哈哈哈哈哈哈' }, { f: 'pei', t: '笑死 眼鏡飛出去' },
    { f: 'zhihao', stk: '🐢' }, { f: 'kai', t: '重播十次了' }, { f: 'azhe', t: '@宇翔 你早上不是也笑超大聲 出來講話' }, { sys: '已讀 38' }]);
  await think('小安也在這個群組裡。\n他一定也看到了。');
  const t2 = await G.talk('A-group');
  if (t2.intent === 'mock') { F.mock += 2; G.meterAdd(-20, '又多一個人笑他'); }
  else if (t2.intent === 'stop' || t2.intent === 'support') { F.stand += 2; G.meterAdd(10, '有人站出來'); await think('群組安靜了三秒，然後又開始聊別的。\n影片還在——但至少有人說話了。'); }
  else if (t2.intent === 'deflect') { F.stand += 1; G.meterAdd(5); await think('話題被岔開了。影片還在。'); }
  else if (t2.intent === 'attack') { F.stand += 1; await think('我好像讓場面更僵了……但我真的看不下去。'); }
  else { G.meterAdd(-8, '沒有人替他說話'); await think('影片底下的笑臉，數字一直在跳。'); }
  G.phoneClose();
  await goto('campus', ...SP.bench, '回教室（會經過中庭）');
  place('xiaoan', 'campus', 890, 1190, 0, { sit: 1, down: 1, mood: 'sad', phone: 1, quest: 1 });
  cine(true, 'xiaoan');
  await narr('中庭的鳳凰木下，小安一個人坐在長椅上。\n他手上拿著一個菠蘿麵包，沒有咬，眼睛一直盯著手機。');
  await think('他在看群組嗎……');
  const c3 = await choose('', [{ t: '坐過去' }, { t: '假裝沒看到，走過去' }], { logQ: '中庭遇到一個人的小安' });
  if (c3 === 0) {
    await say('yuxiang', '欸……你午餐只吃這個喔？');
    await say('xiaoan', '……嗯。', { mood: 'sad' });
    await narr('他把手機螢幕翻過去，蓋在腿上。');
    await say('xiaoan', '你們……是不是都覺得我很好笑。', { mood: 'sad' });
    const t3 = await G.talk('A-bench');
    if (t3.intent === 'apologize') { F.care += 2; F.honest++; G.meterAdd(15, '有人承認了'); await narr('小安抬起頭看了你一眼。'); }
    else if (t3.intent === 'comfort' || t3.intent === 'offer_help') { F.care += 2; G.meterAdd(10, '他不是一個人'); }
    else if (t3.intent === 'minimize') { F.care += 1; await think('我好像說錯話了。'); }
    else { G.meterAdd(-5); await narr('遠處球場有人在喊「傳球！傳球！」'); }
  } else {
    F.care -= 1; G.meterAdd(-5); await narr('你從他旁邊走過去。\n小安低著頭，耳機線垂在手上，沒有插進手機。');
    await think('……算了。又不是我錄的。');
  }
  cine(false);
  await G.aiCard({ story: 'A', scene: 'video', tags: [F.mock > 0 && 'mock', F.stand > 0 && 'stand', F.care > 0 && 'care', F.mock <= 0 && F.stand <= 0 && 'silent'] });
  await banner('第二章 完成', '已讀 38');

  /* ---------- 第三章 ---------- */
  await chapterStart(() => {
    G.setTime('afternoon', '15:55', '週一');
    G.setPlayer('yuxiang', 'classroom', 900, 620, 3);
    fillClass(['0,0', '1,0', '2,0', '3,0', '4,0', '5,0'], .3, 1);
    place('xiaoan', 'classroom', 300, 236, 1, { talk: ['……', '（他握著掃把，指節發白）'] });
    place('azhe', 'classroom', 420, 166, 3); place('zhihao', 'classroom', 520, 176, 0);
    place('pei', 'classroom', 600, 236, 1, { style: CAST.ziqing, name: '珮珮' });
  });
  await G.title('第三章', '黑板上的烏龜', '週一 15:55｜打掃時間・高二3班');
  await narr('打掃時間。\n窗外的陽光斜斜照進來，有人在拖地，有人假裝在掃，其實在偷滑手機。');
  await goto('classroom', 760, 240, '把垃圾袋拿去講台旁的回收桶', { r: 46 });
  cine(true, { x: 420, y: 200 }, 1.25);
  await narr('黑板上多了一隻粉筆畫的烏龜。\n烏龜殼上寫著兩個大字——「安號」。');
  await say('azhe', '欸小安！你的專屬座駕，不用謝！', { mood: 'happy' });
  await say('zhihao', '叭叭——烏龜要發車囉！');
  await narr('幾個人笑成一團。\n小安站在原地，手裡的掃把握得很緊。');
  const c5 = await choose('', [{ t: '跟著笑' }, { t: '走上講台，把黑板擦掉' }, { t: '拉阿哲：「欸，別玩了，去打球啦」' }, { t: '站著不動' }], { logQ: '阿哲在黑板畫烏龜嘲笑小安' });
  if (c5 === 0) { F.mock++; await narr('笑聲裡也有你的。\n小安把掃把放回櫃子，一句話也沒說，走出教室。'); await walk('xiaoan', 980, 700, { speed: 120 }); G.remove('xiaoan'); }
  else if (c5 === 1) {
    F.stand += 2; await walk('yuxiang', 430, 175, { speed: 110 });
    await narr('你走上講台，拿起板擦。');
    await say('azhe', '欸你幹嘛啦？');
    await say('yuxiang', '很無聊欸。');
    await narr('黑板上的烏龜變成一團白白的粉筆灰。\n教室安靜了一下，只剩電扇在轉。');
    G.bubble('xiaoan', '……', 2.4); await think('心跳好快。原來站出來是這種感覺。');
  } else if (c5 === 2) {
    F.stand += 1; await say('yuxiang', '欸阿哲，別玩了，去打球啦，等一下場地被高三搶走。');
    await say('azhe', '……好啦好啦。'); await narr('話題被岔開了。\n但黑板上的烏龜還在。小安默默走上去，把它擦掉。');
  } else { await narr('你站著沒動。\n笑聲過了好一陣子才停下來。'); await think('如果我說點什麼，下一個被畫在黑板上的，會不會就是我？'); }
  cine(false); player.ghost = false;
  await goto('campus', ...SP.court, '跟阿哲去籃球場');
  place('azhe', 'campus', 1660, 590, 1);
  cine(true, 'azhe');
  if (F.stand > 0) {
    const t4 = await G.talk('A-court');
    if (t4.intent === 'principle') { F.stand++; await think('「大家都在玩」——\n但小安沒有在玩。'); }
    else if (t4.intent === 'empathy') { F.care++; await narr('阿哲沒有再說話，把球投出去。\n沒進。'); }
    else if (t4.intent === 'backdown') { F.stand--; await think('說出「隨便說說」的時候，我自己都不太相信。'); }
    else { await think('我是不是太衝了……'); }
  } else {
    await say('azhe', '晚上群組有好戲，志豪說要搞個投票。', { mood: 'happy' });
    await say('yuxiang', '什麼投票？');
    await say('azhe', '你就等著看。');
    await think('不知道為什麼，我有種不太好的預感。');
  }
  cine(false);
  await banner('第三章 完成', '黑板上的烏龜');

  /* ---------- 第四章 ---------- */
  await chapterStart(() => { G.setTime('night', '21:05', '週一'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0); G.remove('azhe'); });
  await G.title('第四章', '晚自習', '週一 21:05｜晚自習下課前・中庭');
  await narr('高二的晚自習。\n至善樓的窗戶一格一格亮著，中庭只剩販賣機在發光。');
  await think('寫了一整晚的考古題，腦袋好脹。買個飲料吧。');
  await goto('campus', ...SP.vend, '去中庭的販賣機買飲料');
  await narr('罐裝紅茶「咚」地掉下來。\n同時，手機又開始瘋狂震動。');
  G.phone('高二3班 🏫', '38 位成員');
  await msgs([{ f: 'zhihao', t: '📊 投票：幫小安取新外號' }, { f: 'zhihao', t: '🐢 烏龜　🐌 蝸牛　🦥 樹懶' }, { sys: '凱文 已投票' }, { sys: '珮珮 已投票' },
    { f: 'azhe', t: '樹懶 哈哈哈哈 太像了吧' }, { f: 'pei', t: '蝸牛啦 比較可愛' }, { f: 'azhe', t: '@宇翔 快投 就差你' }, { wait: 900 }, { sys: '小安 已退出群組', alert: 1 }, { f: 'zhihao', t: '蛤 他退了' }, { f: 'azhe', t: '玻璃心喔 😂' }]);
  await think('……他退出了。');
  const c7 = await choose('', [{ t: '投票' }, { t: '在群組說：「他都退了，可以停了吧」' }, { t: '私訊小安' }, { t: '關掉手機' }], { timer: 14, def: 3, timerText: '阿哲 tag 你：「就差你」', logQ: '群組發起外號投票，小安退群' });
  G.meterAdd(-15, '他退出了群組');
  if (c7 === 0) { F.mock += 2; G.meterAdd(-10); await msgs([{ sys: '你 已投票' }, { f: 'azhe', t: '讚啦' }]); await think('按下去的那一秒，我就有點後悔了。'); }
  else if (c7 === 1) { F.stand += 2; await msgs([{ me: '他都退了，可以停了吧' }, { f: 'zhihao', t: '……' }, { f: 'pei', t: '好啦 我收回' }, { f: 'azhe', t: '你今天真的很怪欸' }, { sys: '志豪 結束了投票' }]); await think('手在抖。但我不後悔。'); }
  else if (c7 === 2) {
    F.care += 2; F.dm = 1; G.phone('小安', '高二3班');
    await msgs([{ me: '欸，你還好嗎？群組那些真的很過分' }, { wait: 1600 }, { f: 'xiaoan', t: '……' }, { wait: 1400 }, { f: 'xiaoan', t: '我不想去學校了' }]);
    const t5 = await G.talk('A-dm');
    if (t5.intent === 'accompany') { F.care += 2; F.promise = 1; G.meterAdd(15, '有人願意陪他'); }
    else if (t5.intent === 'family') { F.care += 1; G.meterAdd(5); }
    else if (t5.intent === 'secret') { F.care += 1; await think('……答應幫他保密，真的是對的嗎？'); }
    else if (t5.intent === 'minimize') { await think('……我是不是又說錯了。'); }
    else { F.care += 1; G.meterAdd(5); }
  } else { await think('我把手機關掉。\n販賣機的燈好亮，罐裝紅茶冰得手好痛。'); }
  G.phoneClose();
  await G.aiCard({ story: 'A', scene: 'vote', tags: [F.mock > 1 && 'mock', F.stand > 1 && 'stand', F.dm && 'dm', F.promise && 'promise'] });

  /* ---------- 插曲：另一支手機 ---------- */
  await chapterStart(() => { G.setTime('night', '21:30', '週一'); G.remove('yuxiang'); G.setPlayer('xiaoan', 'campus', ...SP.classOut, 0); player.mood = 'sad'; player.phone = 1; });
  await G.title('插曲', '另一支手機', '同一個晚上 21:30｜你現在是小安');
  await narr('（這一段，你是小安。）');
  await think('終於下課了。', { mood: 'sad' });
  G.objective('走去車棚');
  bg(async () => {
    const t = ['🐢🐢🐢', '高二3班：本班短跑王 🐢', '珮珮：笑死 眼鏡飛出去', '凱文：重播十次了', '志豪：📊 投票：幫小安取新外號', '阿哲：玻璃心喔 😂'];
    for (const x of t) { await G.wait(2600); toast(x); SFX.msg(); }
  });
  await goto('campus', ...SP.shed, '走去車棚（截圖裡的訊息一直跳出來）');
  cine(true, 'xiaoan', 1.5);
  await think('退出群組之前截下來的畫面，一直在腦袋裡重播。', { mood: 'sad' });
  await think('又是烏龜。', { mood: 'sad' });
  await think('如果明天不要來就好了。', { mood: 'sad' });
  await narr('手機亮了。是媽媽。');
  G.phone('媽媽', '');
  await msgs([{ f: 'mom', t: '晚自習結束了嗎？' }, { f: 'mom', t: '要不要去載你？外面很冷' }]);
  const tv = await G.talk('A-victim');
  if (tv.intent === 'tell') G.meterAdd(15, '有大人知道了');
  else if (tv.intent === 'window') { await narr('你打開學校網站，存下學務處和輔導處的聯絡方式，也把群組訊息截圖保存下來。'); G.meterAdd(5); }
  else await narr('你把手機收進口袋。\n不說，也沒關係——這不是答錯。');
  if (F.dm) {
    await msgs([{ wait: 800 }, { sys: '—— 另一則新訊息 ——' }, { f: 'yuxiang', t: F.promise ? '明天我陪你去找老師，好嗎？' : '欸，你還好嗎？群組那些真的很過分' }]);
    await think('……至少，有一個人。', { mood: 'sad' });
  } else await think('沒有人問我還好嗎。', { mood: 'sad' });
  await narr('這是虛構的故事。\n但對有些人來說，群組裡的一句話，會一路跟著他回家。');
  cine(false); G.phoneClose();
  await banner('插曲 完成', '另一支手機');

  /* ---------- 第五章 ---------- */
  await chapterStart(() => {
    G.setTime('morning', '08:30', '週二'); G.remove('xiaoan'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0);
    place('lin', 'campus', 800, 1130, 1, { quest: 1 });
  });
  await G.title('第五章', '輔導處', '週二 08:30｜第一節下課');
  if (F.promise) {
    await narr('早上七點半，你在校門口等到小安，陪他走到林老師的辦公室。\n他講到一半就說不下去，你在旁邊幫他把手機裡的截圖找出來。');
    await say('lin', '宇翔，謝謝你陪他來。');
    await say('lin', '待會第一節下課，你也到輔導處一趟。阿哲和志豪也會在。');
  } else {
    await say('lin', '宇翔，第一節下課到輔導處一趟。阿哲和志豪也是。');
    await think('……是因為群組的事吧。');
  }
  await goto('campus', ...SP.counselOut, '前往弘道樓・輔導處');
  place('chen', 'counsel', 410, 262, 0, { sit: 1 });
  place('azhe', 'counsel', 290, 262, 0, { sit: 1 }); place('zhihao', 'counsel', 530, 262, 0, { sit: 1 });
  place('lin', 'counsel', 690, 300, 1);
  await goto('counsel', 410, 455, '走進晤談室', { r: 50 });
  cine(true, 'chen', 1.2);
  await say('chen', '來，請坐。');
  await say('chen', '今天找你們來，不是要先定誰的罪。學校收到反映，想了解這幾天在群組和班上發生了什麼。');
  await say('chen', '我們會分別跟每個人聊，也會聽小安的說法，再依照程序處理。');
  await G.aiCard({ story: 'A', scene: 'process', tags: [] });
  const t6 = await G.talk('A-counsel');
  if (t6.intent === 'honest') { F.honest += 2; G.bubble('azhe', '……', 2); }
  else if (t6.intent === 'stopped') { F.honest += 1; G.bubble('zhihao', '……', 2); }
  else if (t6.intent === 'joke') { await think('小安退群的那一刻，應該一點都不覺得是玩笑。'); }
  else { await think('……說出口的瞬間，我就知道不對了。'); }
  await say('chen', '接下來，學校會依程序了解事情經過，也會安排輔導。');
  await say('chen', '影片請刪掉，也請不要再轉傳。如果小安願意，之後可以試試修復式的對話——但要看他準備好了沒有，不是我們決定。');
  await say('lin', '宇翔，你有什麼想問的嗎？');
  const c10 = await choose('', [{ t: '「我們會被記過嗎？」' }, { t: '「小安……還好嗎？」' }, { t: '「我可以做什麼來彌補？」' }], { logQ: '你最想問老師的事' });
  if (c10 === 0) await say('chen', '學校會依規定和了解的結果處理，現在還不能說結果。現在最重要的，是先讓傷害停下來。');
  else if (c10 === 1) { F.care++; await say('lin', '他現在有輔導老師陪著。謝謝你問。'); }
  else { F.care++; await say('chen', '先停止，然後問他需要什麼。道歉很重要，但不是說完就一筆勾銷，也不能逼他接受。'); }
  cine(false);
  await G.aiCard({ story: 'A', scene: 'harm', tags: [F.honest > 1 && 'honest', F.care > 2 && 'care', F.mock > 1 && 'mock'] });
  await banner('第五章 完成', '輔導處');

  /* ---------- 終章 ---------- */
  const score = F.care + F.stand + F.honest - F.mock;
  await chapterStart(() => {
    G.setTime('afternoon', '16:40', '週二'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0);
    if (score >= 1) place('xiaoan', 'campus', 1680, 600, 1, { quest: 1 });
    if (score < 1) place('azhe', 'campus', 760, 1150, 3, { quest: 1 });
  });
  await G.title('終章', '之後', '週二 16:40｜放學');
  if (score >= 5) {
    await narr('放學了。球場那邊傳來球打在籃板上的聲音。\n你看到小安一個人站在場邊。');
    await goto('campus', ...SP.court, '去籃球場');
    cine(true, 'xiaoan');
    await say('xiaoan', '……宇翔。');
    await G.talk('A-repair');
    G.meterAdd(10, '慢慢在好起來');
    await narr('球打在籃框上，彈了出去。\n小安笑了一下——很小，但是真的。');
    cine(false);
    return G.end({ id: 'repair', title: '結局：開始修復', text: '你沒有做到完美——但在關鍵的時候，你選擇停下來、說實話、伸出手。修復要時間，也要對方願意；你為那個可能，留下了一扇門。' });
  } else if (score >= 1) {
    await narr('放學了。你遠遠看到小安走向球場，戴著耳機，沒有看任何人。');
    await goto('campus', ...SP.court, '走向球場');
    cine(true, 'xiaoan');
    G.bubble('xiaoan', '♪', 2);
    const e = await choose('他好像沒看到你。', [{ t: '叫住他，當面道歉' }, { t: '在群組請大家把影片刪掉' }, { t: '算了，明天再說' }], { logQ: '放學看到小安' });
    if (e === 0) { await say('yuxiang', '小安！……對不起。'); await narr('他拿下一邊耳機，看了你很久。'); await say('xiaoan', '……我知道了。'); await narr('他沒有說「沒關係」。\n你也知道，他不必說。'); }
    else if (e === 1) { G.phone('高二3班 🏫', '37 位成員'); await msgs([{ me: '影片我刪了。大家也刪掉好嗎' }, { wait: 1200 }, { f: 'pei', t: '刪了' }, { f: 'kai', t: '我也刪了' }, { wait: 1000 }, { f: 'azhe', t: '……好啦' }]); G.phoneClose(); }
    else { await think('明天。明天再說。\n可是明天要說什麼，我也不知道。'); }
    cine(false);
    return G.end({ id: 'road', title: '結局：還在路上', text: '有些時候你停下來了，有些時候沒有。事情沒有一夕變好，但你開始看見：每一次附和或停止，都在改變一個人的日子。' });
  } else {
    await narr('小安今天沒有來上課。\n他的座位空著，桌上還放著昨天沒收走的考卷。');
    await goto('campus', 760, 1140, '走出至善樓');
    cine(true, 'azhe');
    await say('azhe', '欸，晚上要不要開黑？', { mood: 'happy' });
    await think('如果那天早上，我說了不一樣的話……');
    const e = await choose('', [{ t: '在群組請大家刪掉影片' }, { t: '私訊小安道歉' }, { t: '什麼都不做' }], { logQ: '小安沒來上學' });
    if (e === 0) { G.phone('高二3班 🏫', '37 位成員'); await msgs([{ me: '那個影片……大家刪掉吧' }, { wait: 1400 }, { f: 'zhihao', t: '幹嘛突然這樣' }, { wait: 900 }, { f: 'pei', t: '……好' }]); G.phoneClose(); }
    else if (e === 1) { G.phone('小安', ''); await msgs([{ me: '對不起。' }, { wait: 1500 }, { sys: '未讀' }]); G.phoneClose(); await think('沒有已讀。也許他還沒準備好。這是他的權利。'); }
    else await think('……');
    cine(false);
    return G.end({ id: 'stuck', title: '結局：停在原地', text: '這次，傷害沒有被及時擋下來。但現實中的你還有很多次機會：下一次群組起鬨時，一張貼圖不傳、一句「可以停了」，都可能改變結局。要不要再玩一次？' });
  }
}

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
  else if (t4.intent === 'comply') { await narr('你打開相簿，手指停在螢幕上——'); await think('不對。傳了，就會有下一次。\n我不要。'); F.boundary++; }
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
  await say('huang', '第四，我們可以一起在平台檢舉這個帳號，學校也會通知你的家人，必要時陪你們報案。');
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
  if (sc >= 5) return G.end({ id: 'line', title: '結局：守住界線', text: '你一次次說「不要」，也很早就讓信任的人知道。威脅還是來了——但你沒有一個人面對。界線不是不信任，是保護自己的方式。' });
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
  A: { title: '群組裡的烏龜', tag: '言語衝突・群組起鬨', hero: 'yuxiang', mins: '8–10', blurb: '同學跌倒的影片被丟進班群。一張貼圖、一個投票，你要跟著笑，還是停下來？', run: storyA, endings: [{ id: 'repair', t: '開始修復' }, { id: 'road', t: '還在路上' }, { id: 'stuck', t: '停在原地' }] },
  B: { title: '只給你看', tag: '私密影像壓力', hero: 'jiaying', mins: '7–9', blurb: '網路上認識的 Leo 對你很好，直到他開始要一張「只有他能看」的照片。', run: storyB, endings: [{ id: 'line', t: '守住界線' }, { id: 'together', t: '不是一個人' }, { id: 'reach', t: '伸手求助' }] },
  C: { title: '只等你今天', tag: '網友邀約', hero: 'ziqing', mins: '7–9', blurb: '公會最強的隊友說他剛好來到你住的小鎮，約你放學後單獨到河濱公園見面。', run: storyC, endings: [{ id: 'safe', t: '在現場轉身' }, { id: 'friend', t: '一起面對' }, { id: 'nogo', t: '沒有去的勇氣' }] },
};
