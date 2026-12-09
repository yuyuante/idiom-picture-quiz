# 第 2 輪：Copilot 複核（僅審第 1 輪第 1 類項目的回覆）

製作方工具：Claude Code；生圖方工具：Codex；審查方工具：Copilot（實際模型：mai-code-2-flash，開發者 Microsoft，執行期間即時解析 model.call_start，無禁用或相同模型）

## 2. 不改也不影響
- `data/candidates.json:1954-2054`：新增題的 `order` 170–179 確實是候選清單流水序號；正式題庫編號 171–180 則記錄於 `selected` 的 `id`（見 `data/candidates.json:3071-3117`）。兩者用途與欄位相異，不構成錯誤。
- `scripts/check-candidates.ts:12-19`：此核對腳本僅要求前 50 題的 `candidate.order` 等於 `selected.id`；新增題不在此等價規則中。
- `scripts/build-idioms.ts:12-14`：新增題僅核對 `selected` 與 `additions` 的編號、詞目及核可；正式編號則於 `scripts/build-idioms.ts:29-47` 根據 `selected` 建立並強制連續。
- `scripts/build-idioms.ts:47`：題庫編號已驗證為 01–180 的連續序列，符合實際題庫約束。

**結論：原第 1 類項目不屬簽入前必須修改，應改列為「不改也不影響」；第 1 類為 0 項。**

**製作方工具：Claude Code；審查方工具：Copilot；生圖方工具：Codex。**
