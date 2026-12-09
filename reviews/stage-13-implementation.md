# 第 13 階段：重複字成語第 2 批 171 至 180（具象第 6 批）

日期：2026-12-09。狀態：Copilot 複核 2 輪通過（第 1 類 0 項），見 reviews/stage-13-review-copilot-*.md。製作方工具：Claude Code。生圖方工具：Codex。

## 內容

- 新增 10 題：戰戰兢兢、亭亭玉立、竊竊私語、大腹便便、步步為營、屋下架屋、井井有條、風塵僕僕、衣冠楚楚、逃之夭夭。題庫 180 題，可用 180 題（18 組）。
- 選題來源：成語典主條成語中含重複字、未在題庫者共 109 個，從中挑 10 個畫面明確的。正文 ID 逐題查成語典官網搜尋頁取得（單一結果，標示「主」）。
- 構圖與提示詞：prompts/image-prompts.md「第 13 階段新增」，使用者 2026-12-09 確認。
- 生圖：Codex 依 reviews/stage-13-imagegen-task.md 生成 20 張，0 失敗，見 raw-images/log.md。
- 選圖：Claude 逐題比對，171a、172a、173a、174b、175a、176a、177b、178a、179a、180b，理由見 raw-images/log.md。
- 轉檔：npm run images，180 張，品質皆 80，平均 26819 位元組。
- 評分：data/difficulty-scores.json 新增 171 至 180（人工判斷，無詞頻資料）；rare-chars.json 新增 兢、竊；data/difficulty-scores.md 重排，既有 170 列順序與內容經程式重現核對一致。

## 字表與排除

- variant-chars.ts 新增 15 個答案字（戰、兢、亭、竊、私、腹、便、營、條、塵、僕、楚、逃、夭；大、步、為、冠已存在）。
- similar-chars.ts 同上，每字 3 個形近字。
- alternative-forms.ts 新增：掩耳盜鈴加「鐘」（盜鐘掩耳、掩耳盜鐘），入木三分「石」（入石三分），殃及池魚「之」（魚池之殃）。這些是新字庫使既有題目拼得出成語典其他說法，屬補排除，不是放寬測試。
- 冠的形近字不使用「冕」，因沐猴而冠的字庫會拼出沐猴冠冕。

## 測試數字

170 改 180（題數、答案字 720、新增 130、圖片 180、selection 鍵、build-images 上限），皆為題庫擴充，未放寬任何檢查條件。

## 驗證

- npm test：6 檔、859 項全過，退出碼 0。
- npm run build：成功，precache 192 項，退出碼 0。
- npm run test:e2e：36 項全過（桌面 Chromium 與 Pixel 7），退出碼 0。
- 過程中 build 曾因 variant-chars.ts、similar-chars.ts 有重複鍵（大、步、為、冠）報 TS1117，測試未報錯（後者覆蓋前者）。已移除新增的重複項，既有定義不變。
