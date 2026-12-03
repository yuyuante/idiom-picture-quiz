# 第 5 階段 Minor 修正複核（Codex，第 3 次）

日期：2026-12-03（Asia/Taipei）。階段狀態：待審查。

結果：Blocker 0、Major 0、Minor 1，達到審查門檻。

Codex 在暫存副本執行 npm test 得 81 通過、1 失敗、172 略過（原始資料解析逾時）。專案目錄內同一指令為 254 通過、0 失敗。兩者差異待查。

以下為 Codex 原始回報。

**Blocker：0；Major：0；Minor：1。狀態：待審查。**

m1 部分修正，仍保留一項 Minor：

- [stage-5.test.ts:106](/D:/code/idiom-picture-quiz/src/data/stage-5.test.ts:106)：轉檔測試接受品質 80／70／60／50 任一結果，未遵循腳本「第一個不超過 81,920 位元組即停止」的規則。實測第 01 題品質 80 為 20,002 位元組，但改用品質 70 仍會通過此斷言。
- [stage-5.test.ts:82](/D:/code/idiom-picture-quiz/src/data/stage-5.test.ts:82)：受保護 raw 只檢查數量 57，仍缺精確檔名集合斷言。
- `replaced` 已由 `replacements` 推導，22 題不再重複維護；public 集合與 selection 檢查已補強。

m2 已解除：[image-prompts.md:58](/D:/code/idiom-picture-quiz/prompts/image-prompts.md:58) 明確記載 22 題已替換、28 題沿用及「待審查」。

實際驗證於暫存副本執行：

| 指令 | 結果 | 退出碼 |
|---|---|---|
| `npm test` | 81 通過、1 失敗、172 略過；2 個測試檔失敗 | 1 |
| `npm test -- --no-file-parallelism` | 同上；原始資料解析仍逾時 | 1 |

因此不能宣稱全部測試通過。未修改原專案、未提交、未執行 `npm audit`。