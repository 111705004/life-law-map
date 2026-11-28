// AI 陪練員（小卡選材）的模型後端設定
// - 在本機（localhost）開啟：連本機後端 http://localhost:8788（cd backend && npm run dev）
// - 在公開網站開啟：只有網址帶「展示通行碼」（?code=xxxx）時才連公開後端；
//   沒有通行碼的人照樣能玩，小卡改用固定規則組合。
// - 通行碼只存在這個分頁（sessionStorage），讀取後會立刻從網址列移除，避免截圖或轉傳時外流。
// - ?ai=off 強制只用固定規則；?ai=on 恢復。
const PUBLIC_AI_ENDPOINT = 'https://lifemap-ai.traceback-nextwave.workers.dev/card';
(function () {
  const u = new URL(location.href), q = u.searchParams;
  if (q.get('ai') === 'off') localStorage.setItem('lm_ai_off', '1');
  if (q.get('ai') === 'on') localStorage.removeItem('lm_ai_off');
  localStorage.removeItem('lm_ai_endpoint'); // 舊版設定，清掉
  if (q.get('code')) { sessionStorage.setItem('lm_code', q.get('code').slice(0, 64)); q.delete('code'); history.replaceState(null, '', u.pathname + (q.toString() ? '?' + q : '') + u.hash); }
  const isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const code = sessionStorage.getItem('lm_code');
  window.LM_AI_CODE = code || '';
  window.LM_AI_ENDPOINT = localStorage.getItem('lm_ai_off') ? null
    : isLocal ? 'http://localhost:8788/card'
    : (code && PUBLIC_AI_ENDPOINT) ? PUBLIC_AI_ENDPOINT : null;
})();
