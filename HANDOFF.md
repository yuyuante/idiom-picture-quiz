HANDOFF — 2026-12-11

## 完成了什麼
- 第 17 階段（具象第 10 批，196 至 200：望風披靡、一衣帶水、針鋒相對、馬首是瞻、風燭殘年）實作完成。題庫 200 題，全部可用（20 組）。
- 製作方 Claude Code，生圖方 Codex（10 張，0 失敗）。選圖 196a、197a、198a、199a、200a，已轉檔入庫。
- npm test 939 項、build、e2e 36 項全過。細節見 reviews/stage-17-implementation.md。
- 複核：Copilot（mai-code-2-flash）第 1 輪第 1 類 1 項（本檔過時敘述），已更正，第 2 輪（僅修正部分）第 1 類 0 項。Antigravity 配額用盡（429），依規範改取 Copilot。報告見 reviews/stage-17-review-copilot-1.md。
- 第 16 階段（191 至 195）已複核通過並推送。
- 停用 STATUS.md，改用 HANDOFF.md（使用者 2026-12-11，依全域 CLAUDE.md 第 7 節）。

## 待決定的事項
- 是否處理 6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖。
- 題庫已滿 200 題。是否繼續擴充（中等級剩餘 40 題），須使用者指示。

## 下一步建議
- 無待辦。第 17 階段已提交並推送，等使用者指示。
- 分工：製作方為目前登入工具，生圖固定 Codex，審查排除此二方。review-rotation.txt 目前為 Copilot；Antigravity 約 143 小時後才恢復，之後的新變更優先試 Antigravity，失敗再取 Copilot。

## 已知問題
- src/data/idioms.test.ts 的 beforeAll（讀取成語典 xlsx，上限 30 秒）在完整執行時曾兩次逾時，單獨執行約 30 秒通過。屬第 3 類既有問題，調高上限須使用者同意。
- pending-decisions.md 所稱「176 筆未複核」已過時（201 筆皆已複核）。
- Copilot 的沙箱讀不到 data/raw 的成語典 xlsx（未納版控），原始資料逐字比對須由製作方在本機執行。
