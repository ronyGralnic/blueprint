#!/usr/bin/env python3
"""Blueprint QA matrix. Every page × {1280, 390} × {light, dark} × {http, file://}.

Checks: console errors, horizontal scroll, every item interaction (calculator, scroll diagram,
day strip, ×10, Q&A, terms, theme), file:// navigation. Screenshots go to tools/_shots/ (git-ignored).
Usage: python3 tools/check.py --item <ID> [--port 8765] [--chrome /usr/bin/google-chrome]
Needs: pip playwright; a server is started automatically on --port for the http run.
"""
import argparse, asyncio, json, pathlib, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / "tools" / "_shots"

async def run_page(browser, url, w, theme, report, tag, item_checks=False, shots=False):
    ctx = await browser.new_context(viewport={"width": w, "height": 860 if w > 500 else 844}, device_scale_factor=1)
    await ctx.add_init_script(f"try{{localStorage.setItem('desk-theme','{theme}')}}catch(e){{}}")
    pg = await ctx.new_page()
    errs = []
    pg.on("console", lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
    res = {"tag": tag, "ok": True, "notes": []}
    def fail(msg): res["ok"] = False; res["notes"].append("FAIL " + msg)
    try:
        await pg.goto(url); await pg.wait_for_timeout(600)
        t = await pg.evaluate("document.documentElement.dataset.theme")
        if t != theme: fail(f"theme {t}")
        if item_checks:
            await item_interactions(pg, w, res, fail, shots, f"{tag}")
        sw = await pg.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        if sw[0] > sw[1]: fail(f"horizontal scroll {sw}")
        if shots:
            await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(200)
            await pg.screenshot(path=str(SHOTS / f"{tag}-top.png"))
    except Exception as e:
        fail(f"exception {e}")
    real = [e for e in errs if "favicon" not in e]
    if real: fail("console: " + " | ".join(real[:5]))
    await ctx.close()
    report.append(res)

async def item_interactions(pg, w, res, fail, shots, tag):
    async def step(name, coro):
        try: await coro
        except Exception as e: fail(f"{name}: {e}")
    # terms are rendered
    n_terms = await pg.locator(".term").count()
    if n_terms < 20: fail(f"only {n_terms} terms")
    # calculator
    async def calc():
        before = await pg.locator("#ov-qps").inner_text()
        await pg.locator("#in-trucks").evaluate("el=>{el.value=900;el.dispatchEvent(new Event('input',{bubbles:true}))}")
        after = await pg.locator("#ov-qps").inner_text()
        if before == after: fail("calc did not update")
        await pg.locator("#calc-reset").click()
        if await pg.locator("#ov-qps").inner_text() != before: fail("calc reset")
        res["notes"].append(f"calc qps {before} -> {after}")
    await step("calc", calc())
    # architecture: buttons + scroll
    async def arch():
        await pg.locator("#arch").scroll_into_view_if_needed()
        await pg.locator(".arch-step[data-i='4']").scroll_into_view_if_needed(); await pg.wait_for_timeout(700)
        lbl = await pg.locator("#arch-lbl").inner_text()
        res["notes"].append(f"arch after scroll: {lbl}")
        if "שלב 1 " in lbl: fail("arch scroll did not advance")
        if shots: await pg.screenshot(path=str(SHOTS / f"{tag}-arch-step.png"))
        await pg.locator("#arch-all").click(); await pg.wait_for_timeout(700)
        off = await pg.locator(".arch-svg .node.off").count()
        if off: fail(f"{off} nodes hidden in 'all'")
        if shots:
            await pg.locator(".arch-stage").screenshot(path=str(SHOTS / f"{tag}-arch-all.png"))
        await pg.locator("#arch-next").click(); await pg.wait_for_timeout(100)
    await step("arch", arch())
    # day strip
    async def day():
        c0 = await pg.locator("#ds-cap").inner_text()
        await pg.locator("#daystrip button[data-mode='1']").click()
        c1 = await pg.locator("#ds-cap").inner_text()
        if c0 == c1: fail("daystrip did not change")
        res["notes"].append("daystrip: " + c0.split("%")[0][-3:] + "% -> " + c1.split("%")[0][-3:] + "%")
        if shots: await pg.locator("#daystrip").screenshot(path=str(SHOTS / f"{tag}-day.png"))
    await step("daystrip", day())
    # ×10
    async def x10():
        await pg.locator("#x10-in").evaluate("el=>{el.value=10;el.dispatchEvent(new Event('input',{bubbles:true}))}")
        cls = await pg.locator("#x10-v").get_attribute("class")
        if "bad" not in cls: fail("x10 verdict not bad at ×10")
        await pg.wait_for_timeout(400)
        broken = await pg.locator(".tank.broken").count()
        res["notes"].append(f"x10 at ×10: {broken} broken")
        if shots: await pg.locator("#x10").screenshot(path=str(SHOTS / f"{tag}-x10.png"))
    await step("x10", x10())
    # 02 requirements: every requirement animates, and the map shows all of them
    async def reqmap():
        n_req = await pg.evaluate("DESK_ITEM.reqs.functional.length + DESK_ITEM.reqs.nonfunctional.length")
        g = await pg.locator(".rq .gz[data-gz]").count()
        if g < n_req: fail(f"only {g}/{n_req} requirement cards have a gauge")
        tags = await pg.locator(".rmap-svg .tag").count()
        if tags != n_req: fail(f"map shows {tags}/{n_req} requirements")
        await pg.locator(".rmap-svg .tag[data-r='NFR-2']").scroll_into_view_if_needed()
        await pg.locator(".rmap-svg .tag[data-r='NFR-2']").click(); await pg.wait_for_timeout(500)
        if "NFR-2" not in await pg.locator("#rqm-pan").inner_text(): fail("map tag click does not open panel")
        if await pg.locator("#rqm-pan .gz-offline").count() != 1: fail("map panel has no animation")
        res["notes"].append(f"reqs: {g} gauges, {tags} map tags")
    await step("reqmap", reqmap())
    # 10 stress scenarios
    async def qa():
        await pg.locator("#sx-run").scroll_into_view_if_needed(); await pg.locator("#sx-run").click(); await pg.wait_for_timeout(6200)
        if await pg.locator(".sx-s").count() < 3: fail("scenario steps not shown")
        if await pg.locator("#sx-pr").is_hidden(): fail("scenario principle not shown")
        if await pg.locator(".sx-c.hot").count() != 1: fail("no component lit")
        await pg.locator(".sx-t[data-i='4']").click()
        if "שתי הזמנות" not in await pg.locator("#sx-trig").inner_text(): fail("scenario tab switch")
    await step("qa", qa())
    # reservation race sim: correct mode ends good, bug mode ends bad
    async def sim():
        await pg.locator("#sim-next").scroll_into_view_if_needed()
        for i in range(6): await pg.locator("#sim-next").click()
        if "end-good" not in (await pg.locator("#sim-say").get_attribute("class")): fail("sim correct mode did not end good")
        await pg.locator(".sim .sm[data-m='1']").click()
        for i in range(6): await pg.locator("#sim-next").click()
        if "end-bad" not in (await pg.locator("#sim-say").get_attribute("class")): fail("sim bug mode did not end bad")
        if await pg.locator(".sbat.st-double").count() != 1: fail("double booking not shown")
        if shots: await pg.locator(".sim").screenshot(path=str(SHOTS / f"{tag}-sim.png"))
    await step("sim", sim())
    # idempotency retry demo
    async def retry():
        await pg.locator("#rt-go").scroll_into_view_if_needed()
        await pg.locator("#rt-go").click(); await pg.wait_for_timeout(1800)
        if await pg.locator(".rres.bad").count() != 2: fail("retry without key should make 2 reservations")
        await pg.locator(".rt-ctl .chip[data-k='1']").click(); await pg.locator("#rt-go").click(); await pg.wait_for_timeout(1800)
        if await pg.locator(".rres.same").count() != 1: fail("retry with key should return same reservation")
    await step("retry", retry())
    # API journey
    async def journey():
        await pg.locator(".jbtn[data-i='1']").scroll_into_view_if_needed(); await pg.locator(".jbtn[data-i='1']").click(); await pg.wait_for_timeout(1900)
        if "201" not in await pg.locator("#dt-c").inner_text(): fail("journey POST did not return 201")
    await step("journey", journey())
    # architecture failure toggle
    async def failt():
        b = pg.locator(".failbtn[data-i='7']"); await b.scroll_into_view_if_needed(); await b.click(); await pg.wait_for_timeout(300)
        if not await pg.locator("#fail-banner").is_visible(): fail("fail banner not visible")
        if await pg.locator(".arch-svg.f-double").count() != 1: fail("fail class not applied")
        await b.click()
        if await pg.locator("#fail-banner").is_visible(): fail("fail banner not hidden")
    await step("fail", failt())
    # build game
    async def game():
        order = await pg.evaluate("window.DESK_ITEM.arch.game.order")
        await pg.locator(".game").scroll_into_view_if_needed()
        await pg.locator(f".gchip[data-id='{order[1]}']").click()
        if await pg.locator("#gline li").count() != 0: fail("game accepted wrong first pick")
        for o in order: await pg.locator(f".gchip[data-id='{o}']").click()
        if await pg.locator(".game.won").count() != 1: fail("game not won with correct order")
    await step("game", game())
    # day strip hour scrubber
    async def hour():
        await pg.locator("#ds-h").evaluate("el=>{el.value=13;el.dispatchEvent(new Event('input',{bubbles:true}))}")
        if "13:00" not in await pg.locator("#ds-hv").inner_text(): fail("hour scrubber")
    await step("hour", hour())
    # quiz + cheat sheet
    async def quiz():
        q = pg.locator(".qz").first; a = int(await q.get_attribute("data-a"))
        await q.scroll_into_view_if_needed(); await q.locator(f".qbtn[data-k='{a}']").click()
        if await q.locator(".qbtn.right").count() != 1: fail("quiz right answer not marked")
        await pg.locator("#cheat-hide").click()
        if await pg.locator("#cheat.hidden-a").count() != 1: fail("cheat hide")
    await step("quiz", quiz())
    # trade-off flip
    async def flip():
        b = pg.locator(".tr .flip").first; await b.scroll_into_view_if_needed(); await b.click()
        if not await pg.locator(".tr .flipped").first.is_visible(): fail("trade flip")
    await step("flip", flip())
    # term popover stays inside the viewport
    async def term():
        t = pg.locator(".term").first
        await t.scroll_into_view_if_needed(); await t.click(); await pg.wait_for_timeout(150)
        box = await pg.locator(".term-pop").bounding_box()
        if not box: fail("no popover")
        elif box["x"] < 0 or box["x"] + box["width"] > w + 1: fail(f"popover outside viewport {box}")
        if shots: await pg.screenshot(path=str(SHOTS / f"{tag}-term.png"))
        await pg.keyboard.press("Escape")
        if await pg.locator(".term-pop").count(): fail("popover not closed by Escape")
    await step("term", term())
    # theme toggle
    async def theme():
        t0 = await pg.evaluate("document.documentElement.dataset.theme")
        await pg.locator(".theme-btn").click()
        t1 = await pg.evaluate("document.documentElement.dataset.theme")
        if t0 == t1: fail("theme toggle")
        await pg.locator(".theme-btn").click()
    await step("theme", theme())

async def nav_file(browser, report):
    """file://: home -> item -> home -> about, by clicking links."""
    res = {"tag": "file-nav", "ok": True, "notes": []}
    ctx = await browser.new_context(viewport={"width": 1280, "height": 860}); pg = await ctx.new_page()
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    try:
        await pg.goto((ROOT / "index.html").as_uri()); await pg.wait_for_timeout(400)
        await pg.locator(".item-card").first.click(); await pg.wait_for_load_state(); await pg.wait_for_timeout(400)
        assert await pg.locator(".hero2").count() == 1, "item did not render"
        await pg.locator(".brand").click(); await pg.wait_for_load_state(); await pg.wait_for_timeout(300)
        assert await pg.locator(".item-card").count() >= 1, "home gallery empty"
        await pg.locator(".site-nav a[href='about.html']").click(); await pg.wait_for_load_state()
        assert "אודות" in await pg.title(), "about"
        res["notes"].append("home → item → home → about OK")
    except Exception as e:
        res["ok"] = False; res["notes"].append(f"FAIL {e}")
    if errs: res["ok"] = False; res["notes"].append("errors " + "; ".join(errs))
    await ctx.close(); report.append(res)

async def main(a):
    SHOTS.mkdir(parents=True, exist_ok=True)
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(a.port)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    report = []
    try:
        async with async_playwright() as p:
            kw = {"args": ["--no-sandbox"]}
            if a.chrome: kw["executable_path"] = a.chrome
            br = await p.chromium.launch(**kw)
            pages = [("home", "index.html", False), ("about", "about.html", False), ("item", f"items/{a.item}/index.html", True)]
            for proto in ("http", "file"):
                for w in (1280, 390):
                    for theme in ("light", "dark"):
                        for name, path, ic in pages:
                            url = f"http://localhost:{a.port}/{path}" if proto == "http" else (ROOT / path).as_uri()
                            tag = f"{proto}-{w}-{theme}-{name}"
                            await run_page(br, url, w, theme, report, tag, item_checks=ic, shots=(proto == "http"))
            await nav_file(br, report)
            await br.close()
    finally:
        srv.terminate()
    bad = [r for r in report if not r["ok"]]
    for r in report:
        print(("OK  " if r["ok"] else "BAD ") + r["tag"] + ("  · " + " · ".join(r["notes"]) if r["notes"] else ""))
    print(f"\n{len(report) - len(bad)}/{len(report)} passed")
    (SHOTS / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--item", required=True); ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--chrome", default="/usr/bin/google-chrome" if pathlib.Path("/usr/bin/google-chrome").exists() else None)
    asyncio.run(main(ap.parse_args()))
