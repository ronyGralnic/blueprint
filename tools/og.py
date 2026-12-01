#!/usr/bin/env python3
"""Open Graph cards (1200×630), rendered with headless Chrome from the site's own CSS and scenes.

  python3 tools/og.py          -> assets/og.png       (site card: home scene)
  python3 tools/og.py <ID>     -> items/<ID>/og.png   (item card: the item's hero scene)
The item scene comes from item.json → hero.scene (a preset name in assets/viz.js or a full scene spec).
"""
import asyncio, html, json, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = "/usr/bin/google-chrome" if pathlib.Path("/usr/bin/google-chrome").exists() else None
HOME_SCENE = {"w":760,"h":330,"nodes":[{"id":"news","icon":"log","x":680,"y":90,"s":56,"tone":"muted","label":"סיפור מהחדשות"},{"id":"q","icon":"chat","x":520,"y":200,"s":56,"tone":"sun","label":"שאלת ראיון"},{"id":"n","icon":"calc","x":380,"y":90,"s":50,"tone":"ingest","label":"מספרים"},{"id":"sys","icon":"cpu","x":240,"y":200,"s":62,"tone":"accent","label":"המערכת"},{"id":"db","icon":"db","x":110,"y":90,"s":46,"tone":"store","label":"נתונים"},{"id":"you","icon":"user","x":90,"y":270,"s":46,"tone":"client","label":"אתם, מול הלוח"}],"links":[{"from":"news","to":"q","kind":"flow","bend":20},{"from":"q","to":"n","kind":"flow","bend":20},{"from":"n","to":"sys","kind":"flow","bend":20},{"from":"sys","to":"db","kind":"flow","bend":20},{"from":"sys","to":"you","kind":"dash","bend":-20}]}

def page(title, sub, foot, metric, metric_label, scene):
    return f"""<!doctype html><html lang="he" dir="rtl" data-theme="dark"><head><meta charset="utf-8">
<link rel="stylesheet" href="../kit/kit.css"><link rel="stylesheet" href="../assets/site.css">
<style>
 html,body{{margin:0;width:1200px;height:630px;overflow:hidden}}
 body{{background:radial-gradient(90% 90% at 15% 10%,rgba(251,191,36,.18),transparent 60%),var(--bg)}}
 .wrap0{{position:absolute;inset:34px;border:2px solid rgba(124,182,255,.45);border-radius:10px;display:grid;grid-template-columns:1fr 1.05fr;gap:10px;padding:40px 44px;align-items:center}}
 .site{{font-family:var(--f-mono);letter-spacing:.18em;font-size:20px;color:var(--accent);direction:ltr;text-align:right}}
 h1{{font-size:{56 if len(title)<=32 else 48}px;line-height:1.1;margin:18px 0 14px;color:var(--ink)}}
 p{{font-size:23px;line-height:1.45;color:var(--muted);margin:0}}
 .foot{{display:flex;gap:16px;align-items:baseline;margin-top:26px}}
 .foot b{{font-family:var(--f-mono);font-size:40px;color:var(--c-source);font-weight:500}}
 .foot span{{font-size:18px;color:var(--muted)}}
 .art{{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:8px}}
 .sc-label{{font-size:17px}}
</style></head><body><div class="wrap0"><div><div class="site">BLUEPRINT · SYSTEM DESIGN</div><h1>{html.escape(title)}</h1><p>{html.escape(sub)}</p>
<div class="foot"><b dir="ltr">{html.escape(metric)}</b><span>{html.escape(metric_label)}</span></div></div><div class="art" id="art"></div></div>
<script src="../kit/kit.js"></script><script src="../assets/viz.js"></script>
<script>var sp = BV.sceneSpec({json.dumps(scene, ensure_ascii=False)}, "og"); document.getElementById("art").innerHTML = BV.scene(sp); BV.mountScene(document.querySelector("#art svg"), sp);</script>
</body></html>"""

async def render(doc, out):
    tmp = ROOT / "tools" / "_og_tmp.html"
    tmp.write_text(doc, encoding="utf-8")
    try:
        async with async_playwright() as p:
            b = await (p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"]) if CHROME else p.chromium.launch())
            pg = await b.new_page(viewport={"width":1200,"height":630})
            await pg.goto(tmp.as_uri()); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(2600)
            await pg.screenshot(path=str(out)); await b.close()
    finally:
        tmp.unlink(missing_ok=True)
    print("wrote", out)

def main():
    if len(sys.argv) > 1:
        iid = sys.argv[1]; it = json.loads((ROOT/"items"/iid/"item.json").read_text(encoding="utf-8"))
        doc = page(it["title"], it["summary"], it["sheet"], it["keyMetric"]["value"], it["keyMetric"]["label"], it["hero"]["scene"])
        asyncio.run(render(doc, ROOT/"items"/iid/"og.png"))
    else:
        doc = page("תכנון מערכות מתוך החדשות", "סיפור אחד מהחדשות, שאלת System Design אחת, ותכנון שתוכלו להציג בעצמכם.", "", "×10", "מה נשבר ראשון", HOME_SCENE)
        asyncio.run(render(doc, ROOT/"assets"/"og.png"))

if __name__ == "__main__":
    main()
