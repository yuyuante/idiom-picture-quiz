# 複核請求：第 14 階段（Antigravity）

製作方工具：Claude Code（Anthropic）
生圖方工具：Codex（OpenAI）
審查方工具：Antigravity
複核輪次：第 1 輪

## 範圍

commit 4a45148 之後的 HEAD（`git show HEAD --stat`；若 hash 因修訂而不同，以 HEAD 為準）：題庫由 180 題擴充為 185 題（181 至 185：水到渠成、引狼入室、調虎離山、噤若寒蟬、抱頭鼠竄）。實作說明見 reviews/stage-14-implementation.md。

## 複核重點

1. data/candidates.json、src/data/idioms.json 新增 5 題的正文、注音、釋義、entryId、sourceUrl 是否與 data/raw 的成語典資料一致（可用 scripts/source-idioms.ts 讀取）。
2. data/difficulty-scores.json、data/difficulty-scores.md 新增評分是否與 build-idioms.ts 公式一致，md 表格排序與既有 180 列是否一致。
3. variant-chars.ts、similar-chars.ts 新增 8 字是否合理，alternative-forms.ts 對獨木難支補排除「一」是否必要且不影響其他題。
4. 測試數字（180→185、720→740、130→135）是否只是跟著題庫擴充，沒有放寬任何檢查條件。
5. raw-images/selection.json、public/images/181 至 185.webp 與選圖是否一致；圖片是否無文字、無現代或西式元素、無暴力（可直接讀取 raw-images/181-a.png 等檔）。
6. 文件（STATUS.md、reviews/stage-14-implementation.md、raw-images/log.md、prompts/image-prompts.md）所述事實是否與實際相符，用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：
1. 簽入前必須修改
2. 不改也不影響
3. 非本次修改造成的既有問題

唯讀複核，不得修改任何檔案，也不要執行會改檔的指令。用繁體中文（台灣）回覆。
