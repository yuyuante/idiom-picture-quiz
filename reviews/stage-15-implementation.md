# 第 15 階段：具象第 8 批 186 至 190

日期：2026-12-10。狀態：待複核。製作方工具：Claude Code。生圖方工具：Codex。

## 內容

- 新增 5 題：世外桃源、雀屏中選、露出馬腳、日月如梭、人去樓空。題庫 190 題，全部可用（19 組）。
- 選題來源：data/concrete-review.md 第 2 批「中」等級。這 5 題皆為成語典主條。官網搜尋頁查到的正文 ID 與原始資料 sourceNumber 不同者：雀屏中選（78629，sourceNumber 5347）、露出馬腳（1583，sourceNumber 1582），其餘相同。
- 構圖與提示詞：prompts/image-prompts.md「第 15 階段新增」，使用者 2026-12-10 確認。
- 生圖：Codex 依 reviews/stage-15-imagegen-task.md 生成 10 張，0 失敗，見 raw-images/log.md。
- 選圖：186a、187b、188a、189a、190b，理由見 raw-images/log.md。
- 轉檔：npm run images，190 張，平均 27032 位元組。
- 評分：data/difficulty-scores.json 新增 186 至 190（人工判斷，無詞頻資料）；最大同分群 5 題。data/difficulty-scores.md 重排，既有 185 列內容與相對順序經程式核對一致。rare-chars.json 新增 屏、梭。

## 字表與排除

- variant-chars.ts、similar-chars.ts 新增 8 個答案字（世、外、屏、選、露、腳、梭、去）。
- alternative-forms.ts 新增兩項補排除：魚目混珠加「梭」（新字 梭 使字庫拼得出另一題日月如梭），引狼入室「虎」（引虎入室，《成語典》非主條）。這是補排除，不是放寬測試。

## 測試數字

185 改 190（題數、答案字 760、新增 140、圖片 190、selection 鍵、build-images 上限與多餘題號測試改用 191），皆為題庫擴充，未放寬任何檢查條件。

## 驗證

- npm test：6 檔、899 項全過。
- npm run build：成功。
- npm run test:e2e：36 項全過。
- 既有問題：scripts/check-anagrams.test.ts 單獨執行約 27 秒，逾時上限 30 秒，與其他檔平行執行時曾偶發逾時失敗一次，重跑通過。非本次造成，未修改。
