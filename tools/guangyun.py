#!/usr/bin/env python3
"""從指定版本的 NK2028 兩份 CC0 表重建公開字表。無須個人工作底本。"""
import argparse
import csv
import hashlib
import io
import sys
import zipfile
from functools import lru_cache
from urllib.error import URLError
from collections import Counter
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
REV = "99fcf87c3b492d39959f19fb5c4cae8f37ae14e4"
SHA = {
    "src/字序表.csv": "e831eff170652e4ab3259bbbcf85238d083404dfb3fee7964a7ca8830a76bd24",
    "韻書/廣韻.csv": "efd718c509cc9a96698f9d44a808f421db624727d754c3df71f39a98240ab222",
}
TARGET = ROOT / "廣韻字表.csv"


def require(value, message):
    if not value:
        raise ValueError(message)


@lru_cache(maxsize=1)
def archive():
    url = f"https://codeload.github.com/nk2028/tshet-uinh-data/zip/{REV}"
    with urlopen(url, timeout=50) as response:
        return response.read()


def source(name, folder):
    if folder is None:
        url = f"https://raw.githubusercontent.com/nk2028/tshet-uinh-data/{REV}/{quote(name)}"
        try:
            with urlopen(url, timeout=15) as response:
                raw = response.read()
        except (URLError, TimeoutError):
            # 只取同一版壓縮包中的指定檔，兩條路徑均須通過相同的雜湊檢查。
            with zipfile.ZipFile(io.BytesIO(archive())) as z:
                path, = [k for k in z.namelist() if k.endswith("/" + name)]
                raw = z.read(path)
    else:
        raw = (folder / name).read_bytes()
    require(hashlib.sha256(raw).hexdigest() == SHA[name], f"{name} 版本或內容不符")
    lines = raw.decode("utf-8-sig").splitlines()
    result = list(csv.DictReader(lines))
    require(len(lines) == len(result) + 1, "無法按檔案行號定位")
    return result


def refers(gy, line):
    """先向下找合注，再沿校錄次序向上尋本訓。不可在重排後的字表內找相鄰字。"""
    group = gy[line]["小韻號"]
    joint = line
    while gy[joint]["釋義參照"] == "下":
        joint += 1
    target = joint
    while gy[target]["釋義參照"]:
        target -= 1
    require(gy[target]["小韻號"] == group == gy[joint]["小韻號"], f"合注跨小韻 {line}")
    require(gy[target]["釋義"], f"缺本訓 {line}")
    return joint if joint != line else "", target if target != line else ""


def rebuild(folder):
    with (ROOT / "小韻表.csv").open(encoding="utf-8-sig", newline="") as f:
        titles = {r["次序"]: r for r in csv.DictReader(f)}
    order = source("src/字序表.csv", folder)
    gy = dict(enumerate(source("韻書/廣韻.csv", folder), 2))
    lines = {(r["小韻號"].rstrip("abc"), r["小韻字號"]): n for n, r in gy.items()}
    require(len(lines) == len(gy) == len(order) == 25336, "校錄鍵有重複或遺漏")
    # 字次以校錄提供的對照序號為鍵。保留舊字形作查詢鍵，校字另見 N.json。
    idx = {}
    excluded = set()
    for r in order:
        key = r["原書小韻號"], r["小韻字號"]
        if not r["ytenx_流水序"]:
            excluded.add(key)
            continue
        n = int(r["ytenx_流水序"])
        require(n not in idx and gy[lines[key]]["字頭"] == r["字"], f"字序對照 {n}")
        glyph = {10617: "茅", 18780: "匕"}.get(n, r["ytenx_字"])
        idx[n] = (key[0], glyph, lines[key])
    require(excluded == {("11", "2"), ("318", "9"), ("3113", "1a1"), ("3390", "5")},
            "未編入索引的校錄行有變")
    require(set(range(1, 25334)) - set(idx) == {4595}, "字序缺口")
    require(gy[idx[4594][2]]["釋義"].startswith("亦作韓"), "韓字互見")
    idx[4595] = ("507", "韓", idx[4594][2])
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow("小韻次序 小韻 字次序 字 釋 IPA 校錄行 合注行 承義行".split())
    positions = Counter()
    for n in range(1, 25334):
        i, glyph, line = idx[n]
        positions[i] += 1
        joint, target = refers(gy, line)
        gloss = gy[line]["釋義"]
        if n == 4595:
            # 𩏑條「亦作韓」另立檢索鍵，沒有獨立釋文。
            gloss, target = "", line
        writer.writerow([i, titles[i]["小韻"], positions[i], glyph, gloss, titles[i]["IPA"],
                         line, joint, target])
    require(set(positions) == set(titles), "小韻未覆蓋")
    return output.getvalue().encode("utf-8-sig")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--source", type=Path, help="NK2028 資料目錄，省略時下載兩份已固定版本的 CSV")
    cli.add_argument("--write", action="store_true", help="寫入公開字表，預設只作比對")
    args = cli.parse_args()
    data = rebuild(args.source)
    if args.write:
        TARGET.write_bytes(data)
    elif data != TARGET.read_bytes():
        sys.exit("字表有差異，請先核對校錄、次序及擬音。")
    print("已從 NK2028 校錄核對 25,333 個字次。")


if __name__ == "__main__":
    main()
