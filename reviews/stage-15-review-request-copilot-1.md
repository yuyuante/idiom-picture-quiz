# 複核請求：第 15 階段（Copilot）

製作方工具：Claude Code（Anthropic）
生圖方工具：Codex（OpenAI）
審查方工具：Copilot（預檢實際模型 mai-code-2-flash）
複核輪次：第 1 輪

## 範圍

commit 41f5af1（`git show 41f5af1 --stat`）：題庫由 185 題擴充為 190 題（186 至 190：世外桃源、雀屏中選、露出馬腳、日月如梭、人去樓空）。實作說明見 reviews/stage-15-implementation.md。

## 複核重點

1. data/candidates.json、src/data/idioms.json 新增 5 題的正文、注音、釋義、entryId、sourceUrl 是否與 data/raw 的成語典資料一致。注意：candidates 的 `order` 比題號小 1 是既有慣例（第 13 階段已說明），不算錯；雀屏中選、露出馬腳的 entryId 與 sourceNumber 不同是官網正文 ID 所致。
2. data/difficulty-scores.json、data/difficulty-scores.md 新增評分是否與 scripts/build-idioms.ts 公式一致，md 表格排序與既有 185 列是否一致。
3. variant-chars.ts、similar-chars.ts 新增 8 字是否合理；alternative-forms.ts 對魚目混珠補排除「梭」、對引狼入室補排除「虎」是否必要且不影響其他題。
4. 測試數字（185→190、740→760、135→140）是否只是跟著題庫擴充，沒有放寬任何檢查條件。
5. raw-images/selection.json、public/images/186 至 190.webp 與選圖是否一致；圖片是否無文字、無現代或西式元素、無暴力（可讀取 raw-images/186-a.png 等檔；雀屏中選的圖有箭射中孔雀尾羽，請確認沒有傷害鳥身）。
6. 文件（STATUS.md、reviews/stage-15-implementation.md、raw-images/log.md、prompts/image-prompts.md）所述事實是否與實際相符，用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：
1. 簽入前必須修改
2. 不改也不影響
3. 非本次修改造成的既有問題

唯讀複核，不得修改任何檔案，也不要執行會改檔的指令。用繁體中文（台灣）回覆。
