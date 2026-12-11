# 複核請求：第 16 階段（Antigravity）

製作方工具：Claude Code（Anthropic）
生圖方工具：Codex（OpenAI）
審查方工具：Antigravity
複核輪次：第 1 輪

## 範圍

最新提交 HEAD（`git show HEAD --stat`）：題庫由 190 題擴充為 195 題（191 至 195：水泄不通、背水一戰、明珠暗投、心花怒放、九霄雲外）。實作說明見 reviews/stage-16-implementation.md。另含 提交 bba4745（已推送）scripts/check-anagrams.test.ts 逾時上限 30 秒改 60 秒（第 3 類既有問題，使用者已同意，請確認斷言未被弱化）。

## 複核重點

1. data/candidates.json、src/data/idioms.json 新增 5 題的正文、注音、釋義、entryId、sourceUrl 是否與 data/raw 的成語典資料一致。注意：candidates 的 `order` 比題號小 1 是既有慣例（第 13 階段已說明），不算錯；背水一戰、明珠暗投的 entryId 與 sourceNumber 不同是官網正文 ID 所致。
2. data/difficulty-scores.json、data/difficulty-scores.md 新增評分是否與 scripts/build-idioms.ts 公式一致，md 表格排序與既有 190 列是否一致。
3. variant-chars.ts、similar-chars.ts 新增 7 字是否合理；alternative-forms.ts 對細水長流補排除「破」、對鳥語花香補排除「鳴」是否必要且不影響其他題。
4. 測試數字（190→195、760→780、140→145）是否只是跟著題庫擴充，沒有放寬任何檢查條件。
5. raw-images/selection.json、public/images/191 至 195.webp 與選圖是否一致；圖片是否無文字、無現代或西式元素、無暴力（可讀取 raw-images/191-a.png 等檔；背水一戰為列陣士兵，請確認沒有暴力畫面；明珠暗投為 2 格構圖）。
6. 文件（HANDOFF.md、reviews/stage-16-implementation.md、raw-images/log.md、prompts/image-prompts.md）所述事實是否與實際相符，用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：
1. 簽入前必須修改
2. 不改也不影響
3. 非本次修改造成的既有問題

唯讀複核，不得修改任何檔案，也不要執行會改檔的指令。用繁體中文（台灣）回覆。
