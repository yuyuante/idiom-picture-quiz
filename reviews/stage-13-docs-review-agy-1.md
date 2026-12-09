# 第 1 輪：Antigravity 複核（範圍：6f322c5、56a35e9 與未提交的 AGENTS.md、CLAUDE.md 差異）

製作方工具：Claude Code；審查方工具：Antigravity


- 製作方工具：Claude Code（Anthropic）
- 生圖方工具：Codex（本次不涉及）
- 審查方工具：Antigravity（Google Gemini）
- 複核範圍：`commit 6f322c5`、`commit 56a35e9`（[STATUS.md](file:///D:/code/idiom-picture-quiz/STATUS.md)、[AGENTS.md](file:///D:/code/idiom-picture-quiz/AGENTS.md)、[CLAUDE.md](file:///D:/code/idiom-picture-quiz/CLAUDE.md)、`reviews/stage-13-docs-review-*.md`），以及尚未提交的 `git diff -- AGENTS.md CLAUDE.md`。

---

## 1. 簽入前必須修改（1 項）

1. **[CLAUDE.md](file:///D:/code/idiom-picture-quiz/CLAUDE.md#L3) 與 [CLAUDE.md](file:///D:/code/idiom-picture-quiz/CLAUDE.md#L13-L18)（及 [AGENTS.md](file:///D:/code/idiom-picture-quiz/AGENTS.md#L54-L59)）規則互相矛盾**
   - 依據：`CLAUDE.md` 第 3 行仍明文寫死「`Claude Code 在本專案擔任審查者，Codex 為實作者。`」，與同檔第 15 行及 `AGENTS.md` 第 56 行新增的「`製作方為目前登入的工具（Claude Code、Codex 等），不固定。`」直接衝突。
   - 建議：將 `CLAUDE.md` 第 3 行改為不寫死固定角色的表述（例如「實作與共同規則見 `AGENTS.md`，兩者衝突時以 `AGENTS.md` 為準」），消除同檔前後矛盾。

---

## 2. 不改也不影響（3 項）

1. **[AGENTS.md](file:///D:/code/idiom-picture-quiz/AGENTS.md#L1) 標題尚未隨「分工」更新**
   - 依據：第 1 行標題仍為「`# AGENTS.md：Codex 實作規則`」，但第 56 行已改為製作方不固定（Claude Code、Codex 等皆可擔任）。建議改為「`# AGENTS.md：專案實作規則`」或「`# AGENTS.md：實作規則`」，使標題與內文一致。
2. **[CLAUDE.md](file:///D:/code/idiom-picture-quiz/CLAUDE.md#L10) 與 [AGENTS.md](file:///D:/code/idiom-picture-quiz/AGENTS.md#L19-L23) 的 Git 規則結構與細節不對稱**
   - 依據：`CLAUDE.md` 將「階段結束提交並推送到 `origin`」放在「`## 進度記錄與接手`」中，未列出 `禁止新增其他遠端` 與提交訊息格式（`階段 N：<內容摘要>`）；`AGENTS.md` 則獨立於「`## Git`」。因 `CLAUDE.md` 已聲明以 `AGENTS.md` 為準，不構成衝突，但建議改為直接參照 `AGENTS.md` 的 Git 一節，避免日後重複維護產生分歧。
3. **[AGENTS.md](file:///D:/code/idiom-picture-quiz/AGENTS.md#L58) 與 [CLAUDE.md](file:///D:/code/idiom-picture-quiz/CLAUDE.md#L17) 可釐清「不涉及生圖」情境**
   - 依據：條文寫明「`審查方須為製作方與生圖方以外的工具。製作方為 Claude Code 時，審查方從 Antigravity、Copilot 輪替選取`」，建議補充說明不涉及生圖的純文件／程式碼變更是否仍須排除 Codex（對照 `commit 6f322c5` 曾由 Codex 複核），避免日後解讀不一。

---

## 3. 非本次修改造成的既有問題（0 項）

- 0 項。

---

## 核對摘要與實際執行結果

- **事實核對（[STATUS.md](file:///D:/code/idiom-picture-quiz/STATUS.md)）**：
  - 題庫與圖片：`data/candidates.json` 共 170 題（末 10 題為重複字成語），`public/images/` 共 170 個 `.webp`，`161.webp` 至 `170.webp` 全數存在。
  - 複核紀錄：`commit 5b49ba0` 確為第 12 階段 Codex 複核第 1 類 0 項、狀態「待審查」；`commit 56a35e9` 的 [stage-13-docs-review-codex.md](file:///D:/code/idiom-picture-quiz/reviews/stage-13-docs-review-codex.md) 與 [stage-13-docs-review-codex-2.md](file:///D:/code/idiom-picture-quiz/reviews/stage-13-docs-review-codex-2.md) 與 `STATUS.md` 更新紀錄一致。
  - `raw-images`：扣除本次範圍外新增的 171 至 179（18 張 PNG）後，確為頂層 360 個檔案（357 張 PNG 加 `log.md`、`review.html`、`selection.json`）、含 `retired` 子資料夾、9 題 v1 舊圖與 `55-c.png`，與 `2026-12-09 實測` 描述相符。
  - 171 至 180 成語名稱與 `prompts/image-prompts.md` 末段一致。
- **Git 新舊規則殘留檢查**：`AGENTS.md` 與 `CLAUDE.md` 皆無殘留「禁止 `git push`」字句（僅 `AGENTS.md` 第 21 行括號內說明「取代原『只在本機提交』」）。
- **用語與編碼檢查**：審查範圍內所有檔案皆為台灣正體中文，未發現簡體字或禁用陸式用語；編碼皆為 UTF-8（無 BOM）、換行皆為 LF。
- **實際執行指令（皆為唯讀，未修改任何檔案，未執行建置或測試）**：
  - `git show --stat 6f322c5 56a35e9`、`git diff -- AGENTS.md CLAUDE.md`、`git log --oneline -n 15`：退出碼 0。
  - `Get-ChildItem` 核對 `public/images` 與 `raw-images`：退出碼 0。
  - `Get-Content data\candidates.json -Raw -Encoding UTF8 | ConvertFrom-Json`、`git show 5b49ba0 -- reviews/stage-7-review-codex.md`、`git status --short`：退出碼 0（註：前一次未加 `-Encoding UTF8` 時 JSON 解析失敗，補上參數後重跑通過）。
  - `git diff -- STATUS.md`、`git show 1e3debd -- STATUS.md`、`git show 56a35e9 -- STATUS.md`：退出碼 0。
  - 檔案 BOM／LF 檢查與 `prompts/image-prompts.md` 末段標題核對：退出碼 0。
