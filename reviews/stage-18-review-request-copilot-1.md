# 複核請求：第 18 階段（Copilot）

製作方工具：Claude Code（Anthropic）
生圖方工具：Codex（OpenAI）
審查方工具：Copilot
複核輪次：第 1 輪

## 範圍

最新提交 HEAD（`git show HEAD --stat`）：6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖，加上 src/data/idioms.test.ts 的 beforeAll 上限由 30 秒改 60 秒。實作說明見 reviews/stage-18-implementation.md。

## 複核重點

1. idioms.test.ts 只改了逾時數字，斷言未變。
2. stage-5.test.ts：15 加入 regenerated、受保護數量 25→24、51→49 是否只是跟著重生題數調整，沒有放寬檢查。
3. raw-images/selection.json（15a、19b、34b、36a、40b、46a、48b）、public/images/15、19、34、36、40、48.webp 與選圖是否一致（原圖 PNG 在本機 raw-images，未納版控，可讀取）。
4. 新圖是否無文字、無現代或西式元素、無暴力；46 的刀不接觸腳。
5. prompts/image-prompts.md「第 18 階段重生」所述與 raw-images/log.md、HANDOFF.md 事實是否相符，用語是否為台灣正體中文。

## 輸出格式

只用三類回報，無項目寫「0 項」：1. 簽入前必須修改　2. 不改也不影響　3. 非本次修改造成的既有問題。唯讀複核，不得修改任何檔案。用繁體中文（台灣）回覆。
