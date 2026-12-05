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
