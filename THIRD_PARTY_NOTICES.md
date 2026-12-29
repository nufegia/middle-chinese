# 來源與授權

各部分依下列授權分別提供。重用一個檔案時，請同時保留其中引入的材料及相應的聲明。線上版及離線單頁的「資料來源 → 資料與字型授權」均收錄[署名和授權文本](data/L.json)。

## 專案本身

| 部分 | 授權與署名 |
| --- | --- |
| 原創網頁程式、樣式、工具與測試 | [MIT](LICENSE)，© 2026 nufegia 及本專案貢獻者 |
| 原創擬音方案、考證文字、表格與編校成果中的原創部分 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，署名「[中古漢語](https://github.com/nufegia/middle-chinese) · nufegia 及貢獻者」，轉用時請註明改動 |
| [詞例索引](data/W)中的衍生編選與整合 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，原始資料的署名及授權一併保留，改編此索引請以相同授權分享 |

古籍原文、事實資料、引文、第三方資料與字型依各自的權利狀態處理。專案對其不另主張權利。下載的單頁包含程式、字型和多份資料，轉載整頁請保留內嵌聲明。

## 《廣韻》和字形

- [Project NK2028 的《廣韻》校錄與字序對照](https://github.com/nk2028/tshet-uinh-data/tree/99fcf87c3b492d39959f19fb5c4cae8f37ae14e4)採 [CC0 1.0](https://github.com/nk2028/tshet-uinh-data/blob/99fcf87c3b492d39959f19fb5c4cae8f37ae14e4/LICENSE)。[重建程式](tools/guangyun.py)以該版的「韻書/廣韻.csv」和「src/字序表.csv」取得釋文、校錄行與對照字形，保留專案編號和校字記錄，加上本方案擬音。編次差異見[建置說明](CONTRIBUTING.md#重建廣韻字表)。
- [韻典網](https://ytenx.org/kyonh/)為讀者查單字、小韻及書影的外部入口。公開字表由上述 NK2028 版本重建，不打包韻典網的資料庫或書影。[韻典網資料使用條款](https://github.com/BYVoid/ytenx/blob/master/DATA_LICENSE.md)另見原站。
- 中國大陸 2013 年[《通用規範漢字表》及附表](https://www.gov.cn/zhengce/content/2013-08/19/content_1289.htm)界定 8,105 字範圍。規範序、字形、音切與字典位置碼參考 [Unicode Unihan](https://www.unicode.org/reports/tr38/) 13.0、17.0、18.0 的相關欄位，已篩選、合併及按字義重排。© 1991–2026 Unicode, Inc.，[Unicode License v3](https://www.unicode.org/license.txt)。
- [BYVoid 及 OpenCC 貢獻者](https://github.com/BYVoid/OpenCC/tree/a5180266ceec7881fa10e487d4c49f513ba80d9f/data/dictionary)的字形及詞組對照，Apache 2.0。用於建立異寫索引與區分簡化合併字。查字與選讀保留原文。

## 詞例與今音

[CPP 多音字資料集](https://github.com/X-CCS/g2pM/tree/880514b542a259cf4b15cb0bd1c1f980bd6515f8/data)用於開發時的錯例分析與離線對照，詳見[原論文](https://arxiv.org/abs/2004.03136)及[測試說明](CONTRIBUTING.md#重現現代多音字對照)。正式測試只讀本機的測試檔。倉庫與發行包不附原語料、標注或模型。

[版本索引](data/W/refs.json)記錄檔案路徑與提交版本。詞形經歸併、分詞和逐位比對，保留命中的字位、指定字次、所用記音、資料行號或經換算的詞界權重。輸入法詞表用於辨義和詞界，不提供本專案的中古音值。

| 材料 | 採用方式與授權 |
| --- | --- |
| [mozillazg · phrase-pinyin-data](https://github.com/mozillazg/phrase-pinyin-data/tree/99b9fa87503f6598c94dd7c083c170b71675410b) | 詞語拼音，MIT。上游列有多種詞典來源，另按行引用 [cc_cedict.txt](https://github.com/mozillazg/phrase-pinyin-data/blob/99b9fa87503f6598c94dd7c083c170b71675410b/cc_cedict.txt)。[CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) © CC-CEDICT contributors，衍生詞例索引依 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供 |
| [小麥注音 McBopomofo](https://github.com/openvanilla/McBopomofo/blob/be42b296b2c1b1b88af8d5cc16592ea4b02a35c7/Source/Data/BPMFMappings.txt) | Mengjuei Hsieh 等，選讀字位的注音對照，MIT |
| [結巴分詞](https://github.com/fxsjy/jieba) | Sun Junyi，詞頻換算為詞界權重，MIT |
| [CanCLID 粵語詞表](https://github.com/CanCLID/rime-cantonese-upstream/tree/be63f55cd92ec1703ceb50de0713013d0a01cab8)及 [Rime Cantonese](https://github.com/rime/rime-cantonese/blob/9e609bae850c82f83d66e7ce11646bb63ec66cb4/jyut6ping3.chars.dict.yaml) | CanCLID，摘取字音、按義重排及比對詞組，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [香港語言學學會粵拼表](https://github.com/lshk-org/jyutping-table/tree/dad2dd6d6f02fc51138ecc6818f7b38eba5c2ad3) | LSHK，按字義擇讀並標記行號，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [《漢語字典》](https://github.com/kfcd/hyzd/tree/04987755b16264636c01d28df4d96fa14dadd210)及[《粵語字典》](https://github.com/kfcd/yyzd/tree/6cfb10f9ab8061b0357cf7b27c4333a275dacc28) | 開放詞典 KFCD，選用與義項相合的詞例、普通話及粵音，附出處索引，[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| [《康熙字典》電子文本](https://github.com/7468696e6b/kangxiDictText) | 7468696e6b，節取有關字頭與切語，MIT |
| [TshetUinh.js](https://github.com/nk2028/tshet-uinh-js)、[推導方案集](https://github.com/nk2028/tshet-uinh-examples) | Project NK2028，參考音類及普通話、廣州話推導作今音對照，MIT |

[字書卷頁索引](data/BK.json)、[選讀文獻](data/W/sources.json)和[站內書目](src/sources.html)列出其餘核對材料。包括漢籍リポジトリ所收《集韻》《類篇》等古籍、《漢語大字典》、[粵音資料集叢](https://github.com/jyutnet/cantonese-books-data/tree/acb4fd2557587a9f582ec4168e1314307cb257b8)、臺灣教育部字辭典、白一平與沙加爾字表等。書名、頁碼、行號、字音及短引文供查證。外部連結所指書影、辭典及全文各循原站條款。

[異讀辨析](data/W/reviews.json) 另核對漢籍リポジトリ所收《五音集韻》《古今韻會舉要》、四部叢刊本《廣韻》、《五侯鯖字海》書影及 [CBETA 佛典校記](https://github.com/cbeta-git/xml-p5a)等。書影與校記連到原站。詞義判斷、異文取捨及參讀說明由本專案撰寫。

## 內嵌字型

[思源黑體](https://github.com/adobe-fonts/source-han-sans)（Adobe、Google）、[遍黑體](https://github.com/Losketch/Plangothic-Project/releases/tag/V2.9.5795)（Fitzgerald P. Köeingsegg）、[Noto Sans](https://github.com/notofonts/latin-greek-cyrillic) 及 [Noto Sans Math](https://github.com/notofonts/math)（The Noto Project Authors）按 [SIL OFL 1.1](https://openfontlicense.org/open-font-license-official-text/) 提供。按本表所需字形裁切、轉為 WOFF2、改用 Rime 開頭的名稱，並組合作「⿱𱡘正」的俗字供顯示。衍生字型同採 OFL 1.1，隨附[版權與授權全文](src/fonts/OFL.txt)。
