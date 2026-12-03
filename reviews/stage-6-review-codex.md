# 第 6 階段複核（Codex）

日期：2026-12-03（Asia/Taipei）。階段狀態：待審查。

範圍：題庫擴充到 53 題、51 分鏡輪播原型、文件。

結果：第 1 次 Blocker 0、Major 1、Minor 1。修正後第 2 次 Blocker 0、Major 0、Minor 1。Minor 為文件狀態，已補註。

## 第 1 次（原始回報）

**Blocker：0、Major：1、Minor：1。狀態：待審查。**

1. **Major：新增題目未經核可仍可產生題庫。**  
   [build-idioms.ts:7](/D:/code/idiom-picture-quiz/scripts/build-idioms.ts:7) 只檢查 `replacements`，未檢查 `additions.approved`。記憶體模擬將三筆新增全部改成 `false`，仍產生 53 題、退出碼 0。建議驗證新增核可，並核對新增紀錄與 `selected` 的編號、詞目一致。

2. **Minor：文件狀態未同步。**  
   [trial-abstract.md:3](/D:/code/idiom-picture-quiz/prompts/trial-abstract.md:3) 仍寫「尚未進入 idioms.json」；[pending-decisions.md:79](/D:/code/idiom-picture-quiz/reviews/pending-decisions.md:79) 仍記錄 263 項單元測試、24 項瀏覽器測試，與目前結果不符。

其餘核對結果：

- HEAD 為 `884b224`；前 50 題資料完全不變，既有 public 圖片無差異。
- 新增為 51 破鏡重圓／b、52 因噎廢食／b、53 一丘之貉／a；三張均為 512×512，低於 80 KiB。
- 近似字、異體字、原文比對及同字異序檢查通過。
- 第 51 關遮罩位置符合圖片；計時器有清理、關卡切換有 `key`、遮罩有 `aria-hidden`。桌面與手機截圖未見遮罩錯位。第 52 關目前顯示全圖，沒有逐格播放。

實際驗證：

| 指令 | 結果 | 退出碼 |
|---|---|---|
| `npm test` | 265 通過、0 失敗 | 0 |
| `npm run build` | 建置成功 | 0 |
| `npm run test:e2e` | 30 通過、0 失敗 | 0 |
| `git diff --check` | 無錯誤 | 0 |

未修改來源檔案、提交或推送；未執行 `npm audit` 或安裝套件。

## 第 2 次（原始回報）

**Blocker 0、Major 0、Minor 1。狀態：待審查。**

原 Major 已修正：additions 必須與 selected 第 51 題起逐筆對應編號、詞目、順序及筆數，且嚴格要求 `approved === true`。缺少 additions 也無法通過。

剩餘 Minor： [trial-abstract.md](D:/code/idiom-picture-quiz/prompts/trial-abstract.md:19) 仍要求單一場景，與 [pending-decisions.md](D:/code/idiom-picture-quiz/reviews/pending-decisions.md:77) 記載的三格分鏡不一致，應補上實際採用版本或註明舊稿。

實際驗證：

- `npm test`：265 通過、0 失敗，退出碼 0。
- 記憶體測資驗證：11 通過、0 失敗，退出碼 0，未寫入正式檔案。
- `node scripts/build-idioms.ts`：退出碼 1，原因為正式題庫已存在的覆寫保護，符合預期。
- `git diff --check`：退出碼 0。

HEAD 仍為 `884b224`；未執行 `--write`、Git 提交或 npm audit，未修改專案檔案。
