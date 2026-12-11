# 專案現狀（STATUS.md）

每完成一個工作段落更新本檔。最後更新：2026-12-10

## 現狀

- 第 15 階段（具象第 8 批，186 至 190）實作完成並複核通過：Copilot（mai-code-2-flash）第 1 輪第 1 類 0 項（reviews/stage-15-review-copilot-1.md），題庫 190 題，全部可用（19 組）。npm test 899 項、build、e2e 36 項全過。見 reviews/stage-15-implementation.md。

- 第 14 階段（具象第 7 批，181 至 185）實作完成並複核通過：Antigravity 第 1 輪第 1 類 0 項（reviews/stage-14-review-agy-1.md），題庫 185 題。npm test 879 項、build、e2e 36 項全過。見 reviews/stage-14-implementation.md。

- 題庫 190 題（161 至 170 重複字第 1 批，171 至 180 第 2 批，181 至 185 具象第 7 批，186 至 190 第 8 批），可用 190 題，19 組。
- 第 13 階段完成並複核通過：選圖、轉檔、入庫、字表、測試皆已更新。npm test 859 項、npm run build、npm run test:e2e 36 項全過。Copilot（mai-code-2-flash）複核 2 輪，第 1 類 0 項。
- 第 12 階段 Codex 複核第 1 類 0 項（commit 5b49ba0）。
- 分工：製作方為目前登入工具，生圖固定 Codex，審查為此二方以外（見 AGENTS.md「分工」）。

## 未完成

- 已處理：(1) scripts/check-anagrams.test.ts 逾時上限 30 秒調為 60 秒（使用者 2026-12-11「依你建議進行」同意；單獨執行 28 秒通過；屬第 3 類既有問題，待下次審查方一併複核）。待使用者決定 2 項：(2) 是否繼續擬下一批具象候選；(3) 是否處理風格重生與 46 的 b 圖。
- 下一階段內容待使用者指示。可從具象候選「中」等級剩餘 50 題（見 data/concrete-review.md 第 2 批）挑選，或決定 6 題風格重生（15、19、34、36、40、48）與 46 的 b 圖。（輪替紀錄上次審查方為 Copilot，順序下一個是 Claude Code（製作方須排除）、Codex（生圖方須排除），所以下一個新變更取 Antigravity。）

## 更新紀錄

- 2026-12-11：check-anagrams.test.ts 逾時上限 30 秒調為 60 秒，測試未弱化（斷言不變），單獨執行 5 項通過。未開新階段，下一批構圖草稿待使用者指示範圍。

- 2026-12-10：第 15 階段複核通過：Copilot 第 1 輪第 1 類 0 項（第 3 類既有問題與上列 check-anagrams 逾時上限相同，待使用者同意）。

- 2026-12-10：第 15 階段（186 至 190）實作完成：Codex 生圖 10 張，Claude Code 選圖、轉檔、入庫與驗證。第 3 類既有問題 1 項：scripts/check-anagrams.test.ts 單獨執行約 27 秒，接近 30 秒上限，平行執行時曾偶發逾時，待使用者同意是否調高上限。

- 2026-12-10：Codex 依 reviews/stage-15-imagegen-task.md，逐字使用 prompts/image-prompts.md 第 15 階段 v1 英文提示詞，以內建 image_generation 生成 186 至 190 共 10 張候選圖。raw-images/log.md 新增 10 筆來源路徑、v1 與工具回傳後記錄的 UTC 時間。PowerShell 核對 PNG 檔頭、來源／副本 SHA256 與日誌筆數：通過 10 張、失敗 0 張，退出碼 0。git pull 首次因沙箱權限失敗，權限審核後重試成功（Already up to date，退出碼 0）；讀取任務後未再執行 Git 指令。狀態：待審查與挑圖。

- 2026-12-10：第 14 階段（181 至 185）完成：Codex 生圖 10 張，Claude Code 選圖、轉檔、入庫與驗證（npm test 879 項、build、e2e 36 項），Antigravity 複核 1 輪第 1 類 0 項。第 3 類既有問題 1 項：STATUS.md 第 13 階段紀錄的「規則文件」已改「規則檔案」（使用者同意）。

- 2026-12-10：Codex 依 reviews/stage-14-imagegen-task.md，逐字使用 prompts/image-prompts.md 第 14 階段 v1 英文提示詞，生成 181 至 185 共 10 張候選圖；成功 10 張、失敗 0 張、重試 0 次。raw-images/log.md 新增 10 筆原始路徑、版本與 UTC 時間。PNG 檔頭、來源／副本 SHA256 與日誌筆數核對通過（PowerShell，退出碼 0）。git pull 首次因沙箱權限失敗，權限審核後重試成功（Already up to date，退出碼 0）；讀取任務規格後未再執行 Git 指令。狀態：待審查與挑圖。

- 2026-12-10：備份 raw-images（429 檔，643 MB）與 data/raw（3 檔）到 D:\OneDrive\Backups\idiom-picture-quiz，檔數與 01-a.png 雜湊核對相符。核對具象候選：201 筆皆已複核（第 1 批 25 筆、第 2 批 175 筆，2026-12-05），pending-decisions.md 所稱「176 筆未複核」已過時。未入庫者：中 60、低 68、高 2（泰山壓卵、以卵投石，使用者已決定不收）。下一步需使用者從中 60 題挑選，抽象者先列構圖說明。（待審查）

- 2026-12-09：第 13 階段複核通過並推送。Antigravity 複核規則檔案 2 輪（0 項），Copilot 複核第 13 階段 2 輪（0 項，第 1 輪 1 項經說明後改列第 2 類）。
- 2026-12-09：第 13 階段實作完成（見 reviews/stage-13-implementation.md）。生圖 20 張由 Codex 完成，選圖、轉檔、入庫、驗證由 Claude Code 完成。
- 2026-12-09：Codex 依 reviews/stage-13-imagegen-task.md 逐字使用英文提示詞，生成 20 張候選圖，失敗 0 張、重試 0 次；PNG 檔頭、來源與副本 SHA256、20 筆日誌核對通過（PowerShell，退出碼 0）。本次起始 git pull 因 .git/FETCH_HEAD 存取被拒而失敗，未同步；讀取任務後未再執行 Git 指令。

- 2026-12-09：建立本檔，核對 161 至 170 轉檔已完成。
- 2026-12-09：Codex 複核 commit 6f322c5，第 1 輪第 1 類 2 項已修正，第 2 輪 0 項通過（reviews/stage-13-docs-review-codex*.md）。

## 接手規則

進入本專案目錄時先讀本檔，從「未完成」續作。每完成一個段落更新本檔。
