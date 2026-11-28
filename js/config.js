// AI 陪練員的模型後端：只會連本機（lifemap/backend，port 8788）。
// 為了資安，不接受從網址或其他地方指定別的後端——避免玩家打的字被導向第三方伺服器。
// 網址加 ?ai=off 可強制只用本機判斷（不連 Claude）。
(function () {
  const q = new URLSearchParams(location.search).get('ai');
  if (q === 'off') localStorage.setItem('lm_ai_off', '1');
  if (q === 'on') localStorage.removeItem('lm_ai_off');
  localStorage.removeItem('lm_ai_endpoint'); // 舊版設定，清掉
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  window.LM_AI_ENDPOINT = isLocal && !localStorage.getItem('lm_ai_off') ? 'http://localhost:8788/card' : null;
})();
