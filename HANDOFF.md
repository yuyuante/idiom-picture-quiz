HANDOFF — 2026-12-11

## 完成了什麼
- 第 17 階段生圖：Codex 逐字使用 prompts/image-prompts.md 第 17 階段 v1 提示詞，產生 raw-images/196-a.png 至 200-b.png 共 10 張；失敗 0 張、重試 0 次。原始路徑與 UTC 產生時間已記入 raw-images/log.md。
- codex features list 確認 image_generation 為 true（退出碼 0）；PowerShell 存檔核對通過 10 張、失敗 0 張（退出碼 0），PNG 檔頭與來源／副本 SHA256 全數相符。狀態：待審查與使用者挑圖；未挑圖、未修改 selection.json、未轉檔、未提交或推送。
- 第 16 階段（具象第 9 批，191 至 195：水泄不通、背水一戰、明珠暗投、心花怒放、九霄雲外）完成。題庫 195 題，可用 190 題（19 組），最難的 5 題暫不計入。
- 製作方 Claude Code，生圖方 Codex，審查方 Copilot（mai-code-2-flash）第 1 輪第 1 類 0 項。Antigravity 配額用盡（429，約 143 小時後重置），依規範改取 Copilot。報告見 reviews/stage-16-review-copilot-1.md。
- npm test 919 項、build、e2e 36 項全過。細節見 reviews/stage-16-implementation.md。
- scripts/check-anagrams.test.ts 逾時上限 30 秒調為 60 秒（使用者 2026-12-11 同意，斷言不變），Copilot 已確認未弱化。
- 停用 STATUS.md，改用 HANDOFF.md（使用者 2026-12-11，依全域 CLAUDE.md 第 7 節）。

## 待決定的事項
- 無（第 17 階段構圖使用者 2026-12-11 已確認）。
- 是否繼續擬下一批具象候選（中等級剩餘 45 題）。再加 5 題湊滿 200 題，20 組全可用。
- 是否處理 6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖。

## 下一步建議
- 第 17 階段（196 望風披靡、197 一衣帶水、198 針鋒相對、199 馬首是瞻、200 風燭殘年）：提示詞已寫入 prompts/image-prompts.md，任務檔 reviews/stage-17-imagegen-task.md，已交 Codex 生圖。完成後：挑圖、更新資料檔（candidates、difficulty-scores 與 .md、selection、rare-chars、variant/similar-chars）、npm run data -- --write、npm run images、測試各檔 195 改 200、複核、提交推送。196 至 200 的 a、b 圖已全部存檔，詳見 raw-images/log.md；後續依使用者指示挑圖。
- 從 data/concrete-review.md 第 2 批「中」等級剩餘題目挑 5 題，先擬構圖草稿給使用者確認，再寫提示詞交 Codex 生圖。
- 分工：製作方為目前登入工具，生圖固定 Codex，審查排除此二方。review-rotation.txt 目前為 Copilot；Antigravity 約 143 小時後才恢復，之後的新變更優先試 Antigravity，失敗再取 Copilot。

## 已知問題
- pending-decisions.md 所稱「176 筆未複核」已過時（201 筆皆已複核）。
- Copilot 的沙箱讀不到 data/raw 的成語典 xlsx（未納版控），原始資料逐字比對須由製作方在本機執行。
