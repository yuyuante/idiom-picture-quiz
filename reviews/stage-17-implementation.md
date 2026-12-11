# 第 17 階段：具象第 10 批 196 至 200

日期：2026-12-11。狀態：待複核。製作方工具：Claude Code。生圖方工具：Codex。

## 內容

- 新增 5 題：望風披靡、一衣帶水、針鋒相對、馬首是瞻、風燭殘年。題庫 200 題，全部可用（20 組）。
- 選題來源：data/concrete-review.md 第 2 批「中」等級。5 題皆為成語典主條，官網正文 ID 與原始資料 sourceNumber 皆相同。
- 構圖與提示詞：prompts/image-prompts.md「第 17 階段新增」，使用者 2026-12-11 確認。
- 生圖：Codex 依 reviews/stage-17-imagegen-task.md 生成 10 張，0 失敗，見 raw-images/log.md。
- 選圖：196a、197a、198a、199a、200a，理由見 raw-images/log.md。
- 轉檔：npm run images，200 張，平均 26875 位元組。
- 評分：data/difficulty-scores.json 新增 196 至 200（人工判斷，無詞頻資料）；data/difficulty-scores.md 重排，既有 195 列內容經程式核對一致，難度值與 idioms.json 一致。rare-chars.json 新增 靡、瞻、燭。

## 字表與排除

- variant-chars.ts、similar-chars.ts 新增 8 個答案字（鋒、靡、首、是、瞻、燭、殘、年）。
- alternative-forms.ts 新增四項補排除：紙上談兵加「螂」（螳螂當車）、門可羅雀加「張」（門可張羅）、一葉知秋加「三」（一日三秋、三秋一日）、月下老人加「虎」（三人成虎）。新增答案字改變字庫洗牌結果，使這四題的字庫拼得出另一個詞目。這是補排除，不是放寬測試。

## 測試數字

195 改 200（題數、答案字 800、新增 150、圖片 200、selection 鍵、build-images 上限與多餘題號測試改用 201），皆為題庫擴充，未放寬任何檢查條件。

## 驗證

- npm test：6 檔、939 項全過。完整執行時 idioms.test.ts 的 beforeAll（讀取成語典 xlsx，上限 30 秒）曾兩次逾時，單獨執行 30 秒通過，再次完整執行通過。屬既有的負載相關不穩定，未修改。
- npm run build：成功。
- npm run test:e2e：36 項全過。
