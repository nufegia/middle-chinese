# 參與校訂

## 報一處錯讀

[提交勘誤](https://github.com/nufegia/middle-chinese/issues/new?template=reading.yml) 時，請保留原字，指出是句中哪一次出現。附上目前顯示的反切、建議讀法或疑點。能附書名、版本、卷頁、行號或相反的詞例更好。可直接從「預覽與匯出 → 逐字明細」複製有關的一列。只貼與問題有關、可以公開的文字。

修訂「一行字」時，也要試「一行人」和「行走」。古音以字書、音類和字義為據。現代讀音用來辨義。材料只支持借讀時，請留下所借字及取捨理由。

## 本機建置

一般使用者可直接[下載離線單頁](https://github.com/nufegia/middle-chinese/releases/latest/download/middle-chinese.html)。修改專案時，用 Python 3.10 以上、Node.js 22 以上，均僅使用內建模組。從倉庫根目錄執行以下命令。

```sh
python3 tools/site.py build
node tools/check.cjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist/site
```

瀏覽 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。靜態站點使用同站的 JSON，需經 HTTP 開啟。`dist/中古漢語查字.html` 則可直接開啟。兩種成品取自同一份原始檔。推送到主分支後，GitHub Actions 通過校驗才會把 `dist/site/` 發布到 Pages。拉取請求只執行建置和測試。

| 修改目標 | 檔案與檢查 |
| --- | --- |
| 擬音與讀法 | [擬音方案](中古漢語擬音方案.md)是聲母、韻母及調值的依據。主表直接收錄 B 類韻母，查表時只去掉 A。建置時逐條核對[小韻表](小韻表.csv)和[字書補讀](data/Q.json)。同步各表 IPA 時保留 BOM、換行和欄序。 |
| 字頭、校記 | [廣韻字表](廣韻字表.csv)保存檢索鍵、校錄原注和行號。[N.json](data/N.json)存校字、異文和分韻說明，[I.json](data/I.json)存各小韻起始字序及書影頁碼。 |
| 規範字 | [通用規範漢字表](通用規範漢字表.csv)是首選結果。[M.json](data/M.json)保留其餘候選、依據和判斷。改首選時兩處同步。 |
| 今音、異體、書證 | [R.json](data/R.json)按字條流水序存今音，[Q.json](data/Q.json)存字書補讀，[E.json](data/E.json)存專考結論。[BK.json](data/BK.json)存字書出處。 |
| 詞句選讀 | [data/W](data/W) 存編選詞例、詞界權重、字位和行號。查詢、校讀與匯出見 [reader.js](src/reader.js)。 |
| 顯示與操作 | [頁面結構](src/frame.html)、[樣式](src/layout.css)、[資料來源](src/sources.html)、[字型](src/fonts)。新頁及彈窗不自動聚焦控件。 |

## 重建廣韻字表

日常建置不連線。要獨立比對校錄，可執行 `python3 tools/guangyun.py`。程式讀取[固定版本](https://github.com/nk2028/tshet-uinh-data/tree/99fcf87c3b492d39959f19fb5c4cae8f37ae14e4)的兩個 CSV，驗證 SHA-256，預設逐位元組比對。已有該版本檔案可加 `--source 目錄`。確認要重新產生檔案時才加 `--write`。

- 校錄有 25,336 行字條。由其字序對照選出有對應編號的 25,332 行。校錄中的 11 號第 2 字、318 號第 9 字、3113 號第 1a1 字、3390 號第 5 字沒有獨立的專案字次。
- 507 號「𩏑」釋文裡的「亦作韓」另立檢索鍵，兩者共用一行校錄。合計 25,333 個字次。字形層沿用既有字位，10617、18780 兩處檢索鍵與校字分開。
- 「校錄行」以 CSV 檔首為第 1 行。「合注行」指出同訓數字共用的注。「承義行」指向本訓。建置時依校錄次序補顯承接的釋義，引用時可分別核對原注。2230 號的「𦉭」在專案列第 14 字，校錄列第 3 字，承「四」義。
- 同一小韻有不同字次，不能用字形或音標作唯一鍵。今音的流水序為小韻起始序加字次減一。詞例的數字鍵則為小韻次序乘 1,000 再加字次。字書補讀只用 `b` 開頭的內部鍵。

## 詞例與測試

`fixed.json` 每筆記字位（從 0 算起）、字條鍵和說明序號，通假時另有取讀字。`examples.json` 記顯示用文本，`notes.json` 與 `sources.json` 連到文獻。`lex.json` 是詞界及選讀索引。`cross.json` 和 `solo.json` 記資料行號，配合 `refs.json`、`attestations.json` 查版本與記音。這是已整理的詞例資料，建站時不會重新抓取或重算各家詞典。

1. 把短例與容易混淆的相鄰詞例一起加入 [check.cjs](tools/check.cjs)。有繁簡差異時兩種字形都要試。
2. 重新建置並執行測試。另可用 `python3 tools/site.py check 路徑.html` 比對單頁及三份 CSV。
3. 核對單字、正文、證據鏈及逐字明細。請說明材料出處和改動，不提交生成的站點或授權未明的資料庫。
4. 選做的 [CPP 測試資料](https://github.com/X-CCS/g2pM/tree/880514b542a259cf4b15cb0bd1c1f980bd6515f8/data) 可用 `node tools/check.cjs --cpp 目錄` 比對。只檢查能以現代拼音區分候選的字位。此項只衡量現代讀音的一致情形。

授權範圍見[來源與授權](THIRD_PARTY_NOTICES.md)。請以相應授權提交可公開的原創內容。
