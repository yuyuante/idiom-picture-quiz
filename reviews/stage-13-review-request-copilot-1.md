# 複核請求：第 13 階段（Copilot）

製作方工具：Claude Code；生圖方工具：Codex；審查方工具：Copilot

## 範圍

第 13 階段新增 10 題（171 至 180，重複字成語第 2 批）。變更內容全文在 git diff 56a35e9 a03ebd5（排除圖片檔，複核時另存為暫存檔，已刪除）（git diff，已排除圖片檔）。實作紀錄在 reviews/stage-13-implementation.md。可直接讀取儲存庫檔案核對，例如 src/data/idioms.json、data/candidates.json。你無法執行 git 與 shell，只讀檔。

## 複核重點

1. 10 題的 text、entryId、sourceNumber、sourceRow 在 data/candidates.json 與 src/data/idioms.json 之間是否一致，編號 171 至 180 是否連續、無重複。
2. src/game/variant-chars.ts、src/game/similar-chars.ts 是否仍有重複鍵（同一字出現兩次），新增字是否每字至少 2 個形近字且不與異體字重疊。
3. src/game/alternative-forms.ts 新增項目的註解與排除字是否合理。
4. 測試修改是否只是題數與清單的擴充（170 改 180、新增 10 題清單），有沒有放寬或刪除檢查。
5. reviews/stage-13-implementation.md 與 STATUS.md 所述事實是否與檔案相符。
6. 用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：
1. 簽入前必須修改
2. 不改也不影響
3. 非本次修改造成的既有問題

每項附檔案與行號依據。唯讀，不得修改任何檔案。用繁體中文（台灣）回覆。
