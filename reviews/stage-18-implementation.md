# 第 18 階段：6 題風格重生與 46 的 b 圖

日期：2026-12-11。狀態：待複核。製作方工具：Claude Code。生圖方工具：Codex。

## 內容

- 使用者 2026-12-11 同意兩項：(1) src/data/idioms.test.ts 的 beforeAll 上限 30 秒調為 60 秒；(2) 處理 6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖。
- 重生：Codex 依 reviews/stage-18-imagegen-task.md 與 prompts/image-prompts.md「第 18 階段重生」v2 提示詞生成 13 張，0 失敗。15 與 46 的提示詞補上「No modern clothing or Western elements.」，其餘 5 題原提示詞已含此句。
- 舊圖改名為 NN-v1-a、NN-v1-b 保留（15、19、34、36、40、48）。
- 選圖：15a、19b、34b、36a、40b、48b，46 維持 46a。理由見 raw-images/log.md。
- 轉檔：npm run images，200 張，平均 26780 位元組。

## 測試變更

- idioms.test.ts：beforeAll 上限 30_000 改 60_000，只放寬讀取 xlsx 的等待時間，斷言不變（使用者同意）。
- stage-5.test.ts：15 文字未變但圖片重生，加入 regenerated 清單（比照 07、24、38），受保護的未重生題 25 改 24、受保護 raw 檔 51 改 49。被保護的基準集合因此少一題（15 的 a、b 與 public 圖），其餘 24 題仍逐位元組比對，沒有放寬任何檢查。

## 驗證

- npm test：6 檔、939 項全過。
- npm run build：成功。
- npm run test:e2e：36 項全過。
