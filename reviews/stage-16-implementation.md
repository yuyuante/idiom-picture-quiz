# 第 16 階段：具象第 9 批 191 至 195

日期：2026-12-11。狀態：待複核。製作方工具：Claude Code。生圖方工具：Codex。

## 內容

- 新增 5 題：水泄不通、背水一戰、明珠暗投、心花怒放、九霄雲外。題庫 195 題，可用 190 題（19 組），最難的 5 題暫不計入。
- 選題來源：data/concrete-review.md 第 2 批「中」等級。5 題皆為成語典主條。官網搜尋頁查到的正文 ID 與原始資料 sourceNumber 不同者：背水一戰（1587，sourceNumber 1586）、明珠暗投（1610，sourceNumber 1609），其餘相同。
- 構圖與提示詞：prompts/image-prompts.md「第 16 階段新增」，使用者 2026-12-11 確認。明珠暗投為 2 格構圖。
- 生圖：Codex 依 reviews/stage-16-imagegen-task.md 生成 10 張，0 失敗，見 raw-images/log.md。
- 選圖：191b、192a、193b、194a、195a，理由見 raw-images/log.md。
- 轉檔：npm run images，195 張，平均 27045 位元組。
- 評分：data/difficulty-scores.json 新增 191 至 195（人工判斷，無詞頻資料）；data/difficulty-scores.md 重排，既有 190 列內容經程式核對一致。rare-chars.json 新增 霄、泄。

## 字表與排除

- variant-chars.ts、similar-chars.ts 新增 7 個答案字（泄、通、心、怒、放、霄、雲）。
- alternative-forms.ts 新增兩項補排除：細水長流加「破」（長風破浪）、鳥語花香加「鳴」（花香鳥鳴）。新增答案字改變字庫洗牌結果，使這兩題的字庫拼得出另一個詞目。這是補排除，不是放寬測試。

## 測試數字

190 改 195（題數、答案字 780、新增 145、圖片 195、selection 鍵、build-images 上限與多餘題號測試改用 196），皆為題庫擴充，未放寬任何檢查條件。scripts/check-anagrams.test.ts 逾時上限 30 秒改 60 秒（使用者 2026-12-11 同意，前一提交）。

## 驗證

- npm test：6 檔、919 項全過。
- npm run build：成功。
- npm run test:e2e：36 項全過。
