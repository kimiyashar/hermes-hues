from playwright.sync_api import sync_playwright
from pathlib import Path

src = Path("window-color/plugin.js").read_text().split("const key=", 1)[1]
js = (
    "const COMPOSER_AREAS={actions:'actions'}, PALETTE_AREA='commands', jsx=(t,p)=>p;const key="
    + src.replace("export default", "const plugin=")
    + ";plugin.register({onDispose(f){window.cleanup=f},register(o){if(o.render) document.querySelector('button').onclick=o.render().onClick}})"
)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context()
    ctx.route(
        "https://test.invalid/**",
        lambda r: r.fulfill(
            content_type="text/html",
            body='<style>main{background:white}aside,footer{background:#f3f3f3}</style><aside></aside><main data-slot="aui_thread-viewport"><div class="composer-human-message">test</div></main><footer><span data-wc-caption></span></footer><button>Open</button>',
        ),
    )
    a, c = ctx.new_page(), ctx.new_page()

    def boot(p):
        p.goto("https://test.invalid/")
        p.add_script_tag(content=js)
        p.set_default_timeout(15000)

    def bg(p):
        return p.evaluate(
            'getComputedStyle(document.querySelector("main")).backgroundColor'
        )

    for p in (a, c):
        boot(p)
    a.click("button")
    a.click(".disc", position={"x": 155, "y": 105})
    a.locator("input[type=range]").press("Home")
    assert bg(a) == "rgb(0, 0, 0)"
    bar = a.locator("input[type=range]")
    bar.press("End")
    assert bg(a) == "rgb(255, 255, 255)"
    a.fill("[type=text]", "#FF0000")
    assert bar.input_value() == "255" and bg(a) == "rgb(255, 0, 0)"
    assert (
        a.evaluate(
            'Array.from(document.querySelectorAll("aside,footer"),el=>getComputedStyle(el).backgroundColor)'
        )
        == ["rgb(243, 243, 243)"] * 2
    )
    assert (
        a.evaluate(
            'getComputedStyle(document.querySelector("span[data-wc-caption]")).getPropertyValue("--wc-caption")'
        ).strip()
        == "#8a0000"
    )
    a.fill("[type=text]", "#FFF1F9")
    a.click('button:text("Apply")')
    assert bg(a) == "rgb(255, 241, 249)" and bg(c) == "rgb(255, 255, 255)"
    boot(a)
    assert bg(a) == "rgb(255, 241, 249)"
    a.click("button")
    a.fill("[type=text]", "#002233")
    a.keyboard.press("Escape")
    a.wait_for_selector("dialog", state="detached")
    assert bg(a) == "rgb(255, 241, 249)"
    a.click("button")
    a.click('button:text("Reset")')
    a.wait_for_selector("dialog", state="detached")
    assert bg(a) == bg(c)
    print("wheel, brightness, exact color, isolation, reload, escape and reset passed")
    a.click("button")
    c.click("button")
    a.fill("[type=text]", "#b3dafe")
    a.click(".plus")
    a.click(".plus")
    assert a.locator("[data-swatch]").count() == 1
    c.wait_for_selector("[data-swatch]")
    assert bg(c) == "rgb(255, 255, 255)"
    c.click("[data-swatch]")
    assert bg(c) == "rgb(179, 218, 254)"
    a.click('button:text("Cancel")')
    a.wait_for_selector("dialog", state="detached")
    assert bg(a) == "rgb(255, 255, 255)"
    boot(a)
    a.click("button")
    a.wait_for_selector("[data-swatch]")
    a.click(".edit")
    a.click("[data-swatch]")
    c.wait_for_selector("[data-swatch]", state="detached")
    assert bg(c) == "rgb(179, 218, 254)"
    print("save, dedup, cross-window sync, isolation, cancel, reload, deletion passed")
    for color in ["#efefff", "#141254", "#ffbdde"]:
        a.fill("[type=text]", color)
        bubble = a.locator(".composer-human-message").evaluate(
            "(e)=>getComputedStyle(e).backgroundColor"
        )
        print(color, bubble)
        assert all(
            int(i) >= int(color[j : j + 2], 16)
            for i, j in zip(bubble[4:-1].split(","), (1, 3, 5))
        )
        assert bubble != bg(a) and bubble != "rgba(0, 0, 0, 0)"
    a.click('button:text("Reset")')
    a.wait_for_selector("dialog", state="detached")
    assert (
        a.locator(".composer-human-message").evaluate(
            "(e)=>getComputedStyle(e).backgroundColor"
        )
        == "rgba(0, 0, 0, 0)"
    )
