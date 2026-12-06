# 第 7 階段 Codex 複核紀錄（具象第 1 批與 51 整張顯示）

範圍：git diff e1f41cc..894fad1。指令：codex exec -s read-only，審查者不修改檔案。

## 第 1 次

Major：`src/game/similar-chars.ts:5`、`src/game/variant-chars.ts:10` 將「籍」列為干擾字且未排除；第 58 題實際出現「籍」，但教育部收錄[杯盤狼籍](https://dict.revised.moe.edu.tw/dictView.jsp?ID=14727)，會讓合法替代寫法被判錯。應移至排除表。

Minor：`prompts/image-prompts.md:483` 仍記載待確認構圖、題號暫定，與本次送審狀態不符。

查核指令：`git grep -n '藉:' HEAD -- src/game/similar-chars.ts src/game/variant-chars.ts`，命中 2 行，退出碼 0。

Blocker 0、Major 1、Minor 1

處理：藉的異體字加入籍並移出形近字（形近字改為借、藏、蓄），更新提示詞狀態文字，提交後送第 2 次。

## 第 2 次（只複核上述兩項）

HEAD：異體表藉含籍、形近表藉不含籍；依排除邏輯，第58題不含籍。新增[藏](https://dict.variants.moe.edu.tw/dictView.jsp?ID=38918)、[蓄](https://dict.variants.moe.edu.tw/dictView.jsp?educode=A03536)未見替代答案問題。
Minor：狀態已更正。
`git show --check HEAD`退出碼0。待審查。
Blocker 0、Major 0、Minor 0

## 第 3 次（題目排序：id 永久編號加 levelOrder，範圍 0f5eaa9..b92f4e8）

待審查；未發現需列報問題。

實跑唯讀 `node` 新舊版比較：63 題通過、0 失敗，退出碼 0；`git diff --check 0f5eaa9..b92f4e8` 無輸出，退出碼 0。未重跑 npm 測試。

Blocker 0、Major 0、Minor 0

## 第 4 次（第 8 階段：71 題，範圍 668060d..a4a7125）

Major：[idioms.json:115](/D:/code/idiom-picture-quiz/src/data/idioms.json:115)：71 字庫能拼出[《成語典》合法替代說法「同船濟水」](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=4646)，卻判錯。應排除造成歧義的干擾字並補回歸測試。唯讀 `node` 重現：1 通過、0 失敗，退出碼 0。

Minor：[log.md:340](/D:/code/idiom-picture-quiz/raw-images/log.md:340)：68 已選 b 並轉檔，仍記未生圖，缺生成與選圖紀錄。
Minor：[image-prompts.md:567](/D:/code/idiom-picture-quiz/prompts/image-prompts.md:567)：仍列構圖及排除題待決，未同步使用者決定。

Blocker 0、Major 1、Minor 2

處理：新增 src/game/alternative-forms.ts 依題排除替代說法所需字（6 題），並新增全庫掃描回歸測試；更新 68 紀錄與提示詞狀態。

## 第 5 次（只複核上述修正，9bb5a08）

未發現 Blocker 或 Major。掃描涵蓋與答案共用字的詞目；字磚不可重複使用，故略過重複字詞目合理。逐題排除僅改動六題，井底之蛙等含「之」答案不受影響。

執行 `git show 9bb5a08` 及唯讀 `node` 比對：六題舊移除提示驗證皆通過，0 失敗，退出碼 0；揭字提示依格位重建亦不受影響。

Minor：68 紀錄與提示詞狀態均已修正；待審查。

Blocker 0、Major 0、Minor 0

## 第 6 次（07、24、38 重生，範圍 3a81c20..7356565）

Major：stage-5.test.ts:96、108 僅驗證 a、b 存在及選中圖異於基準；三題皆選 a，故 b 換回舊圖仍通過，構成斷言放寬。25 題比對及 57−6＝51 正確，新增排除僅三題；SHA、轉檔一致，英文提示詞合規，38 可表達整顆未咀嚼。
Minor：07、38 中文構圖仍殘留白手杖、喉部示意舊述。
唯讀指令：`node -e` 驗證轉檔3通過0失敗；`git diff --check` 無錯，退出碼皆0。
Blocker 0、Major 1、Minor 1

處理：stage-5.test.ts 新增「重生題 a、b 兩張都必須與基準不同」；更新 07、24、38 中文構圖說明。

## 第 7 次（只複核上述修正，3a3d608）

待審查：新斷言涵蓋 07、24、38 的 a、b；三題中文說明與第 2 版提示詞一致。
Minor：無。
`git show 3a3d608` 退出碼 0；未重跑測試。
Blocker 0、Major 0、Minor 0

## 第 8 次（npm audit 以 overrides 修補，19baebb）

無 Blocker／Major。[glob](https://github.com/advisories/GHSA-qxr8-q827-836c) 14.0.7、[minimatch](https://github.com/advisories/GHSA-c859-jr93-m5j4) 11.0.10 已修補，lock 無舊版。增1刪14改3合理；未見禁用來源，間接相依調整未違反直接相依清單。

Minor：建置與離線測試涵蓋現行流程，未全面涵蓋跨版差異；唯讀 `node` 探測2項通過、0失敗，退出碼0。

待審查。Blocker 0、Major 0、Minor 1

## 第 9 次（回合 A：題庫 127 題、同字異序改為接受，f06a708）

Major：similar-chars.ts:85 將「菓」列為「果」的干擾字，variant-chars.ts:85 卻漏列；實測第 96 題「碩果僅存」出現兩字，玩家拼「碩菓僅存」會被判錯。應將「菓」移至異體字表。[教育部依據](https://dict.variants.moe.edu.tw/dictView.jsp?ID=20764&la=0)。

唯讀 `node --input-type=module` 檢查：127 題 accepted、難度、全表掃描、2480 組提示情境、17 張舊圖雜湊及4組異常存檔均通過，0失敗，退出碼0；未新增相依。

Minor：無。狀態：待審查。
Blocker 0、Major 1、Minor 0

處理：菓列入果的異體字並移出形近字；孰同樣視為熟的異體字，移出形近字。

## 第 10 次（回合 B：組別抽題，範圍 9e53a65..4811649）

Major：
- `src/main.tsx`：複習題若已揭開四格，初始化即答對，卻只有操作轉移會更新 `done`，導致該組永遠無法完成。
- `src/game/groups.ts`：舊進度或擴充題庫後若剩不足 10 題，直接產生短組；新增測試接受此行為，違反核可的每組 10 題規格。

Minor：`group-store.ts` 將混合毀損項目直接濾除，可能沿用殘缺組；重複 id 會拒收。

以 `$reviewScript | node` 唯讀驗證：4 通過、0 失敗、退出碼 0；首輪轉譯失敗，退出碼 1。舊存檔正整數驗證無上限；逐關解鎖與一致性測試刪除符合規格。狀態：待審查。

Blocker 0、Major 2、Minor 1

處理：複習題開場答對補記完成（新增 e2e 8e）；未答對題不足 10 題時以已答對題補滿；毀損的組別存檔整份作廢（改寫並新增測試）。

## 第 11 次（只複核上述修正，8d697c4）

唯讀複核 `git show 8d697c4`（退出碼 0）：兩項 Major 已修正；8e 原修正前會失敗。一般組至少留一題未答對，補滿不會開場完成；可用題全答對才進複習組。未重跑測試，狀態待審查。
Minor：格式不合格項目使整份存檔作廢，已修正。
Blocker 0、Major 0、Minor 0

## 第 12 次（難度細分項，48e3ef6；首次依三分類記錄）

1 必須修改：無。三處公式一致，兩支程式均正確處理非整數 D。
2 不影響：取兩位會合併近分；易／中邊界同為 7.43，依編號固定分層，無浮點排序風險。
3 既有問題：未發現。

唯讀 `git show 48e3ef6`、`node` 檢核：127 筆一致、100 次抽題通過、0 失敗，退出碼 0；前兩次檢核腳本錯誤退出 1。待審查。

Blocker 0、Major 0、Minor 0

## 第 13 次（70 一葉知秋重生，53f8907）

1 簽入前必須修改：無。
2 不改也不影響：楓葉明顯、單格，無文字符號及現代／西方元素；512×512、15372＜81920 位元組；提示詞、選 b 與日誌一致，舊 a／b 圖留存。
3 既有問題：git status 非工作樹錯誤。
查核：git show、Python，通過；退出碼0。待審查。

## 第 14 次（第 11 階段 160 題，12e43b5..160bc79）

1. 簽入前必須修改：①153–157正文ID有誤，例如[153應為1383](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1383)；③140的[堀＝窟](https://dict.variants.moe.edu.tw/dictView.jsp?ID=31904)、154的[荃通筌](https://dict.variants.moe.edu.tw/dictView.jsp?ID=68457)誤當干擾字。

2. 不改也不影響：①33筆原文、來源編號／列號及核可齊全；②評分合法；③實增65字，兩表無交集、無同題答案字；④河、傍正確；⑤138一致，舊選圖b紀錄可補註；⑥僅題數更新，未放寬斷言。

3. 既有問題：晃動測試輪詢短暫class；偶發原因未定。

`node --input-type=module`資料核對：33通過、0失敗，退出0。待審查。

處理：第 1 類兩項已修正（正文 ID 依成語典網站更正，堀與荃改列異體字）。第 3 類「晃動測試偶發失敗」待使用者決定。

## 第 15 次（只複核上述修正，cf48ee8）

1. 必須修改：無；六筆正文 ID、網址修正正確。
2. 不改無影響：[荃通筌](https://dict.variants.moe.edu.tw/dictView.jsp?ID=68457)，列排除表合理；堀分類正確。
3. 既有問題：抽查其餘六題未見誤碼，含[出水芙蓉1317](https://dict.idioms.moe.edu.tw/idiomView.jsp?ID=1317)。

`git show cf48ee8` 退出碼0；未重跑測試。待審查。

## 第 16 次（第 12 階段：重複字限制取消與 161 至 170，ae28bc4..HEAD）

1. 簽入前必須修改：0 項。重複字揭字、還原及移除邊界未見錯誤；10 題來源列號、評分與 15 字表均核對相符。
2. 不改也不影響：建議將「只揭第 4 格、先手放眈再揭字」納入永久回歸測試。不同字數公式符合新規格，干擾字仍嚴格要求 20 字去重。
3. 既有問題：本範圍未發現。

實跑 `node --disable-warning=ExperimentalWarning -`：盤面檢查 46,400 次、失敗 0、退出碼 0；未重跑完整測試。狀態：待審查。

處理：第 2 類建議已自行處理，新增兩項回歸測試（先手放眈再揭字、只揭最後一格）。
