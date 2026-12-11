# 第 18 階段生圖任務（Codex）

製作方工具：Claude Code；執行方工具：Codex

依 PLAN.md 7.1 與 7.3，重生 6 題風格圖並補 46 的 b 圖。

1. 讀 AGENTS.md、PLAN.md 第 7 節、HANDOFF.md。
2. 執行 `codex features list` 確認 image_generation 為 true。不可用就停止並回報，不得改用其他服務。
3. 提示詞取自 prompts/image-prompts.md 的「第 18 階段重生」一節（v2），逐字使用英文提示詞，不修改。
4. 題號 15、19、34、36、40、48：每題 2 張，複製為 raw-images/<編號>-a.png、<編號>-b.png（舊圖已改名為 <編號>-v1-a.png 等，現在 <編號>-a.png 不存在）。題號 46：只生成 1 張，存為 raw-images/46-b.png，不得動 46-a.png。檔案已存在就跳過，不覆寫。共 13 張。
5. 每張的原始路徑、提示詞版本（v2）、產生時間記入 raw-images/log.md，格式比照該檔先前章節，章節標題為「第 18 階段重生（2026-12-11）」。
6. 遇 HTTP 429、額度不足或生圖拒絕，不重試，記錄後停止（46-b 先前曾被安全系統拒絕，再拒絕時記錄拒絕訊息即可，不要改寫提示詞）。
7. 不要挑圖、不改 selection.json、不轉檔、不執行任何 git 指令。
8. 結束時回報：成功張數、失敗題號、log.md 新增內容摘要。
