#!/usr/bin/env python3
"""Design Doc for one item, Hebrew + English, DOCX + PDF.

  python3 tools/build_docs.py <ID>

Sources: items/<ID>/item.json (Hebrew) and items/<ID>/doc-en.json (English).
Steps: (1) screenshot the full architecture diagram from the live page -> docs/arch.png
       (2) build a block model per language -> docs/_model-<lang>.json (temp)
       (3) DOCX via tools/docx_build.js (npm 'docx'; Arial, RTL for Hebrew)
       (4) PDF via headless Chrome from an HTML render with the kit fonts
Needs: playwright, node + npm 'docx' (installed into tools/node_modules on first run).
"""
import asyncio, html, json, pathlib, re, subprocess, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
TOOLS = ROOT / "tools"
CHROME = "/usr/bin/google-chrome" if pathlib.Path("/usr/bin/google-chrome").exists() else None

def plain(s):
    s = re.sub(r"\[\[[a-z0-9\-]+\|([^\]]+)\]\]", r"\1", s or "")
    return s.replace("`", "")

# ---------- number formatting (mirrors kit.js) ----------
def fnum(n):
    d = 0 if abs(n) >= 100 else 1 if abs(n) >= 10 else 2
    s = f"{n:,.{d}f}"
    return s.rstrip("0").rstrip(".") if "." in s else s
def compact(n):
    for v, u in ((1e12, "T"), (1e9, "B"), (1e6, "M"), (1e3, "K")):
        if abs(n) >= v:
            x = n / v; s = f"{x:.0f}" if x >= 100 else f"{x:.1f}" if x >= 10 else f"{x:.2f}"
            return (s.rstrip("0").rstrip(".") if "." in s else s) + u
    return fnum(n)
def unit_fmt(n, units):
    i = 0
    while abs(n) >= 1000 and i < len(units) - 1: n /= 1000; i += 1
    s = f"{n:.0f}" if n >= 100 else f"{n:.1f}" if n >= 10 else f"{n:.2f}"
    return (s.rstrip("0").rstrip(".") if "." in s else s) + " " + units[i]
def fmt_out(v, f, unit=None):
    if f == "bytes": t = unit_fmt(v, ["B", "KB", "MB", "GB", "TB", "PB"])
    elif f == "bps": t = unit_fmt(v, ["bps", "Kbps", "Mbps", "Gbps", "Tbps"])
    elif f == "compact": t = compact(v)
    else: t = fnum(v)
    return t + (" " + unit if unit else "")

# ---------- model ----------
def model(it, en, lang):
    he = lang == "he"
    T = (lambda h, e: h if he else e)
    vals = {i["id"]: i["value"] for i in it["calc"]["inputs"]}
    src = it["source"]; ver = en.get("version","1.1")
    B = []; add = B.append
    title = it["title"] if he else en["title"]
    add({"t": "cover", "title": title, "subtitle": plain(it["subtitle"]) if he else en["subtitle"],
         "kind": "Design Doc", "img": "cover-"+lang+".png",
         "rows": [[T("מזהה","ID"), f'{it["sheet"]} · {it["id"]}'], [T("גרסה","Version"), ver], [T("סטטוס","Status"), T("טיוטה סופית · תרגיל תכנון","Final draft · design exercise")],
                  [T("תאריך","Date"), "2026-11-29"], [T("מחבר","Author"), "Blueprint · Desk"],
                  [T("מקור","Source"), f'The Economist, {src["date"]} · {src["section"]} · "{src["headline"]}"']]})
    add({"t": "h1", "text": T("בקרת מסמך", "Document control")})
    add({"t": "table", "head": [T("גרסה","Version"), T("תאריך","Date"), T("שינוי","Change")],
         "rows": [["1.0","2026-11-21",T("טיוטה ראשונה","First draft")],[ver,"2026-11-29",T("דרישות ממוספרות, שרטוטים, ניתוח מרוץ, מילון מונחים","Numbered requirements, diagrams, race analysis, glossary")]], "widths": [14, 18, 68], "ltrcols": [0, 1]})
    toc = [T("1. תקציר","1. Summary"), T("2. הקשר","2. Context"), T("3. הבעיה, מטרות והנחות","3. Problem, goals, assumptions"), T("4. דרישות","4. Requirements"),
           T("5. הערכת קיבולת","5. Capacity estimates"), T("6. API","6. API"), T("7. מודל נתונים ואחסון","7. Data model and storage"), T("8. ארכיטקטורה","8. Architecture"),
           T("9. צלילה א׳: הזמנות","9. Deep dive A: reservations"), T("10. צלילה ב׳: תזמון טעינה","10. Deep dive B: charge scheduling"), T("11. גדילה פי 10","11. Scaling ×10"),
           T("12. פשרות","12. Trade-offs"), T("13. סיכונים ושאלות פתוחות","13. Risks and open questions"), T("נספח א׳: תרחישי לחץ","Appendix A: stress scenarios"), T("נספח ב׳: מילון מונחים","Appendix B: glossary")]
    add({"t": "h1", "text": T("תוכן עניינים", "Contents")}); add({"t": "toc", "items": toc}); add({"t": "pagebreak"})

    add({"t": "h1", "text": toc[0]})
    add({"t": "p", "text": it["doc"]["tldr"] if he else en["tldr"]})
    add({"t": "keynums", "items": [["~60 QPS", T("בקשות API בשיא","peak API requests")], ["~392K/s", T("מדידות טלמטריה","telemetry points")], ["×2.0", T("המתזמן נשבר ראשון","scheduler breaks first")], ["44%", T("עודף שנקלט (המחשה)","surplus absorbed (illustrative)")]]})
    add({"t": "h1", "text": toc[1]})
    add({"t": "ul", "items": [plain(s["text"]) for s in it["minute"]["scenes"]] if he else en["context"]})
    add({"t": "h1", "text": toc[2]})
    add({"t": "quote", "text": plain(it["prompt"]["text"]) if he else "Design a system that charges truck batteries when there is surplus clean power, and guarantees that every truck that reserved a swap finds a full battery."})
    add({"t": "p", "text": plain(it["prompt"]["tension"]) if he else "The two goals pull in opposite directions: surplus arrives at midday, trucks arrive mostly in the evening. The whole design revolves around this tension."})
    add({"t": "h3", "text": T("מטרות","Goals")}); add({"t": "ul", "items": it["doc"]["goals"] if he else en["goals"]})
    add({"t": "h3", "text": T("מחוץ לתחום","Non-goals")}); add({"t": "ul", "items": [o["t"]+": "+o["d"] for o in it["reqs"]["out"]] if he else en["nongoals"]})
    add({"t": "h3", "text": T("הנחות","Assumptions")})
    add({"t": "table", "head": [T("הנחה","Assumption"), T("משמעות","Meaning"), T("למה","Why")],
         "rows": [[a["t"], plain(a["d"]), plain(a["why"])] for a in it["prompt"]["assumptions"]] if he else en["assumptions"], "widths": [22, 30, 48]})

    add({"t": "h1", "text": toc[3]})
    mp = it["reqs"].get("map")
    nodeL = {n["id"]: (n["label"] if he else en["imgEN"]["reqmap"]["nodes"].get(n["id"], n["label"])) for n in (mp["nodes"] if mp else [])}
    if mp:
        add({"t": "image", "path": "reqmap-"+lang+".png", "caption": T("מפת הדרישות: כל דרישה מחוברת לרכיב שאחראי עליה. תגים כחולים הם דרישות פונקציונליות, ותגים סגולים הם דרישות לא־פונקציונליות.",
             "Requirements map: every requirement is pinned to the component that owns it. Blue: functional (FR). Purple: non-functional (NFR).")})
    def owner(r): return nodeL.get(r.get("at"), "")
    add({"t": "h3", "text": T("פונקציונליות","Functional")})
    add({"t": "table", "head": ["ID", T("דרישה","Requirement"), T("פירוט","Detail"), T("רכיב אחראי","Owner")],
         "rows": [[r["id"], plain(r["t"]), plain(r["d"]), owner(r)] for r in it["reqs"]["functional"]] if he else
                 [row + [owner(r)] for row, r in zip(en["fr"], it["reqs"]["functional"])], "widths": [10, 22, 50, 18], "ltrcols": [0]})
    add({"t": "h3", "text": T("לא־פונקציונליות","Non-functional")})
    add({"t": "table", "head": ["ID", T("דרישה","Requirement"), T("יעד","Target"), T("רכיב אחראי","Owner")],
         "rows": [[r["id"], plain(r["t"]), plain(r["d"]), owner(r)] for r in it["reqs"]["nonfunctional"]] if he else
                 [row + [owner(r)] for row, r in zip(en["nfr"], it["reqs"]["nonfunctional"])], "widths": [10, 28, 44, 18], "ltrcols": [0]})

    add({"t": "h1", "text": toc[4]})
    add({"t": "p", "text": T("ערכי ברירת המחדל. כל קלט מסומן במקור שלו: מהדיווח, הנחה, או חישוב.", "Default values. Every input is tagged with its source: reported, assumption or calculation.")})
    kinds = {"report": T("מהדיווח","reported"), "assume": T("הנחה","assumption"), "calc": T("חישוב","calculation")}
    rows = []
    for i in it["calc"]["inputs"]:
        v = compact(i["value"]) if i.get("fmt") == "compact" else fnum(i["value"])
        rows.append([plain(i["label"]) if he else en["inputs"][i["id"]], v + (" " + i["unit"] if i.get("unit") else ""), kinds[i["src"]["kind"]]])
    add({"t": "table", "head": [T("קלט","Input"), T("ערך","Value"), T("מקור","Source")], "rows": rows, "widths": [50, 22, 28], "ltrcols": [1]})
    rows = []
    for o in it["calc"]["outputs"]:
        v = eval(o["expr"], {"__builtins__": {}}, dict(vals))
        lbl, how = (plain(o["label"]), plain(o["how"])) if he else en["outputs"][o["id"]]
        rows.append([lbl, fmt_out(v, o["fmt"], o.get("unit")), how])
    add({"t": "table", "head": [T("תוצאה","Result"), T("ערך","Value"), T("איך","How")], "rows": rows, "widths": [28, 18, 54], "ltrcols": [1]})
    add({"t": "callout", "text": plain(it["calc"]["aha"]["text"]) if he else en["estNote"]})

    add({"t": "h1", "text": toc[5]})
    add({"t": "p", "text": plain(it["api"]["primer"]) if he else en["apiIntro"]})
    add({"t": "table", "head": [T("פעולה","Endpoint"), T("תיאור","Description")],
         "rows": [[f'{e["m"]} {e["p"]}', plain(e["d"]) if he else en["endpoints"][k]] for k, e in enumerate(it["api"]["endpoints"])], "widths": [42, 58], "ltrcols": [0]})
    for e in it["api"]["endpoints"]:
        if e.get("ex"): add({"t": "code", "title": f'{e["m"]} {e["p"]}', "text": e["ex"]})
    add({"t": "callout", "text": T("**Idempotency-Key:** ", "**Idempotency-Key:** ") + (plain(it["api"]["retry"]["with"]) if he else "A retried request carries the same key; the server returns the original reservation instead of creating a second one.")})

    add({"t": "h1", "text": toc[6]})
    add({"t": "table", "head": [T("מאגר","Store"), T("סוג","Type"), T("למה","Why"), T("מה נשמר","Holds")],
         "rows": [[s_["name"], s_["kind"], "; ".join(plain(g) for g in s_["good"]), plain(s_["use"])] for s_ in it["data"]["stores"]] if he else en["stores"], "widths": [13, 17, 42, 28]})
    for t_ in it["data"]["tables"]:
        add({"t": "h3", "text": f'{t_["name"]} · {"Postgres" if t_["store"]=="pg" else "TSDB"} · ' + (t_["say"] if he else en["tables"][t_["name"]]), "ltr": not he})
        add({"t": "table", "head": [T("שדה","Field"), T("משמעות","Meaning")],
             "rows": [[f[0] + (" (PK)" if len(f) > 2 and f[2] else ""), plain(f[1]) if he else EN_FIELD.get(f[0], EN_FIELD2.get(f[0], ""))] for f in t_["fields"]], "widths": [42, 58], "ltrcols": [0]})

    add({"t": "h1", "text": toc[7]}); add({"t": "image", "path": "arch-"+lang+".png", "caption": T("הרכיבים וזרימת הנתונים, מהמקור ועד הנהג.","Components and data flow, from source to driver.")})
    rows = []
    for k, st in enumerate(it["arch"]["steps"]):
        if he: rows.append([f"{k+1}. "+plain(st["title"]), plain(st["text"]), plain(st["without"])])
        else: rows.append([f"{k+1}. "+en["steps"][k][0], en["steps"][k][1], en["without"][k]])
    add({"t": "table", "head": [T("רכיב","Component"), T("אחריות","Responsibility"), T("מה נשבר בלעדיו","What breaks without it")], "rows": rows, "widths": [20, 45, 35]})

    dA, dB = it["dives"][0], it["dives"][1]
    add({"t": "h1", "text": toc[8]})
    add({"t": "p", "text": plain(dA["problem"]).replace("הריצו את הסימולציה, צעד אחר צעד.","") if he else en["dives"][0]["problem"]})
    add({"t": "image", "path": "seq-"+lang+".png", "caption": T("רצף: שתי משאיות מנסות להזמין את הסוללה האחרונה. רק אחת מקבלת אותה.","Sequence: two trucks race for the last battery; only one gets it.")})
    add({"t": "codeann", "title": dA["code"]["title"] if he else en["dives"][0]["codeTitle"],
         "lines": [[l["c"], plain(l["e"]) if he else en["sqlLines"][k]] for k, l in enumerate(dA["code"]["lines"]) if l["c"]]})
    add({"t": "ul", "items": [x["t"]+" "+plain(x["d"]) for x in dA["extras"]] if he else en["dives"][0]["decisions"]})

    add({"t": "h1", "text": toc[9]})
    add({"t": "p", "text": plain(dB["problem"]).split("בחרו")[0] if he else en["dives"][1]["problem"]})
    add({"t": "image", "path": "day-"+lang+".png", "caption": T("המחשה: יום שמשי באזור אחד, טעינה לפי עודף. ירוק: עודף שנקלט. אדום: עודף שבוזבז.","Illustration: a sunny day in one region, surplus-aware charging. Green: surplus absorbed. Red: surplus wasted.")})
    add({"t": "ul", "items": [s_["t"]+": "+plain(s_["d"]) for s_ in dB["steps"]] if he else en["dives"][1]["design"]})
    add({"t": "codeann", "title": dB["code"]["title"] if he else en["dives"][1]["codeTitle"],
         "lines": [[l["c"], plain(l["e"]) if he else en["pyLines"][k]] for k, l in enumerate(dB["code"]["lines"]) if l["c"]]})

    add({"t": "h1", "text": toc[10]})
    add({"t": "p", "text": plain(it["x10"]["intro"]) if he else "Every component is like a pipe with a capacity. What matters is not only how full it is today, but how fast it fills as load grows."})
    add({"t": "image", "path": "x10-"+lang+".png", "caption": T("כל הרכיבים בגדילה פי 10. אדום: מעל הקיבולת.","All components at 10×. Red: over capacity.")})
    rows = []
    for k, c in enumerate(it["x10"]["components"]):
        at = (100 / c["base"]) ** (1 / c["exp"])
        name, brk, fix = (plain(c["short"]), plain(c["breaks"]), plain(c["fix"])) if he else en["x10"][k]
        rows.append([name, f'{c["base"]}%', f'{c["exp"]}', f"×{at:.1f}" if at <= 10 else T("מחזיק","holds"), fix])
    add({"t": "table", "head": [T("רכיב","Component"), T("היום","Today"), T("מעריך","Exp."), T("נשבר ב-","Breaks at"), T("הפתרון","Fix")], "rows": rows, "widths": [22, 10, 9, 11, 48], "ltrcols": [1, 2, 3]})
    add({"t": "callout", "text": plain(it["x10"]["note"]) if he else en["x10Note"]})

    add({"t": "h1", "text": toc[11]})
    add({"t": "table", "head": [T("ציר","Axis"), T("הבחירה","Choice"), T("למה","Why"), T("מחיר ההפך","Cost of the opposite")],
         "rows": [[f'{t["a"]} ↔ {t["b"]}', plain(t["choice"]), plain(t["why"]), plain(t["flip"])] for t in it["trades"]] if he else
                 [[f"{a} ↔ {b}", c, w, en["tradeFlip"][k]] for k, (a, b, c, w) in enumerate(en["trades"])], "widths": [17, 20, 32, 31]})
    add({"t": "h1", "text": toc[12]})
    add({"t": "ul", "items": it["doc"]["risks"] if he else en["risks"]})
    add({"t": "h3", "text": T("שאלות פתוחות","Open questions")}); add({"t": "ul", "items": it["doc"]["open"] if he else en["open"]})

    add({"t": "pagebreak"}); add({"t": "h1", "text": toc[13]})
    add({"t": "p", "text": T("חמישה דברים שישתבשו ביום אמיתי, ואיך כל רכיב מגיב. כל תרחיש בודק החלטה אחרת מהתכנון.",
                             "Five things that will go wrong on a real day, and how each component responds. Each scenario tests a different design decision.")})
    for k, q in enumerate(it["qa"]):
        e = None if he else en["scen"][k]
        add({"t": "h3", "text": f"{k+1}. " + (q["title"] if he else e["title"])})
        add({"t": "p", "text": "**" + T("התרחיש: ","Scenario: ") + "**" + (plain(q["trigger"]) if he else e["trigger"])})
        add({"t": "table", "head": ["#", T("רכיב","Component"), T("מה קורה","What happens")],
             "rows": [[str(i+1), nodeL.get(st["who"], st["who"]), plain(st["t"]) if he else e["steps"][i]] for i, st in enumerate(q["steps"])], "widths": [6, 22, 72], "ltrcols": [0]})
        add({"t": "callout", "text": "**" + T("העיקרון: ","Principle: ") + "**" + (plain(q["principle"]) if he else e["principle"])})
    add({"t": "h1", "text": toc[14]})
    terms = it["terms"]
    rows = [[terms[k]["term"] + (" · " + terms[k].get("en","") if he and terms[k].get("en") else ""), plain(terms[k]["def"]) if he else en["glossary"].get(k, "")] for k in sorted(terms, key=lambda k: terms[k].get("en", k).lower())]
    if not he: rows = [[terms[k].get("en", k), en["glossary"].get(k,"")] for k in sorted(terms, key=lambda k: terms[k].get("en", k).lower())]
    add({"t": "table", "head": [T("מונח","Term"), T("הגדרה","Definition")], "rows": rows, "widths": [28, 72]})
    add({"t": "source", "text": T(f'מבוסס על דיווח ב-The Economist, {src["dateLabel"]} (מדור {src["section"]}, "{src["headline"]}"). {src["note"]}', en["source"])})
    return B

EN_FIELD2 = {"truck_id · battery_id":"Who and which battery","hold_until":"When the hold expires (TTL)","site_id · metric · ts":"Which sensor, what, when (series key)",
             "station_id · plan_version":"Which station, which plan version","max_kw":"Grid connection limit","region":"Grid region"}
EN_FIELD = {"station_id": "Identifier", "region": "Grid region; also the shard key", "grid_node": "Grid connection point", "max_kw": "Grid connection limit",
            "slots": "Swap bays", "battery_id": "Identifier", "state": "charging | ready | held | in_truck", "soc": "State of charge, 0 to 1",
            "version": "Prevents lost updates (optimistic locking)", "reservation_id": "Identifier", "idempotency_key": "Unique",
            "truck_id, station_id, battery_id": "Who, where, which battery", "eta, hold_until": "Hold TTL", "status": "held | done | cancelled | expired",
            "(site_id, metric, ts)": "Series key", "value": "Number", "(region, slot_start)": "Key", "surplus_mw": "Forecast surplus",
            "price": "Forecast price", "forecast_version": "Which forecast", "(station_id, plan_version)": "Key", "kw[96]": "kW per 15-minute slot",
            "ready_targets": "Batteries ready per hour"}

# ---------- HTML for PDF ----------
LTR_RUN = re.compile(r"([0-9A-Za-z_][0-9A-Za-z_.,%×+\-–/:|{}()]*[0-9A-Za-z_%})]|[0-9A-Za-z])")
def inline(s):
    def seg(t):  # escape first, then isolate LTR runs while skipping entities
        parts = re.split(r"(&[#a-z0-9]+;)", html.escape(t, quote=False))
        return "".join(x if x.startswith("&") else LTR_RUN.sub(r"<bdi>\1</bdi>", x) for x in parts)
    out = []
    for i, part in enumerate(re.split(r"\*\*([^*]+)\*\*", s or "")):
        out.append(f"<strong>{seg(part)}</strong>" if i % 2 else seg(part))
    return "".join(out)

def to_html(B, lang):
    rtl = lang == "he"
    out = []
    for b in B:
        t = b["t"]
        if t == "title": out.append(f'<div class="kick">BLUEPRINT · DESIGN DOC</div><h1>{inline(b["text"])}</h1>')
        elif t == "subtitle": out.append(f'<p class="sub">{inline(b["text"])}</p>')
        elif t == "meta": out.append('<table class="meta">' + "".join(f'<tr><th>{inline(k)}</th><td dir="auto">{inline(v)}</td></tr>' for k, v in b["rows"]) + "</table>")
        elif t in ("h1", "h2", "h3"): out.append(f'<{t}{" dir=ltr" if b.get("ltr") else ""}>{inline(b["text"])}</{t}>')
        elif t == "p": out.append(f'<p class="{"small" if b.get("small") else ""}">{inline(b["text"])}</p>')
        elif t == "quote": out.append(f'<blockquote>{inline(b["text"])}</blockquote>')
        elif t == "ul": out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in b["items"]) + "</ul>")
        elif t == "code": out.append(f'<div class="codet">{inline(b["title"])}</div><pre>{html.escape(b["text"])}</pre>')
        elif t == "image": out.append(f'<figure><img src="{b["path"]}"><figcaption>{inline(b["caption"])}</figcaption></figure>')
        elif t == "cover":
            rows = "".join(f'<tr><th>{inline(k)}</th><td dir="auto">{inline(v)}</td></tr>' for k, v in b["rows"])
            out.append(f'<section class="cover"><div class="kick">BLUEPRINT · {b["kind"].upper()}</div><h1 class="ct">{inline(b["title"])}</h1><p class="sub">{inline(b["subtitle"])}</p><img src="{b["img"]}"><table class="meta">{rows}</table></section>')
        elif t == "pagebreak": out.append('<div class="pb"></div>')
        elif t == "toc": out.append('<ol class="toc">' + "".join(f"<li>{inline(x)}</li>" for x in b["items"]) + "</ol>")
        elif t == "keynums": out.append('<div class="kn">' + "".join(f'<div><b dir="ltr">{html.escape(v)}</b><span>{inline(l)}</span></div>' for v, l in b["items"]) + "</div>")
        elif t == "callout": out.append(f'<div class="callout">{inline(b["text"])}</div>')
        elif t == "codeann": out.append(f'<div class="codet">{inline(b["title"])}</div><table class="ann"><tbody>' + "".join(f'<tr><td class="c" dir="ltr"><code>{html.escape(c)}</code></td><td>{inline(e)}</td></tr>' for c, e in b["lines"]) + "</tbody></table>")
        elif t == "source": out.append(f'<p class="source">{inline(b["text"])}</p>')
        elif t == "table":
            cols = "".join(f'<col style="width:{w}%">' for w in b["widths"])
            head = "".join(f"<th>{inline(h)}</th>" for h in b["head"])
            body = "".join("<tr>" + "".join(f'<td{" dir=ltr" if i in b.get("ltrcols", []) else ""}>{inline(c)}</td>' for i, c in enumerate(r)) + "</tr>" for r in b["rows"])
            out.append(f'<table class="t"><colgroup>{cols}</colgroup><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>')
    kit = (ROOT / "kit" / "kit.css").as_uri()
    return f"""<!doctype html><html lang="{lang}" dir="{'rtl' if rtl else 'ltr'}"><head><meta charset="utf-8"><link rel="stylesheet" href="{kit}">
<style>
 @page{{size:A4;margin:18mm 17mm 18mm 17mm}}
 body{{background:#fff;color:#14213a;font-family:var(--f-body);font-size:10.6pt;line-height:1.55;overflow:visible}}
 h1{{font-size:16pt;margin:18pt 0 6pt;color:#1d4ed8;border-bottom:1px solid #cfd9ea;padding-bottom:3pt;break-after:avoid}}
 
 h2{{font-size:13pt;margin:14pt 0 4pt;break-after:avoid}} h3{{font-family:var(--f-body);font-size:11pt;margin:10pt 0 3pt;break-after:avoid}}
 .kick{{font-family:var(--f-mono);font-size:8.5pt;letter-spacing:.14em;color:#1d4ed8;direction:ltr;text-align:{'right' if rtl else 'left'}}}
 .sub{{font-size:12pt;color:#53627c}} p{{margin:0 0 6pt}} .small{{font-size:9.6pt;color:#3c4a63}}
 ul{{margin:0 0 6pt;padding-inline-start:16pt}} li{{margin-bottom:2pt}}
 blockquote{{margin:4pt 0 8pt;padding:6pt 10pt;border-inline-start:3px solid #1d4ed8;background:#eef3fc;font-family:var(--f-head);font-size:11.5pt}}
 table{{border-collapse:collapse;width:100%;margin:4pt 0 8pt;font-size:9.4pt;break-inside:auto}} tr{{break-inside:avoid}}
 .t th{{background:#eaf0f9;text-align:start;padding:4pt 6pt;border:1px solid #cfd9ea;font-weight:500}}
 .t td{{padding:4pt 6pt;border:1px solid #cfd9ea;vertical-align:top;text-align:start}}
 .meta th{{text-align:start;color:#53627c;font-weight:400;padding:2pt 8pt 2pt 0;width:18%}} .meta td{{padding:2pt 0}}
 pre{{direction:ltr;text-align:left;font-size:8.2pt;background:#f3f6fb;border:1px solid #cfd9ea;border-radius:4px;padding:6pt 8pt;white-space:pre-wrap;break-inside:avoid}}
 .codet{{font-size:9pt;color:#53627c;margin-top:6pt}}
 .cover{{height:250mm;display:flex;flex-direction:column;justify-content:center;break-after:page}}
 .cover .ct{{font-size:32pt;color:#14213a;border:0;margin:6pt 0}} .cover img{{width:100%;border:1px solid #cfd9ea;border-radius:8px;margin:14pt 0}}
 .pb{{break-after:page}}
 .toc{{font-size:11.5pt;line-height:2;padding-inline-start:0;list-style:none;columns:1}} .toc li{{border-bottom:1px dotted #cfd9ea}}
 .kn{{display:grid;grid-template-columns:repeat(4,1fr);gap:6pt;margin:8pt 0}} .kn div{{border:1px solid #cfd9ea;border-radius:6px;padding:6pt;text-align:center}}
 .kn b{{display:block;font-family:var(--f-mono);font-size:15pt;color:#1d4ed8;font-weight:500}} .kn span{{font-size:8.6pt;color:#53627c}}
 .callout{{background:#eef3fc;border-inline-start:3px solid #1d4ed8;padding:6pt 10pt;margin:6pt 0 10pt;font-size:10pt}}
 .ann{{border-collapse:collapse;width:100%;font-size:9pt;margin:4pt 0 10pt;break-inside:auto}} .ann td{{border-bottom:1px solid #e3e9f3;padding:3pt 6pt;vertical-align:top}}
 .ann td.c{{background:#0f1b30;color:#dbe6ff;width:48%;text-align:left;white-space:pre-wrap}} .ann code{{font-size:8pt;color:#dbe6ff}}
 figure{{margin:6pt 0 10pt}} figure img{{width:100%;border:1px solid #cfd9ea;border-radius:4px}} figcaption{{font-size:9pt;color:#53627c;margin-top:3pt}}
 .source{{margin-top:16pt;padding-top:6pt;border-top:1px solid #cfd9ea;font-size:9pt;color:#53627c}}
 td[dir=ltr]{{text-align:left;font-family:var(--f-mono);font-size:8.6pt}}
</style></head><body>{''.join(out)}</body></html>"""

async def capture(item_id, docs, en):
    E = en["imgEN"]
    async with async_playwright() as p:
        b = await (p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"]) if CHROME else p.chromium.launch())
        for lang in ("he", "en"):
            ctx = await b.new_context(viewport={"width": 1280, "height": 900}, device_scale_factor=2)
            await ctx.add_init_script("try{localStorage.setItem('desk-theme','light')}catch(e){}")
            pg = await ctx.new_page()
            await pg.goto((ROOT / "items" / item_id / "index.html").as_uri()); await pg.wait_for_timeout(3500)
            if lang == "en": await pg.evaluate("(M)=>{document.querySelectorAll('.h-art .sc-label').forEach(t=>{ if(M[t.textContent]) t.textContent=M[t.textContent]; });}", E.get("scene", {}))
            await pg.locator(".h-art").screenshot(path=str(docs / f"cover-{lang}.png"))
            # requirements map: desktop layout, nothing selected, every tag visible
            await pg.locator("#rmap").scroll_into_view_if_needed(); await pg.wait_for_timeout(500)
            await pg.evaluate("""(E)=>{const h=document.querySelector('#rmap'); h.classList.remove('sel');
              h.querySelectorAll('.on').forEach(e=>e.classList.remove('on')); h.querySelectorAll('.rqm-dot').forEach(c=>c.remove());
              h.querySelectorAll('.rn-guard').forEach(c=>c.style.animation='none');
              if(E){ h.querySelectorAll('.rn-l').forEach(t=>{ if(E.nodes[t.dataset.n]) { t.textContent=E.nodes[t.dataset.n]; t.setAttribute('direction','ltr'); } });
                     h.querySelectorAll('.tag').forEach(g=>{ const t=g.querySelector('.tg-s'); if(E.short[g.dataset.r]) t.textContent=E.short[g.dataset.r];
                       const a=g.querySelector('.tg-id'), w=a.getComputedTextLength()+t.getComputedTextLength()+26, r=g.querySelector('rect'), side=g.dataset.side, x=+g.dataset.x;
                       const x0 = side==='above' ? x-w/2 : side==='right' ? x+44 : x-44-w; r.setAttribute('x',x0); r.setAttribute('width',w); a.setAttribute('x',x0+10); t.setAttribute('x',x0+w-10);
                       const l=g.querySelector('.tg-lead'); if(side!=='above' && l){ const d=l.getAttribute('d').split(' L'); l.setAttribute('d', d[0]+' L'+(side==='right'?x0:x0+w)+' '+g.dataset.y); } }); }
              // keep the loop from re-selecting while we shoot
              h.dataset.freeze='1'; document.querySelectorAll('.roadmap,.site-head').forEach(e=>e.style.visibility='hidden');}""", E.get("reqmap") if lang=="en" else None)
            await pg.wait_for_timeout(150); await pg.locator(".rmap-svg").screenshot(path=str(docs / f"reqmap-{lang}.png"))
            await pg.evaluate("document.querySelectorAll('.roadmap,.site-head').forEach(e=>e.style.visibility='')")
            # architecture, full state
            await pg.locator(".arch-stage").scroll_into_view_if_needed(); await pg.wait_for_timeout(600)
            await pg.evaluate("""(E)=>{const s=document.querySelector('.arch-svg');
              s.querySelectorAll('.off,.hl,.dim').forEach(e=>e.classList.remove('off','hl','dim'));
              s.querySelectorAll('.edge path').forEach(p=>p.setAttribute('marker-end','url(#arr)'));
              s.querySelectorAll('.ed circle').forEach(c=>c.remove());
              const vb=window.DESK_ITEM.arch.viewBox; s.setAttribute('viewBox','0 0 '+vb[0]+' '+vb[1]);
              document.querySelectorAll('.node,.edge').forEach(e=>e.style.transition='none');
              if(E){ s.querySelectorAll('.node').forEach(g=>{const t=g.querySelectorAll('text'), n=E.nodes[g.dataset.id]; if(n){t[0].textContent=n[0]; t[1].textContent=n[1];}});
                     s.querySelectorAll('.edge text').forEach(t=>{ if(E.edges[t.textContent]) t.textContent=E.edges[t.textContent]; }); s.setAttribute('direction','ltr'); }}""", E if lang=="en" else None)
            await pg.wait_for_timeout(200); await pg.locator(".arch-svg").screenshot(path=str(docs / f"arch-{lang}.png"))
            # sequence, correct mode, run to the end
            await pg.locator("#sim-next").scroll_into_view_if_needed()
            for i in range(6): await pg.locator("#sim-next").click(); await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(600)
            if lang == "en":
                await pg.evaluate("""(E)=>{document.querySelectorAll('.lane b').forEach((b,i)=>b.textContent=E.lanes[i]);
                  document.querySelectorAll('#sim-msgs .msg span').forEach((s,i)=>{s.textContent=E.msgs[i]; s.style.direction='ltr';});
                  document.querySelectorAll('.sbat span').forEach(s=>{ if(E.bat[s.textContent]) s.textContent=E.bat[s.textContent]; });}""", E)
            await pg.locator(".sim-stage").screenshot(path=str(docs / f"seq-{lang}.png"))
            # day strip, surplus-aware mode
            await pg.locator("#daystrip button[data-mode='1']").click(); await pg.wait_for_timeout(300)
            if lang == "en": await pg.evaluate("(c)=>{document.querySelectorAll('#ds-g text').forEach(t=>{ if(/[\u0590-\u05FF]/.test(t.textContent)) t.textContent=c; });}", E["cap"])
            await pg.locator("#ds-svg").screenshot(path=str(docs / f"day-{lang}.png"))
            # x10 tanks at ×10
            await pg.locator("#x10-in").scroll_into_view_if_needed()
            await pg.locator("#x10-in").evaluate("el=>{el.value=10;el.dispatchEvent(new Event('input',{bubbles:true}))}"); await pg.wait_for_timeout(700)
            if lang == "en":
                await pg.evaluate("""(E)=>{document.querySelectorAll('.tank').forEach((t,i)=>{t.querySelector('b').textContent=E.tanks[i]; const s=t.querySelector('small'); s.textContent=s.textContent.replace('נשבר ב-','breaks at ').replace('מחזיק','holds');});}""", E)
            await pg.locator(".tanks").screenshot(path=str(docs / f"x10-{lang}.png"))
            await ctx.close()
        await b.close()

async def pdf(html_path, out, lang, title):
    async with async_playwright() as p:
        b = await (p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"]) if CHROME else p.chromium.launch())
        pg = await b.new_page()
        await pg.goto(html_path.as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(300)
        foot = ('<div style="font-size:8px;width:100%;text-align:center;color:#6b7a93;font-family:Arial">'
                f'Blueprint · {html.escape(title)} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>')
        await pg.pdf(path=str(out), format="A4", print_background=True, display_header_footer=True,
                     header_template="<span></span>", footer_template=foot, margin={"top": "18mm", "bottom": "18mm", "left": "17mm", "right": "17mm"})
        await b.close()

def ensure_docx_lib():
    try:
        subprocess.run(["node", "-e", "require('docx')"], cwd=TOOLS, check=True, capture_output=True)
    except subprocess.CalledProcessError:
        subprocess.run(["npm", "install", "--silent", "--no-save", "docx"], cwd=TOOLS, check=True)

def main(item_id):
    d = ROOT / "items" / item_id; docs = d / "docs"; docs.mkdir(exist_ok=True)
    it = json.loads((d / "item.json").read_text(encoding="utf-8"))
    en = json.loads((d / "doc-en.json").read_text(encoding="utf-8"))
    asyncio.run(capture(item_id, docs, en)); print("images")
    ensure_docx_lib()
    for lang in ("he", "en"):
        B = model(it, en, lang)
        mp = docs / f"_model-{lang}.json"; mp.write_text(json.dumps(B, ensure_ascii=False), encoding="utf-8")
        subprocess.run(["node", str(TOOLS / "docx_build.js"), str(mp), lang, str(docs / f"design-doc-{lang}.docx"), str(docs)], check=True)
        hp = docs / f"_doc-{lang}.html"; hp.write_text(to_html(B, lang), encoding="utf-8")
        asyncio.run(pdf(hp, docs / f"design-doc-{lang}.pdf", lang, it["sheet"] + " · " + it["id"]))
        mp.unlink(); hp.unlink()
        print(f"design-doc-{lang}.docx / .pdf")

if __name__ == "__main__":
    main(sys.argv[1])
