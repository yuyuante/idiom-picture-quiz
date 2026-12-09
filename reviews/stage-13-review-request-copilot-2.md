# 複核請求：第 2 輪（僅審第 1 輪第 1 類項目的回覆）

製作方工具：Claude Code；審查方工具：Copilot

第 1 輪第 1 類 1 項：data/candidates.json 新增題 order 為 170 至 179，與題庫編號 171 至 180 不一致。

製作方回覆：不修改，理由：
1. order 是候選清單的流水序號，不是題號。既有資料已有位移：虎視眈眈 order 160、題號 161；非驢非馬 order 169、題號 170；order 71 另有一筆重複。新增題只是接續既有流水序號（169 後為 170）。
2. 讀取 order 的程式只有 scripts/check-candidates.ts（第 50 題以前的初次核對），scripts/build-idioms.ts 與遊戲程式都只用 selected 的 id。題號與 entryId 的對應來自 selected 與 additions，兩者已核對一致。
3. 把新增題 order 改成 171 至 180 會在 170 後留缺口，與既有序列不連續。

請判斷此項是否屬簽入前必須修改。可讀 data/candidates.json 與 scripts/check-candidates.ts、scripts/build-idioms.ts。輸出格式同第 1 輪三類，每項附檔案行號依據。唯讀，不得修改任何檔案，繁體中文（台灣）。
