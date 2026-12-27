"""直接讀《中古漢語擬音方案.md》四章與表格，供網頁顯示及拼讀。"""
from html import escape
import re


def check(test, msg):
    if not test:
        raise ValueError(msg)


def cells(row):
    return [s.strip() for s in row.strip("|").split("|")]


def scheme(text):
    """支援方案中的段落、二三級標題和管線表格，不解譯任意 HTML。"""
    initial, desc, final, groups, tones = {}, {}, {}, {}, {}
    sections, output = [], []
    low = []
    chapter = section = ""
    for block in text.strip().split("\n\n"):
        block = block.strip()
        if not block or block.startswith("# "):
            continue
        if block.startswith("## "):
            chapter, section = block[3:], ""
            sections.append(chapter)
            output.append(f"<h2>{escape(chapter)}</h2>")
        elif block.startswith("### "):
            section = block[4:]
            output.append(f"<h3>{escape(section)}</h3>")
        elif block.startswith("|"):
            labels, sep, *rows = [cells(line) for line in block.splitlines()]
            check(all(re.fullmatch(r":?-{3,}:?", x) for x in sep), f"表頭 {labels}")
            check(all(len(r) == len(labels) for r in [sep] + rows), f"欄數 {labels}")
            output.append('<div class="table" tabindex="0"><table><thead><tr>')
            output.extend(f'<th style="text-align: left;">{escape(s)}</th>' for s in labels)
            output.append("</tr></thead><tbody>")
            for row in rows:
                output.append('<tr>' + ''.join(f'<td style="text-align: left;">{escape(s)}</td>'
                                               for s in row) + '</tr>')
                if chapter == "第一章　聲母":
                    for method, cell in zip(labels[1:], row[1:]):
                        if cell == "—":
                            continue
                        for pair in cell.split("、"):
                            name, sound = pair.split()
                            check(name not in initial and re.fullmatch(r"\[[^\]]+\]", sound), pair)
                            initial[name] = sound[1:-1]
                            desc[name] = [row[0], method]
                elif chapter == "第二章　韻母" and re.fullmatch(r".攝", section):
                    for name, sound in re.findall(r"(\w+) \[([^\]]+)\]", " ".join(row)):
                        check(name not in final, f"重複韻母 {name}")
                        final[name] = sound
                        groups[name] = section
                elif chapter == "第三章　聲調":
                    tones[row[0]] = [re.search(r"\[([˥˦˧˨˩]+)\]", row[i])[1] for i in (1, 3)]
            output.append("</tbody></table></div>")
        else:
            if chapter == "第一章　聲母" and "為清聲母" in block:
                high = block.split("為清聲母")[0].split("、")
                check(len(set(high)) == 19 and set(high) <= set(initial), "聲母清濁")
                low = [z for z in initial if z not in high]
            output.append("<p>" + escape(block) + "</p>")
    check(len(sections) == 4 and len(initial) == 38 and len(set(initial.values())) == 37, "章節或聲母")
    check(len(final) == 143 and len(set(groups.values())) == 16, "韻母或攝")
    check(len(low) == 19 and set(tones) == set("平上去入"), "清濁或聲調")
    return dict(initials=initial, desc=desc, fin=final, she=groups, tone=tones,
                low="".join(low)), "\n".join(output)


def pronounce(a, row):
    _, _, _, initial, _, tone, _, _, final = row
    name = final.replace("A", "").replace("B", "")
    if name in ("眞", "質"):
        name += "開"
    syllable = a["initials"][initial] + a["fin"][name]
    return re.sub("^jj", "j", syllable) + a["tone"][tone][int(initial in a["low"])]
