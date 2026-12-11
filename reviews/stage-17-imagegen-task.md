# 第 17 階段生圖任務（Codex）

製作方工具：Claude Code；執行方工具：Codex

依 PLAN.md 7.1 與 7.3，為 196 至 200 共 5 題各生成 a、b 兩張圖。

1. 讀 AGENTS.md、PLAN.md 第 7 節、HANDOFF.md。
2. 執行 `codex features list` 確認 image_generation 為 true。不可用就停止並回報，不得改用其他服務。
3. 提示詞取自 prompts/image-prompts.md 的「第 17 階段新增」一節（196 至 200），逐字使用英文提示詞，不修改。
4. 每題 2 張，複製為 raw-images/<編號>-a.png、<編號>-b.png。檔案已存在就跳過，不覆寫。
5. 每張的原始路徑、提示詞版本（v1）、產生時間記入 raw-images/log.md，格式比照該檔先前的 191 至 195 章節，章節標題為「196 至 200 生圖（2026-12-11，具象第 10 批）」。
6. 遇 HTTP 429、額度不足或生圖拒絕，不重試，記錄後停止。
7. 不要挑圖、不改 selection.json、不轉檔、不執行任何 git 指令。
8. 結束時回報：成功張數、失敗題號、log.md 新增內容摘要。
