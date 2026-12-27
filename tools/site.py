#!/usr/bin/env python3
"""從專案原始檔組裝線上版與離線單頁，檢查字表，或拆裝單頁。"""
import argparse
import base64
import csv
import hashlib
import json
import re
from pathlib import Path

from scheme import scheme, pronounce

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "dist" / "中古漢語查字.html"
DATA = '<script id="data" type="application/json">'
SECTIONS = [
    ("fonts.css", '<style id="fonts">', "</style>"),
    ("layout.css", "<style>", "</style>"),
    ("scheme.html", '<template id="scheme">', "</template>"),
    ("sources.html", '<template id="sources">', "</template>"),
    ("data", DATA, "</script>"),
    ("reader.js", "<script>", "</script>"),
]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return path.read_bytes().decode("utf-8")


def save(path, text):
    with path.open("xb") as f:
        f.write(text.encode("utf-8"))


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"),
                      allow_nan=False).replace("</", "<\\/")


def editable(value):
    """每個字、詞或字次獨佔一行，便於核對版本差異。"""
    if isinstance(value, dict):
        rows = (compact(k) + ": " + compact(v) for k, v in value.items())
        return "{\n" + ",\n".join(rows) + "\n}\n"
    if isinstance(value, list):
        return "[\n" + ",\n".join(map(compact, value)) + "\n]\n"
    return compact(value) + "\n"


def token(name):
    return "@@GUANGYUN_" + name.upper().replace(".", "_") + "@@"


def write_data(folder, data):
    folder.mkdir()
    save(folder / "order.json", compact(list(data)) + "\n")
    for name, obj in data.items():
        if name == "W":
            write_data(folder / "W", obj)
        else:
            save(folder / (name + ".json"), editable(obj))


def read_data(folder):
    names = json.loads(read(folder / "order.json"))
    require(len(set(names)) == len(names), "資料鍵重複")
    data = {}
    for name in names:
        require(re.fullmatch(r"[A-Za-z]+", name), f"資料鍵有誤 {name}")
        data[name] = (read_data(folder / "W") if name == "W" else
                      json.loads(read(folder / (name + ".json"))))
    return data


def unpack(site, dest):
    page = read(site)
    dest.mkdir(parents=True, exist_ok=False)
    # 頁首另有防止深色主題閃爍的小段程式，保留在框架內。
    for name, start, end in SECTIONS:
        first = page.rindex(start) + len(start)
        last = page.index(end, first)
        body = page[first:last]
        require(token(name) not in page, f"標記衝突 {name}")
        if name == "data":
            write_data(dest / "data", json.loads(body))
        else:
            save(dest / name, body)
        page = page[:first] + token(name) + page[last:]
    save(dest / "frame.html", page)


def pack(source, dest):
    page = read(source / "frame.html")
    for name, _, end in SECTIONS:
        marker = token(name)
        require(page.count(marker) == 1, f"缺少或重複標記 {marker}")
        body = compact(read_data(source / "data")) if name == "data" else read(source / name)
        require(end.casefold() not in body.casefold(), f"提早結束標籤 {name}")
        page = page.replace(marker, body)
    save(dest, page)


def table(filename):
    with (ROOT / filename).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


GROUP_FIELDS = "IPA 小韻 反切 聲母 韻目 調 等 呼 韻母".split()
SRC = ROOT / "src"
DB = ROOT / "data"


def make_data():
    plan, html = scheme(read(ROOT / "中古漢語擬音方案.md"))
    db = {key: json.loads(read(DB / (key + ".json")))
          for key in "T Z M L N I F R S V H U Q BK E".split()}
    db["L"] = {
        "中古漢語 · 程式": read(ROOT / "LICENSE"),
        "研究資料與詞例": (
            "© 2026 nufegia 及中古漢語貢獻者\nhttps://github.com/nufegia/middle-chinese\n"
            "原創擬音方案及考證 · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/\n"
            "衍生詞例索引 · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/\n"
            "其他資料各循原授權。來源、署名及改動見\n"
            "https://github.com/nufegia/middle-chinese/blob/main/THIRD_PARTY_NOTICES.md"
        ),
        **db["L"],
    }
    db["W"] = read_data(DB / "W")
    db["A"] = plan
    db["X"] = x = {r["次序"]: [r[k] for k in GROUP_FIELDS] for r in table("小韻表.csv")}
    db["G"] = groups = {i: [] for i in x}
    db["D"] = refs = {}
    db["O"] = offsets = {}
    for i, item in {**x, **db["Q"]}.items():
        require(pronounce(plan, item) == item[0], f"擬音與方案不同 {i} {item[1]}")
    entries = table("廣韻字表.csv")
    # 同一校錄行可對應多個檢索字（𩏑、韓），取第一條作引文。
    lines = {}
    offset = None
    for n, r in enumerate(entries, 1):
        line = int(r["校錄行"])
        lines.setdefault(line, (n, r))
        groups[r["小韻次序"]].append([r["字"], r["釋"]])
        if line - n != offset:
            offset = offsets[str(n)] = line - n
    require(len(lines) == 25332, "校錄行數")
    for n, r in enumerate(entries, 1):
        if not r["承義行"]:
            require(r["釋"] and not r["合注行"], f"獨立釋文 {n}")
            continue
        joint, target = int(r["合注行"] or 0), int(r["承義行"])
        base_id, base = lines[target]
        via = lines[joint][1] if joint else r
        require(r["小韻次序"] == via["小韻次序"] == base["小韻次序"], f"承義跨小韻 {n}")
        require(base["釋"] and not base["承義行"], f"本訓未定位 {n}")
        label = db["N"].get(str(base_id), {}).get("corr", base["字"])
        gloss = (via["釋"] or "亦作韓") + f"（{label}‧{base['釋']}）"
        refs[str(n)] = [gloss, joint, target]
    return db, html


def encoded_font(match):
    font = SRC / match[0]
    return "data:font/woff2;base64," + base64.b64encode(font.read_bytes()).decode("ascii")


def asset(folder, name, content):
    """用內容摘要命名，更新字表不會令瀏覽器誤用不同版本的索引。"""
    raw = content.encode("utf-8") if isinstance(content, str) else content
    stem, ext = name.rsplit(".", 1)
    filename = f"{stem}.{hashlib.sha256(raw).hexdigest()[:12]}.{ext}"
    (folder / filename).write_bytes(raw)
    return filename


def build():
    db, html = make_data()
    frame = read(SRC / "frame.html")
    fonts, css = read(SRC / "fonts.css"), read(SRC / "layout.css")
    source = read(SRC / "sources.html")
    script = read(SRC / "reader.js")
    for name, content in [("scheme.html", html), ("sources.html", source)]:
        require("</template>" not in content.lower(), name)
        frame = frame.replace(token(name), content)
    single = frame.replace(token("fonts.css"), re.sub(r"fonts/\w+\.woff2", encoded_font, fonts))
    entry = "\nstartReader(JSON.parse(document.getElementById('data').textContent));\n"
    for name, body, end in [("layout.css", css, "</style>"), ("data", compact(db), "</script>"),
                            ("reader.js", script + entry, "</script>")]:
        require(end not in body.lower(), f"結束標籤 {name}")
        single = single.replace(token(name), body)
    require("@@GUANGYUN_" not in single, "模板未填妥")
    SITE.parent.mkdir(exist_ok=True)
    SITE.write_bytes(single.encode("utf-8"))
    check(SITE)
    build_site(frame, db, fonts, css, script)


def build_site(frame, db, fonts, css, script):
    web = SITE.parent / "site"
    assets = web / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    files = set()

    def store(name, content):
        file = asset(assets, name, content)
        files.add(file)
        return file

    def webfont(match):
        path = SRC / match[0]
        return store(path.name, path.read_bytes())

    fonts = re.sub(r"fonts/\w+\.woff2", webfont, fonts)
    style = store("style.css", fonts + "\n" + css)
    js = store("reader.js", script + "\nexport { startReader };\n")
    partitions = {
        "readings": {"R": db["R"]},
        "words": {"W": db["W"]},
        "standard": {"M": db["M"]},
        "guangyun": {k: v for k, v in db.items() if k not in ("R", "W", "M")},
    }
    parts = ["assets/" + store(name + ".json", compact(obj)) for name, obj in partitions.items()]
    head = '<link rel="stylesheet" href="assets/' + style + '">'
    frame = frame.replace('<style id="fonts">' + token("fonts.css") + '</style>', head)
    frame = frame.replace('<style>' + token("layout.css") + '</style>', '')
    frame = frame.replace("style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:;",
                          "style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; "
                          "connect-src 'self'; font-src 'self';")
    frame = frame.replace('<div id="page">', '<div id="page" aria-busy="true">')
    frame = frame.replace('<nav ', '<nav inert ').replace('<div id="examples"', '<div inert id="examples"')
    frame = frame.replace('<p id="queryHint"', '<div id="loading" role="status">正在載入字表…</div>'
                          '<p id="queryHint"')
    frame = frame.replace(token("data"), compact({"program": "./assets/" + js, "parts": parts}))
    frame = frame.replace(token("reader.js"), read(SRC / "online.js"))
    hashes = [base64.b64encode(hashlib.sha256(body.encode()).digest()).decode("ascii")
              for body in re.findall(r"<script>(.*?)</script>", frame, re.S)]
    require(len(hashes) == 2, "主題與載入腳本")
    frame = frame.replace("script-src 'self' 'unsafe-inline'",
                          "script-src 'self' " + " ".join(f"'sha256-{h}'" for h in hashes))
    require("@@GUANGYUN_" not in frame and "connect-src 'self'" in frame, "線上模板未填妥")
    combined = {}
    for filename in parts:
        combined.update(json.loads(read(web / filename)))
    require(combined == db, "線上與離線資料不一致")
    (web / "index.html").write_bytes(frame.encode("utf-8"))
    # 僅移除本工具在輸出目錄內建立、有版本摘要的過期資源。
    for path in assets.iterdir():
        if path.name not in files and re.fullmatch(r"\w+\.[0-9a-f]{12}\.(css|js|json|woff2)", path.name):
            path.unlink()
    print(f"已產生 {SITE.relative_to(ROOT)} 與 {web.relative_to(ROOT)}/index.html")


def check(site):
    page = read(site)
    data = json.loads(page.split(DATA, 1)[1].split("</script>", 1)[0])
    x, g, m, ids = (data[k] for k in ("X", "G", "M", "I"))
    groups, entries, common = map(table, ("小韻表.csv", "廣韻字表.csv", "通用規範漢字表.csv"))
    require(len(groups) == len(x) == len(g) == 3874, "小韻數")
    require(set(x) == set(g) == set(ids) == {r["次序"] for r in groups}, "小韻次序")
    require(len({r["IPA"] for r in groups}) == 3835, "帶調擬音數")
    require({r["韻母"] for r in groups if "B" in r["韻母"]} ==
            {name for name in data["A"]["fin"] if "B" in name}, "重紐 B 類韻母對照")
    fields = GROUP_FIELDS
    for r in groups:
        i = r["次序"]
        require(x[i] == [r[name] for name in fields], f"第 {i} 小韻")
    require(len(entries) == sum(map(len, g.values())) == len(data["R"]) == 25333, "字次數")
    for n, r in enumerate(entries, 1):
        i, k = r["小韻次序"], int(r["字次序"]) - 1
        require(0 <= k < len(g[i]) and ids[i][0] + k == n, f"索引 {n}")
        require(g[i][k] == [r["字"], r["釋"]], f"字條 {n}")
        require(x[i][:2] == [r["IPA"], r["小韻"]], f"字音 {n}")
    require(len(common) == len(m) == 8105 and set(m) == {r["規範字"] for r in common}, "規範字數")
    for r in common:
        z = r["規範字"]
        row = m[z]
        first = row[5][0]
        require(int(row[0]) == int(r["序號"]) and int(row[1]) == int(r["級別"]), f"規範字序 {z}")
        # 字書補音收在 Q，CSV 不為它虛設《廣韻》小韻序號。
        group = "" if first[0] in data["Q"] else first[0]
        require(group == r["小韻次序"] and first[1] == r["依據字"], f"首選字條 {z}")
        require(first[3] == r["證據層級"] and len(row[5]) == int(r["候選數"]), f"候選 {z}")
        require((x.get(first[0]) or data["Q"][first[0]])[0] == r["IPA"], f"首選字音 {z}")
    require(len(data["A"]["initials"]) == 38, "聲母數")
    require(not re.search(r"<[^>]*\sautofocus\b", page, re.I), "有控件自動聚焦")
    require(all(key in data["L"] for key in ("詞例索引資料", "OpenCC", "小麥注音 McBopomofo", "CanCLID 粵語詞表")), "缺少詞表出處")
    print(f"已核對 {len(x):,} 個小韻、{len(entries):,} 個字次和 {len(m):,} 個規範字。")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="cmd", required=True)
    commands.add_parser("build", help="建置及核對線上版與離線版")
    test = commands.add_parser("check", help="比對單頁與三份 CSV")
    test.add_argument("site", type=Path, nargs="?", default=SITE)
    split = commands.add_parser("unpack", help="拆到新目錄")
    split.add_argument("dest", type=Path)
    split.add_argument("--site", type=Path, default=SITE)
    repack = commands.add_parser("pack", help="組回新檔，不覆寫原頁")
    repack.add_argument("source", type=Path)
    repack.add_argument("dest", type=Path)
    args = cli.parse_args()
    if args.cmd == "build":
        build()
    elif args.cmd == "check":
        check(args.site)
    elif args.cmd == "unpack":
        unpack(args.site, args.dest)
    else:
        pack(args.source, args.dest)


if __name__ == "__main__":
    main()
