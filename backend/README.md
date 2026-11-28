# LawMap｜人生法律地圖・AI 選材後端

Cloudflare Worker，替遊戲裡的「AI 陪練員」呼叫 Claude：玩家在關鍵時刻自己打字回應，Claude 判斷這句話的意思（劇情依此分支）、扮演劇中角色回覆，並給教練回饋。

- 前端只送「場景代碼＋這段對話」；場景設定、人設、意圖清單都在 `src/talk.json`（由 `js/talk.js` 匯出），前端改不了規則。
- 輸出用 JSON Schema 限制意圖與說話者；角色台詞與回饋再過一次禁用詞檢查，不合格就換成審定備用台詞。
- 玩家像在描述真實遭遇或有自傷風險時，回傳安全旗標，遊戲暫停角色扮演並顯示求助資訊。
- 不保存對話；電話、身分證、Email、長數字在送出前遮蔽。
- 後端沒啟動、沒有金鑰、逾時或回傳不合格，遊戲改用本機關鍵字判斷，照樣能玩。

## 本機啟動

1. 設定金鑰（輸入時不會顯示）：`cd lifemap/backend && npm run key`
2. 啟動：

```bash
cd lifemap/backend && npm run dev
```

3. 另開遊戲（http://localhost:8766），右上角 🤖 AI 面板會顯示「Claude 模式」。

## 部署與防盜刷

已部署在 `https://lifemap-ai.traceback-nextwave.workers.dev`（前端設定在 `js/config.js`）。

- **展示通行碼**：請求要帶正確的 `X-Access-Code`；玩家在網址加 `?code=通行碼` 才會啟用 AI，否則用固定規則。換通行碼：`npx wrangler secret put ACCESS_CODE`。
- **來源白名單**：只接受 `wrangler.toml` 的 `ALLOWED_ORIGINS`；沒有 Origin 的直接呼叫（爬蟲、curl）一律拒絕。
- **頻率與總量**：每 IP 每分鐘 10 次（Rate Limiting），每天總共 `DAILY_LIMIT` 次（KV 計數，台灣時間每日歸零）。
- **花費上限**：請在 Anthropic Console 為這把金鑰的工作區設每月上限，這是最後一道硬性防線。
- **金鑰**：`npx wrangler secret put ANTHROPIC_API_KEY`（加密變數，不在程式碼裡、不會送到瀏覽器）。本機開發用 `npm run key` 存進 `.dev.vars`。
- 改完程式後重新部署：`npm run deploy`。

## 改了卡庫之後

`npm run dev` 會自動重新匯出 `src/talk.json`。

## 費用與限制

- 模型 `claude-opus-5-5`，`effort: low`，每次回覆約 1～2 千個 token；可在 `wrangler.toml` 的 `MODEL` 換模型。
- 已開啟伺服器端拒答備援（`fallbacks: "default"`）。
- 請在 Anthropic Console 為這把金鑰所在的工作區設每月花費上限。
