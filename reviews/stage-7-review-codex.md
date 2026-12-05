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
