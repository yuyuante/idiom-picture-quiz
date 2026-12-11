HANDOFF — 2026-12-11

## 完成了什麼
- 第 18 階段：6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖完成。Codex 生圖 13 張，0 失敗。選圖 15a、19b、34b、36a、40b、48b，46 維持 46a。舊圖保留為 NN-v1-a／b。
- src/data/idioms.test.ts 的 beforeAll 上限 30 秒調為 60 秒（使用者 2026-12-11 同意，斷言不變）。
- npm test 939 項、build、e2e 36 項全過。細節見 reviews/stage-18-implementation.md。
- 複核：Copilot（mai-code-2-flash）第 1 輪第 1 類 0 項，報告見 reviews/stage-18-review-copilot-1.md。Antigravity 配額用盡（429）。
- 第 17 階段（題庫 200 題，20 組）已複核通過並推送。

## 待決定的事項
- 無。題庫已滿 200 題，是否繼續擴充（中等級剩餘 40 題）須使用者指示。

## 下一步建議
- 無待辦。第 18 階段已提交並推送，等使用者指示。
- review-rotation.txt 目前為 Copilot。

## 已知問題
- pending-decisions.md 所稱「176 筆未複核」已過時（201 筆皆已複核）。
- Copilot 的沙箱讀不到 data/raw 的成語典 xlsx（未納版控），原始資料逐字比對須由製作方在本機執行。
