#!/bin/sh
# 安全地設定 Claude API 金鑰：輸入時不顯示在螢幕上，存進 .dev.vars（只有你自己可讀、不進 git）。
cd "$(dirname "$0")/.." || exit 1
printf '請貼上 Claude API 金鑰（輸入時不會顯示），按 Enter：'
stty -echo 2>/dev/null
read -r KEY
stty echo 2>/dev/null
printf '\n'
case "$KEY" in
  sk-ant-*) ;;
  *) echo '看起來不像 Claude API 金鑰（應該以 sk-ant- 開頭），沒有存檔。'; exit 1 ;;
esac
umask 077
printf 'ANTHROPIC_API_KEY=%s\n' "$KEY" > .dev.vars
chmod 600 .dev.vars
KEY=''
echo '已存到 lifemap/backend/.dev.vars（權限 600）。請重新啟動後端：npm run dev'
