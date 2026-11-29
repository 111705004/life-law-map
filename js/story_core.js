'use strict';
/* =========================================================
   story_core.js — 依討論稿 v4：
   核心關卡「分手後，私訊截圖被轉到群組」（轉傳者／被轉傳者／旁觀者三視角）
   延伸分支「分手後，被反覆聯絡或守候」（不接受分手的一方 → 被聯絡的一方 → 朋友）
   ========================================================= */

/* ======================= 核心關卡 ======================= */
async function storyA(G) {
  const F = { mock: 0, care: 0, stand: 0, honest: 0, dm: 0, promise: 0 };
  const { say, narr, think, choose, goto, place, walk, face, cine, msgs, banner } = G;

  /* ---------- 第一章 ---------- */
  G.setTime('morning', '07:38', '週一');
  G.setPlayer('yuxiang', 'campus', ...SP.gateOut, 3);
  place('guard', 'campus', 1445, 1905, 0, { talk: ['同學早！', '騎車騎慢一點喔'], name: '警衛伯伯' });
  place('azhe', 'campus', 580, 1770, 1, { quest: 1 });
  place('zhihao', 'campus', 620, 1790, 1);
  await G.fade(0);
  await G.title('第一章', '截圖', '週一 07:38｜青禾路・校門口');
  G.meter('小安的心情', 60);
  await narr('十一月的小鎮，早上有點涼。\n你聽說，小安和珮珮上禮拜分開了。他們曖昧了快兩個月。');
  await narr('口袋裡的手機震了一下。');
  G.phone('阿哲', '高二3班');
  await msgs([{ f: 'azhe', t: '到了沒' }, { f: 'azhe', t: '車棚等你 有好東西 😂😂' }]);
  G.phoneClose();
  await goto('campus', ...SP.shed, '到學生車棚找阿哲（WASD／方向鍵移動，Shift 跑步）');
  cine(true, 'azhe'); face('azhe', 'yuxiang'); face('zhihao', 'yuxiang');
  await say('azhe', '欸宇翔！你看這個。', { mood: 'happy' });
  await say('azhe', '珮珮把小安以前傳給她的訊息截圖給我了，超肉麻。', { mood: 'happy' });
  await narr('截圖裡是小安寫的：「今天跟你講話很開心」「晚安🌙 明天見」。\n都是很普通、只想給一個人看的話。');
  await say('zhihao', '被甩了還傳這種，笑死。');
  const t1 = await G.talk('A-tease');
  if (t1.intent === 'cheer') { F.mock++; G.meterAdd(-10, '截圖要被轉出去了'); }
  else if (t1.intent === 'stop') { F.care++; F.stand++; await think('……他會聽進去嗎？'); }
  else if (t1.intent === 'question') { F.care++; await think('如果那是我寫的呢？'); }
  else await think('我其實只是不知道該說什麼。');
  SFX.bell();
  await narr('噹——噹——\n早自習的鐘聲響了。');
  cine(false);
  walk('azhe', 740, 1100, { nowait: true, speed: 130 }); walk('zhihao', 760, 1110, { nowait: true, speed: 130 });
  await goto('campus', ...SP.classOut, '走到至善樓，進高二3班教室');
  G.remove('azhe'); G.remove('zhihao');
  fillClass(['0,0', '3,2', '4,2', '5,2', '5,0']);
  place('xiaoan', 'classroom', ...seat(0, 0), 3, { sit: 1, talk: ['……早。'] });
  place('pei', 'classroom', ...seat(5, 0), 3, { sit: 1, st: 'pei' });
  place('azhe', 'classroom', ...seat(4, 2), 3, { sit: 1 });
  place('lin', 'classroom', 680, 196, 0, { talk: ['聯絡簿放桌上喔'] });
  await goto('classroom', 610, 330, '走到自己的座位（第 4 排）', { r: 50 });
  cine(true, 'lin', 1.15);
  await say('lin', '早自習安靜喔，第一節數學小考。');
  await narr('教室後面有人小聲念：「晚安～明天見～」\n幾個人笑了。小安把頭埋得更低。');
  cine(false);
  await banner('第一章 完成', '截圖');

  /* ---------- 第二章 ---------- */
  await chapterStart(() => {
    G.setTime('noon', '12:20', '週一');
    G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0);
    place('auntie', 'campus', 2040, 1712, 0, { quest: 1 });
    for (let i = 0; i < 6; i++) place('cs' + i, 'campus', 2000 + i * 22 - 60, 1740 + (i % 2) * 18, 3, { style: randStudent(), tag: false });
  });
  await G.title('第二章', '越傳越遠', '週一 12:20｜午休前・福利社');
  await goto('campus', ...SP.shop, '去福利社買午餐');
  cine(true, 'auntie');
  await say('auntie', '同學，要什麼？今天雞排便當有加滷蛋喔。');
  await choose('', ['雞排便當', '菠蘿麵包＋紅茶', '茶葉蛋就好'], { log: false });
  cine(false);
  await narr('你才剛接過便當，手機就連震了好幾下。');
  G.phone('打球的那群 🏀', '14 位成員');
  await msgs([{ f: 'azhe', img: '🖼️ 截圖｜小安：今天跟你講話很開心' }, { f: 'azhe', img: '🖼️ 截圖｜小安：晚安🌙 明天見' }, { f: 'zhihao', t: '肉麻王 哈哈哈哈' }, { f: 'kai', t: '被甩了還這樣 😂' },
    { f: 'pei', t: '我只是給阿哲看而已啦' }, { f: 'azhe', t: '宇翔 你要不要轉到班群 讓大家欣賞一下' }]);
  await think('這是小安只寫給一個人看的話。\n如果轉到班群，全班三十幾個人都會看到。');
  const t2 = await G.talk('A-group');
  if (t2.intent === 'mock') { F.mock += 2; G.meterAdd(-20, '截圖傳到班群了'); await msgs([{ sys: '—— 你把截圖轉到了「二年三班 🏫」——' }]); }
  else if (t2.intent === 'stop' || t2.intent === 'support') { F.stand += 2; G.meterAdd(10, '有人說「刪掉」'); await think('群組安靜了一下。\n截圖還在——但至少有人說話了。'); }
  else if (t2.intent === 'deflect') { F.stand += 1; G.meterAdd(5); }
  else if (t2.intent === 'attack') { F.stand += 1; await think('我好像讓場面更僵了。'); }
  else { G.meterAdd(-8, '沒有人說話'); }
  G.phoneClose();
  await goto('campus', ...SP.bench, '回教室（會經過中庭）');
  place('xiaoan', 'campus', 890, 1190, 0, { sit: 1, down: 1, mood: 'sad', phone: 1, quest: 1 });
  cine(true, 'xiaoan');
  await narr('中庭的長椅上，小安一個人坐著，盯著手機。');
  const c3 = await choose('', [{ t: '坐過去' }, { t: '假裝沒看到，走過去' }], { logQ: '中庭遇到一個人的小安' });
  if (c3 === 0) {
    await say('yuxiang', '欸……');
    const t3 = await G.talk('A-bench');
    if (t3.intent === 'apologize') { F.care += 2; F.honest++; G.meterAdd(15, '有人承認了'); }
    else if (t3.intent === 'comfort') { F.care += 2; G.meterAdd(10, '錯的不是他'); }
    else if (t3.intent === 'minimize') { F.care += 1; await think('我好像說錯話了。'); }
    else G.meterAdd(-5);
  } else { F.care -= 1; G.meterAdd(-5); await narr('你從他旁邊走過去。'); }
  cine(false);
  await G.note({ story: 'A', scene: 'video', tags: [F.mock > 0 && 'mock', F.stand > 0 && 'stand', F.care > 0 && 'care', F.mock <= 0 && F.stand <= 0 && 'silent'] });
  await banner('第二章 完成', '越傳越遠');

  /* ---------- 第三章 ---------- */
  await chapterStart(() => {
    G.setTime('afternoon', '15:55', '週一');
    G.setPlayer('yuxiang', 'classroom', 900, 620, 3);
    fillClass(['0,0', '1,0', '2,0', '3,0', '4,0', '5,0'], .3, 1);
    place('xiaoan', 'classroom', 300, 236, 1);
    place('azhe', 'classroom', 420, 166, 3); place('zhihao', 'classroom', 520, 176, 0);
    place('pei', 'classroom', 600, 236, 1, { st: 'pei' });
  });
  await G.title('第三章', '念出來', '週一 15:55｜打掃時間・高二3班');
  await goto('classroom', 760, 240, '把垃圾袋拿去講台旁的回收桶', { r: 46 });
  cine(true, { x: 420, y: 200 }, 1.25);
  await narr('阿哲拿著手機站上講台，用很誇張的聲音念：\n「今～天～跟你講話很開心～」');
  await say('zhihao', '晚安～明天見～ 🌙');
  await narr('幾個人笑成一團。珮珮低頭滑手機，沒有說話。\n小安站在原地，手裡的掃把握得很緊。');
  const c5 = await choose('', [{ t: '跟著笑' }, { t: '走上講台：「這是人家的私訊，別念了。」' }, { t: '拉阿哲：「欸，別玩了，去打球啦」' }, { t: '站著不動' }], { logQ: '阿哲在講台上念小安的私訊' });
  if (c5 === 0) { F.mock++; G.meterAdd(-10); await narr('笑聲裡也有你的。\n小安把掃把放回櫃子，走出教室。'); await walk('xiaoan', 980, 700, { speed: 120 }); G.remove('xiaoan'); }
  else if (c5 === 1) { F.stand += 2; G.meterAdd(10); await say('yuxiang', '這是人家的私訊，別念了。'); await say('azhe', '……你幹嘛啦。'); await narr('教室安靜了一下，只剩電扇在轉。'); }
  else if (c5 === 2) { F.stand += 1; await say('azhe', '……好啦好啦。'); }
  else await think('如果我說點什麼，下一個被念的會不會是我？');
  cine(false); player.ghost = false;
  await goto('campus', ...SP.court, '跟阿哲去籃球場');
  place('azhe', 'campus', 1660, 590, 1);
  cine(true, 'azhe');
  if (F.stand > 0) {
    const t4 = await G.talk('A-court');
    if (t4.intent === 'principle') F.stand++;
    else if (t4.intent === 'empathy') { F.care++; await narr('阿哲沒有再說話，把球投出去。\n沒進。'); }
    else F.stand--;
  } else { await say('azhe', '晚上群組還有好戲，志豪說要搞個投票。', { mood: 'happy' }); await think('……什麼投票？'); }
  cine(false);
  await banner('第三章 完成', '念出來');

  /* ---------- 第四章 ---------- */
  await chapterStart(() => { G.setTime('night', '21:05', '週一'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0); G.remove('azhe'); });
  await G.title('第四章', '晚自習', '週一 21:05｜晚自習下課前・中庭');
  await goto('campus', ...SP.vend, '去中庭的販賣機買飲料');
  G.phone('二年三班 🏫', '38 位成員');
  await msgs([{ f: 'zhihao', img: '🖼️ 截圖｜小安：晚安🌙 明天見' }, { f: 'zhihao', t: '📊 投票：小安下一個會傳晚安給誰？' }, { sys: '凱文 已投票' }, { f: 'azhe', t: '@宇翔 快投' }, { wait: 900 }, { sys: '小安 已退出群組', alert: 1 }, { f: 'zhihao', t: '蛤 他退了' }]);
  G.meterAdd(-15, '他退出了群組');
  const c7 = await choose('', [{ t: '投票' }, { t: '在群組說：「他都退了，把截圖刪掉吧」' }, { t: '私訊小安' }, { t: '關掉手機' }], { timer: 14, def: 3, timerText: '阿哲 tag 你：「快投」', logQ: '群組發起投票，小安退群' });
  if (c7 === 0) { F.mock += 2; G.meterAdd(-10); await msgs([{ sys: '你 已投票' }]); await think('按下去的那一秒，我就後悔了。'); }
  else if (c7 === 1) { F.stand += 2; await msgs([{ me: '他都退了，把截圖刪掉吧' }, { f: 'pei', t: '……好，我也刪了' }, { f: 'zhihao', t: '好啦' }, { sys: '志豪 收回了訊息' }]); }
  else if (c7 === 2) {
    F.care += 2; F.dm = 1; G.phone('小安', '高二3班');
    await msgs([{ me: '欸，你還好嗎？那些截圖不該被傳' }, { wait: 1500 }, { f: 'xiaoan', t: '……' }]);
    const t5 = await G.talk('A-dm');
    if (t5.intent === 'accompany') { F.care += 2; F.promise = 1; G.meterAdd(15, '有人願意陪他'); }
    else if (t5.intent === 'family') { F.care += 1; G.meterAdd(5); }
    else if (t5.intent === 'secret') { F.care += 1; await think('答應幫他保密，真的對嗎？'); }
  } else await think('我把手機關掉。');
  G.phoneClose();
  await G.note({ story: 'A', scene: 'vote', tags: [F.mock > 1 && 'mock', F.stand > 1 && 'stand', F.dm && 'dm', F.promise && 'promise'] });

  /* ---------- 插曲：被轉傳的人 ---------- */
  await chapterStart(() => { G.setTime('night', '21:30', '週一'); G.remove('yuxiang'); G.setPlayer('xiaoan', 'campus', ...SP.classOut, 0); player.mood = 'sad'; player.phone = 1; });
  await G.title('插曲', '被轉傳的人', '同一個晚上 21:30｜你現在是小安');
  await narr('（這一段，你是小安。）');
  bg(async () => { for (const x of ['二年三班：晚安～明天見～ 🌙', '凱文：被甩了還這樣 😂', '志豪：📊 投票：小安下一個會傳晚安給誰？']) { await G.wait(2600); toast(x); SFX.msg(); } });
  await goto('campus', ...SP.shed, '走去車棚');
  cine(true, 'xiaoan', 1.5);
  await think('那些話，我只想給她一個人看。', { mood: 'sad' });
  await think('現在全班都看到了。', { mood: 'sad' });
  G.phone('媽媽', '');
  await msgs([{ f: 'mom', t: '晚自習結束了嗎？' }, { f: 'mom', t: '要不要去載你？外面很冷' }]);
  const tv = await G.talk('A-victim');
  if (tv.intent === 'tell') G.meterAdd(15, '有大人知道了');
  else if (tv.intent === 'record') { await narr('你把截圖和群組訊息都存起來，傳了一句給珮珮：「請你不要再傳了，刪掉好嗎。」'); G.meterAdd(5); }
  else await narr('你把手機收進口袋。\n不說，也沒關係——這不是答錯。');
  if (F.dm) { await msgs([{ wait: 600 }, { f: 'yuxiang', t: '欸，你還好嗎？那些截圖不該被傳' }]); await think('……至少，有一個人。', { mood: 'sad' }); }
  await narr('這是虛構的故事。\n但對有些人來說，一張截圖，會一路跟著他回家。');
  cine(false); G.phoneClose();
  await banner('插曲 完成', '被轉傳的人');

  /* ---------- 第五章 ---------- */
  await chapterStart(() => { G.setTime('morning', '08:30', '週二'); G.remove('xiaoan'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0); place('lin', 'campus', 800, 1130, 1, { quest: 1 }); });
  await G.title('第五章', '輔導處', '週二 08:30｜第一節下課');
  if (F.promise) { await narr('早上，你陪小安去找林老師。他講到一半說不下去，你幫他把截圖找出來。'); await say('lin', '謝謝你陪他來。第一節下課，你也到輔導處一趟。'); }
  else await say('lin', '宇翔，第一節下課到輔導處一趟。阿哲和志豪也是。');
  await goto('campus', ...SP.counselOut, '前往弘道樓・輔導處');
  place('chen', 'counsel', 410, 262, 0, { sit: 1 }); place('azhe', 'counsel', 290, 262, 0, { sit: 1 }); place('zhihao', 'counsel', 530, 262, 0, { sit: 1 }); place('lin', 'counsel', 690, 300, 1);
  await goto('counsel', 410, 455, '走進晤談室', { r: 50 });
  cine(true, 'chen', 1.2);
  await say('chen', '今天找你們來，不是要先定誰的罪。學校收到反映，私人對話的截圖被轉到群組，還被拿來嘲笑。');
  await say('chen', '學校會先了解嘲笑的內容：如果和性或性別有關，會依性別平等教育法處理；其他的，依霸凌防制的規定處理。我們會分別跟每個人聊，也會聽小安的說法。');
  await G.note({ story: 'A', scene: 'process', tags: [] });
  const t6 = await G.talk('A-counsel');
  if (t6.intent === 'honest') F.honest += 2; else if (t6.intent === 'stopped') F.honest += 1;
  await say('chen', '截圖請刪掉，也不要再轉傳。如果小安願意，之後可以試試修復的對話——但要看他準備好了沒有。');
  cine(false);
  await G.note({ story: 'A', scene: 'harm', tags: [F.honest > 1 && 'honest', F.care > 2 && 'care', F.mock > 1 && 'mock'] });
  await banner('第五章 完成', '輔導處');

  /* ---------- 終章 ---------- */
  const score = F.care + F.stand + F.honest - F.mock;
  await chapterStart(() => {
    G.setTime('afternoon', '16:40', '週二'); G.setPlayer('yuxiang', 'campus', ...SP.classOut, 0);
    if (score >= 1) place('xiaoan', 'campus', 1680, 600, 1, { quest: 1 }); else place('azhe', 'campus', 760, 1150, 3, { quest: 1 });
  });
  await G.title('終章', '之後', '週二 16:40｜放學');
  if (score >= 5) {
    await goto('campus', ...SP.court, '去籃球場');
    cine(true, 'xiaoan');
    await G.talk('A-repair');
    G.meterAdd(10, '慢慢在好起來');
    await narr('球打在籃框上，彈了出去。\n小安笑了一下——很小，但是真的。');
    cine(false);
    return G.end({ id: 'repair', title: '結局：開始修復', text: '你沒有做到完美——但在關鍵的時候，你選擇不再轉傳、說實話、伸出手。私人對話不是可以公開的東西；修復要時間，也要對方願意。' });
  } else if (score >= 1) {
    await goto('campus', ...SP.court, '走向球場');
    cine(true, 'xiaoan');
    const e = await choose('他好像沒看到你。', [{ t: '叫住他，當面道歉' }, { t: '在群組請大家把截圖刪掉' }, { t: '算了，明天再說' }], { logQ: '放學看到小安' });
    if (e === 0) { await say('yuxiang', '小安！……對不起。'); await say('xiaoan', '……我知道了。'); }
    else if (e === 1) { G.phone('二年三班 🏫', '37 位成員'); await msgs([{ me: '那些截圖大家刪掉吧，那是人家的私訊' }, { f: 'pei', t: '刪了' }, { f: 'azhe', t: '……好啦' }]); G.phoneClose(); }
    else await think('明天。明天再說。');
    cine(false);
    return G.end({ id: 'road', title: '結局：還在路上', text: '有些時候你停下來了，有些時候沒有。每一次轉傳或停止，都在改變一個人的日子。' });
  } else {
    await narr('小安今天沒有來上課。');
    await goto('campus', 760, 1140, '走出至善樓');
    cine(true, 'azhe');
    await say('azhe', '欸，晚上要不要開黑？', { mood: 'happy' });
    const e = await choose('', [{ t: '在群組請大家刪掉截圖' }, { t: '私訊小安道歉' }, { t: '什麼都不做' }], { logQ: '小安沒來上學' });
    if (e === 1) { G.phone('小安', ''); await msgs([{ me: '對不起。' }, { wait: 1200 }, { sys: '未讀' }]); G.phoneClose(); await think('也許他還沒準備好。這是他的權利。'); }
    cine(false);
    return G.end({ id: 'stuck', title: '結局：停在原地', text: '這次，截圖沒有被及時擋下來。但現實中的你還有很多次機會：下次看到私人對話被轉傳，一次不傳、一句「刪掉吧」，都可能改變結局。' });
  }
}

/* ======================= 延伸分支：分手後，被反覆聯絡或守候 ======================= */
async function storyD(G) {
  const F = { chase: 0, wait: 0, locate: 0, respect: 0, safe: 0, meet: 0, told: 0 };
  const { say, narr, think, choose, goto, place, walk, cine, msgs, banner } = G;

  /* ---------- 第一章：不接受分手的一方 ---------- */
  G.setTime('afternoon', '16:20', '週三');
  G.setPlayer('kai', 'campus', 1600, 680, 3);
  place('azhe', 'campus', 1680, 560, 1, { talk: ['欸，你最近怪怪的', '要不要去打球'] });
  await G.fade(0);
  await G.title('第一章', '我只是想挽回', '週三 16:20｜放學・籃球場　（你是凱文）');
  G.meter('雅婷的不安', 15, { bad: 1, icon: '😟' });
  await narr('（這一段，你是凱文。）\n三天前，雅婷說：「我想分開。」\n你一直覺得，只要好好談，一定還有機會。');
  G.phone('雅婷', '');
  await msgs([{ me: '在嗎' }, { me: '我們可以談談嗎' }, { me: '拜託' }, { sys: '已讀' }]);
  const t1 = await G.talk('D-chase');
  if (t1.intent === 'respect') { F.respect = 1; G.meterAdd(-10, '他停下來了'); }
  else { F[t1.intent] = 1; G.meterAdd(15, '一直被聯絡'); }
  G.phoneClose();
  if (!F.respect) {
    const c2 = await choose('你打開手機地圖，看到雅婷的共享定位還開著。', [{ t: '點進去，看她現在在哪' }, { t: '關掉地圖，把共享定位刪掉' }], { logQ: '看到前任的共享定位還開著' });
    if (c2 === 0) { F.locate = 1; (G.extraCodes = G.extraCodes || []).push('locate'); G.meterAdd(15, '被掌握行蹤'); await think('她在校門口的飲料店……我現在過去，應該還來得及。'); }
    else await think('……算了。');
    await G.note({ story: 'D', scene: 'chase', tags: [F.chase && 'chase', F.wait && 'wait', F.locate && 'locate'] });
  } else return storyDRespect(G, F);
  await banner('第一章 完成', '我只是想挽回……嗎？');

  /* ---------- 第二章：同一件事，兩種感受 ---------- */
  await chapterStart(() => {
    G.setTime('sunset', '17:05', '週四'); G.setPlayer('yating', 'campus', 1300, 1700, 0);
    place('kai', 'campus', 1445, 1950, 1, { tag: true });
    place('xinyu', 'campus', 1250, 1720, 2, { quest: 1 });
  });
  await G.title('第二章', '同一件事，兩種感受', '週四 17:05｜放學・校門口　（你是雅婷）');
  await narr('（現在，你是雅婷。）\n昨天晚上，手機一直震。今天上課，你一直在想要怎麼回家。');
  G.phone('凱文', '12 則未讀');
  await msgs([{ f: 'kai', t: '你為什麼不回' }, { f: 'kai', t: '我只是想跟你談' }, { f: 'kai', t: '我看到你在飲料店' }, { f: 'kai', t: '我在校門口等你' }]);
  G.heartbeat(true);
  await think('他怎麼知道我在哪？\n……共享定位。我忘了關。');
  await narr('校門口，凱文站在那裡，手上拿著一杯你以前最愛喝的飲料。\n你覺得胸口好緊，腳不想往前走。');
  const t2 = await G.talk('D-victim');
  G.heartbeat(false);
  if (t2.intent === 'refuse' || t2.intent === 'tell') { F.safe = 1; G.meterAdd(-15, '開始保護自己'); }
  else if (t2.intent === 'meet') { F.meet = 1; G.meterAdd(10, '單獨見面'); await think('……真的要自己去嗎？'); }
  else G.meterAdd(5);
  G.phoneClose();
  await banner('第二章 完成', '同一件事，兩種感受');

  /* ---------- 第三章：朋友 ---------- */
  await chapterStart(() => { G.setTime('sunset', '17:15', '週四'); G.setPlayer('xinyu', 'campus', 1250, 1720, 2); place('yating', 'campus', 1300, 1700, 1, { quest: 1 }); });
  await G.title('第三章', '朋友', '週四 17:15｜校門口　（你是欣妤）');
  await narr('（現在，你是雅婷的朋友欣妤。）\n雅婷抓著你的手臂，小聲說：「他又在門口了。」');
  const c3 = await choose('你要怎麼幫她？', [{ t: '陪她從側門走，回家後一起跟她媽媽說' }, { t: '走過去跟凱文說：「她不想再聯絡了，你別再來」' }, { t: '不介入，這是他們之間的事' }], { logQ: '朋友被前任守候時' });
  if (c3 === 0) { F.told++; G.meterAdd(-15, '有人陪'); await narr('你們從側門離開。到家後，你陪雅婷跟她媽媽把事情說清楚。'); }
  else if (c3 === 1) { await narr('你走過去說了。凱文愣了一下，臉色很難看。'); await think('剛剛其實有點危險……我不該一個人過去。'); }
  else await narr('你看著雅婷一個人走出校門。');
  await G.card({ icon: '👭', kind: '觀察卡', title: '朋友能做的事，和不要自己做的事', sub: '關於：陪伴', why: '你是被守候的人的朋友。', secs: [{ h: '可以做的', p: '陪同上下學、陪她告訴家人和老師、一起保存紀錄。', help: 1 }, { h: '不要自己做的', p: '不要自己去對質或幫忙傳話——這可能讓情況升高，也讓你自己有危險。' }, { h: '旁觀者的力量', p: '有人在身邊，被聯絡的人比較不會覺得孤單，也比較敢求助。' }] });
  await banner('第三章 完成', '朋友');

  /* ---------- 第四章：求助 ---------- */
  await chapterStart(() => { G.setTime('morning', '08:20', '週五'); G.setPlayer('yating', 'counsel', 410, 520, 3); place('huang', 'counsel', 410, 262, 0, { sit: 1 }); place('xinyu', 'counsel', 290, 262, 0, { sit: 1 }); });
  await G.title('第四章', '不用一個人面對', '週五 08:20｜輔導處・晤談室　（你是雅婷）');
  await goto('counsel', 410, 455, '坐下來', { r: 60 });
  cine(true, 'huang', 1.2);
  await say('huang', '謝謝你來。你沒有做錯任何事，也不用解釋當初為什麼要交往。');
  await say('huang', '先把訊息、通話紀錄都保存下來，共享定位關掉。上下學請家人或朋友陪。');
  await say('huang', '如果他還是一直來，可以和家人一起報警。警察可以先給他書面告誡；如果兩年內再犯，可以向法院聲請保護令。你也可以直接提告。');
  await say('huang', '你不用一個人處理：爸媽或家人可以幫你向法院申請保護令，警察也可以主動申請。');
  await say('huang', '還有一件事：分手這段時間，不要單獨跟他見面。真的要談，就請大人陪，或約在人多的地方。');
  const c4 = await choose('', [{ t: '「他會被關嗎……？」' }, { t: '「我覺得是我不好，才會變這樣」' }, { t: '「我可以先不要報警嗎？」' }], { logQ: '你最想問老師的事' });
  if (c4 === 0) await say('huang', '如果他未滿 18 歲，原則上會由少年法院處理，以輔導為主。重點不是處罰他，而是讓你安全，也讓他學會停下來。');
  else if (c4 === 1) await say('huang', '不是你的錯。想分開是你的權利；害怕也是很真實的感受。');
  else await say('huang', '可以。要不要提告，你和家人可以一起決定；我們可以先從保存紀錄、讓學校和家人知道開始。');
  cine(false);
  await G.note({ story: 'D', scene: 'help', tags: [F.safe && 'refuse', F.meet && 'meet', 'tell'] });
  await banner('第四章 完成', '不用一個人面對');

  if (F.meet) return G.end({ id: 'risk', title: '結局：差一點的危險', text: '雅婷曾想答應「最後一次見面談清楚」。分手是風險升高的時刻：不單獨赴約、上下學有人陪、讓學校和家人知道。重玩一次，試試保存紀錄並告訴大人。' });
  return G.end({ id: 'safe', title: '結局：安全的距離', text: '你在不同的位置都看見了：凱文覺得是深情，雅婷感到的是害怕。說出不願意、保存紀錄、讓大人知道，是保護自己的方式；你不用一個人面對。' });
}

/* ---------- 「尊重與放下」路線：凱文停下來之後，四個人的這一週 ---------- */
async function storyDRespect(G, F) {
  const { say, narr, think, choose, goto, place, walk, cine, msgs, banner } = G;
  F.proxy = 0; F.soft = 0; F.gossip = 0;

  /* 第一章（續）：放下比想像中難 */
  G.phoneClose();
  await say('azhe', '欸，怎麼了？臉很臭。');
  await say('kai', '……被分手了。我想說一直傳訊息她會不會心軟，可是好像只會讓她更煩。');
  await say('azhe', '那就先不要傳了。走，去福利社吃雞排，我聽你說。');
  walk('azhe', SP.shop[0] + 50, SP.shop[1], { nowait: true, speed: 110 });
  await goto('campus', ...SP.shop, '跟阿哲去福利社');
  cine(true, 'azhe');
  await say('azhe', '所以你打算怎樣？');
  await say('kai', '……我也不知道。我就是想知道，還有沒有機會。');
  await say('azhe', '還是我幫你問？我跟她們班的人很熟，請人幫你探一下口風。');
  const c1 = await choose('阿哲說要幫你傳話。', [{ t: '好啊，幫我問問她還有沒有機會' }, { t: '不用了，她已經說得很清楚了' }], { logQ: '朋友說要幫你傳話' });
  if (c1 === 0) { F.proxy = 1; (G.extraCodes = G.extraCodes || []).push('proxy'); G.meterAdd(10, '換人傳話'); await say('azhe', '包在我身上。'); await think('……這樣，算不算是我還在聯絡她？'); }
  else { G.meterAdd(-5); await say('azhe', '也是。那你今天就專心吃雞排，我請。'); }
  cine(false);
  G.setTime('night', '23:10', '週三');
  await narr('晚上十一點。你躺在床上，滑著手機，停在地圖 App。\n雅婷的共享定位，還亮著。');
  const c2 = await choose('你看著那個小點。', [{ t: '點進去，看她現在在哪' }, { t: '關掉地圖，把共享定位刪掉' }], { logQ: '看到前任的共享定位還開著' });
  if (c2 === 0) { F.locate = 1; (G.extraCodes = G.extraCodes || []).push('locate'); G.meterAdd(10, '被掌握行蹤'); await think('她在家。……我到底在幹嘛。'); await narr('你盯著那個小點看了很久，最後還是把它刪掉了。'); }
  else await think('……刪掉了。有點痛，但這樣比較好。');
  await G.note({ story: 'D', scene: 'chase', tags: ['respect'] });
  await banner('第一章 完成', '我只是想挽回');

  /* 第二章：雅婷的這一週 */
  await chapterStart(() => { G.setTime('sunset', '17:05', '週四'); G.setPlayer('yating', 'campus', 1300, 1700, 0); place('xinyu', 'campus', 1250, 1720, 2, { quest: 1 }); });
  await G.title('第二章', '同一件事，兩種感受', '週四 17:05｜放學・校門口　（你是雅婷）');
  await narr('（現在，你是雅婷。）\n昨天傍晚，凱文傳來最後兩則訊息。');
  G.phone('凱文', '');
  await msgs([{ f: 'kai', t: '好，我尊重你。' }, { f: 'kai', t: '這段時間謝謝你。' }]);
  await think('……謝謝你。\n有點難過，但我鬆了一口氣。');
  if (F.proxy) {
    G.phone('阿哲', '');
    await msgs([{ f: 'azhe', t: '雅婷，凱文真的很難過' }, { f: 'azhe', t: '你可以再給他一次機會嗎' }, { f: 'azhe', t: '回他一下就好啦' }]);
    G.meterAdd(10, '被施壓');
    await think('……我已經說得很清楚了。為什麼還要我來安撫他？');
    const c3 = await choose('凱文的朋友傳訊息來。', [{ t: '回：「我已經跟他說清楚了，請不要再幫他傳話。」' }, { t: '心軟，回凱文：「你還好嗎？」' }, { t: '先不回，等一下跟欣妤說' }], { logQ: '前任的朋友來幫忙傳話' });
    if (c3 === 0) { addMsg({ me: '我已經跟他說清楚了，請不要再幫他傳話。' }); await G.wait(600); await msgs([{ f: 'azhe', t: '……好啦 抱歉' }]); G.meterAdd(-10, '說清楚了'); }
    else if (c3 === 1) {
      F.soft = 1; G.phone('凱文', '');
      await msgs([{ me: '你還好嗎？' }, { f: 'kai', t: '所以我們還有機會嗎？' }]);
      await think('……我不是那個意思。');
      await msgs([{ me: '我只是關心你，但我們不會復合。' }]);
      G.meterAdd(5);
    } else F.told++;
  } else {
    const c3 = await choose('分手之後，你想先整理什麼？', [{ t: '關掉共享定位，換一個新密碼' }, { t: '回他：「也謝謝你，祝你好。」' }, { t: '什麼都先不做，讓自己休息一下' }], { logQ: '分手後先整理什麼' });
    if (c3 === 0) { G.meterAdd(-10, '界線清楚'); await think('共享定位、IG 密碼……以前什麼都一起用。現在，該分開了。'); }
    else if (c3 === 1) { addMsg({ me: '也謝謝你，祝你好。' }); await think('好好結束，也是一種尊重。'); }
    else await think('今天先不想了。');
  }
  G.phoneClose();
  cine(true, 'xinyu');
  await say('xinyu', '要不要一起去吃東西？你今天一整天都在發呆。');
  if (F.told) await say('xinyu', '他朋友一直幫他傳話喔？你可以直接說不要；如果一直來，也可以跟老師說。');
  else if (F.soft) await say('xinyu', '你會心軟很正常啊。不過你可以關心他，也可以同時說清楚「不會復合」——兩件事不衝突。');
  else await say('xinyu', '分開本來就會累。今天我請你吃鬆餅。');
  cine(false);
  await narr('你們一起走出校門。這一次，回家的路很平常。');
  await G.card({ icon: '🔐', kind: '觀察卡', title: '分手後的數位界線', sub: '關於：分手之後', why: '你是剛分手的雅婷。', secs: [
    { h: '整理共享的東西', p: '共享定位、帳號密碼、雲端相簿，分手後都可以關掉或換掉。這不是絕情，是讓彼此有新的開始。', help: 1 },
    { h: '託人傳話也是聯絡', p: '對方說了「不要」之後，請朋友一直幫忙傳話、施壓，對被聯絡的人來說，壓力是一樣的。透過別人反覆傳話施壓，也可能構成跟蹤騷擾。' },
    { h: '關心和復合是兩件事', p: '你可以關心對方，也可以同時說清楚「我們不會復合」。不需要用回應來證明自己不冷血。' }] });
  await banner('第二章 完成', '同一件事，兩種感受');

  /* 第三章：群組裡的八卦 */
  await chapterStart(() => { G.setTime('noon', '12:30', '週五'); G.setPlayer('xinyu', 'campus', ...SP.bench, 3); });
  await G.title('第三章', '朋友', '週五 12:30｜中庭　（你是欣妤）');
  await narr('（現在，你是雅婷的朋友欣妤。）\n午休，你坐在中庭的長椅上。班群突然熱鬧起來。');
  G.phone('二年三班', '38 位成員');
  await msgs([{ f: '阿宏', t: '欸 凱文跟雅婷分了' }, { f: '小美', t: '真的假的 誰甩誰' }, { f: '阿宏', t: '聽說凱文每天在籃球場 emo 笑死' }, { f: '阿宏', img: '📸 偷拍：凱文一個人坐在籃球場' }, { f: '小美', t: '好可憐喔哈哈' }]);
  await think('……他們在拍凱文。下一個，會不會就是雅婷？');
  const c4 = await choose('群組裡大家在等誰接話。', [{ t: '回：「這是人家的事，別拍了也別傳，刪掉吧。」' }, { t: '私訊阿哲：「凱文還好嗎？」' }, { t: '跟著回「哈哈」' }], { logQ: '群組在八卦別人分手' });
  if (c4 === 0) { addMsg({ me: '這是人家的事，別拍了也別傳，刪掉吧。' }); await G.wait(700); await msgs([{ f: '阿宏', t: '好啦好啦 開玩笑的' }, { sys: '阿宏 收回了一則訊息' }]); await think('有人先說，其他人就會停。'); }
  else if (c4 === 1) { G.phone('阿哲', ''); await msgs([{ me: '凱文還好嗎？' }, { f: 'azhe', t: '他還好啦 只是很難過' }, { f: 'azhe', t: '群組那張照片我叫阿宏刪了 謝謝你問' }]); }
  else { F.gossip = 1; addMsg({ me: '哈哈' }); await G.wait(700); await think('……按出去之後，突然有點後悔。\n如果被拍的是雅婷，我一定會很生氣。'); }
  G.phoneClose();
  await G.card({ icon: '👭', kind: '觀察卡', title: '分手之後，不讓任何一方被公審', sub: '關於：旁觀者', why: '你是在群組看到八卦的朋友。', secs: [
    { h: '兩個人都可能受傷', p: '分手時，被分手的一方也會難過。把別人的難過拍下來傳到群組，跟轉傳私訊一樣，會讓人更難受。未經同意拍下別人並傳出去，也可能侵害對方的隱私和肖像權。' },
    { h: '旁觀者能做的', p: '不跟著笑、不轉傳、請大家刪掉；或私下關心當事人。', help: 1 },
    { h: '如果一直有人起鬨', p: '可以告訴信任的老師。老師知道後有義務通報，學校應該依規定處理。', help: 1 }] });
  await banner('第三章 完成', '朋友');

  /* 第四章：凱文去輔導處 */
  await chapterStart(() => { G.setTime('afternoon', '16:30', '週五'); G.setPlayer('kai', 'counsel', 410, 520, 3); place('huang', 'counsel', 410, 262, 0, { sit: 1 }); place('azhe', 'counsel', 290, 262, 0, { sit: 1 }); });
  await G.title('第四章', '難過，也可以找人說', '週五 16:30｜輔導處・晤談室　（你是凱文）');
  await narr('（最後，你又回到凱文。）\n阿哲陪你來輔導處。你在門口站了很久，才敲門。');
  await goto('counsel', 410, 455, '坐下來', { r: 60 });
  cine(true, 'huang', 1.2);
  await say('huang', '阿哲說你這幾天心情很不好。願意來聊，很不容易。');
  await say('kai', '我是不是很沒用……被分手還這麼難過。');
  await say('huang', '難過一點都不丟臉。分手是一種失去，會難過、會不甘心，都很正常。');
  await say('huang', '你在她說不要之後停了下來，這很重要。很多人在這一步走錯：一直傳訊息、去對方學校等、看對方的定位——對另一個人來說，那可能是很可怕的經驗。');
  if (F.proxy) { await think('……我還請阿哲幫我傳話。'); await say('huang', '請朋友幫忙傳話也一樣。對方說了不要，就讓她安靜，把決定權留給她。'); }
  if (F.locate) { await think('那天晚上，我也偷看了她的定位。'); await say('huang', '能發現自己差一點越界，然後停下來，也是一種勇氣。'); }
  const c5 = await choose('', [{ t: '「我還能跟她當朋友嗎？」' }, { t: '「如果我還是很想傳訊息給她怎麼辦？」' }, { t: '「我覺得好像全班都在看我笑話」' }], { logQ: '你最想問老師的事' });
  if (c5 === 0) await say('huang', '那要看她願不願意，也需要時間。現在先把決定權留給她，照顧好你自己。');
  else if (c5 === 1) await say('huang', '想傳的時候，先把話寫在備忘錄、找朋友聊，或打 1925 安心專線。想念是你的感受；聯絡，要尊重她的意願。');
  else await say('huang', '如果有人偷拍、在群組笑你，你也可以告訴老師，學校會處理。你不用一個人撐。');
  await say('azhe', '走啦，等一下去投籃。今天換你請。');
  await say('kai', '……好。');
  cine(false);
  await banner('第四章 完成', '難過，也可以找人說');

  const slip = F.proxy || F.locate;
  return G.end({ id: 'respect', title: '結局：尊重與放下', text: (slip ? '凱文也差一點越界——託人傳話、偷看定位——但他發現了，停了下來。' : '') + '凱文在雅婷說不要之後停了下來，也找朋友和老師照顧自己的難過；雅婷整理好自己的界線。' + (F.gossip ? '欣妤在群組裡跟著笑了一下，事後才想到：如果被拍的是自己的朋友呢？' : '欣妤沒有讓任何一方在群組裡被公審。') + '分手很痛，但尊重「不要」，讓兩個人都能好好往前走。想看看如果凱文沒有停下來會怎樣？重玩一次，選別的路。' });
}
