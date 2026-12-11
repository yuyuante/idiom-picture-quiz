# 複核請求：規則檔合併（Copilot）

製作方工具：使用者與其他工具編輯、Claude Code 簽入（Claude Code 未撰寫內容）
生圖方工具：不適用
審查方工具：Copilot
複核輪次：第 1 輪

## 範圍

未提交變更：`git diff AGENTS.md CLAUDE.md`，以及新檔 GEMINI.md。CLAUDE.md 與 GEMINI.md 改為單行 `@AGENTS.md` 匯入，規則集中到 AGENTS.md。

## 複核重點

1. CLAUDE.md 刪除的內容（進度記錄與接手、分工）是否都已在 AGENTS.md 保留，沒有遺失規則。
2. AGENTS.md 新增的推送規則與既有「Git」一節是否衝突。
3. 用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：1. 簽入前必須修改　2. 不改也不影響　3. 非本次修改造成的既有問題。唯讀複核，不得修改任何檔案。用繁體中文（台灣）回覆。
