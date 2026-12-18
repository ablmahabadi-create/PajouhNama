const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { resolve } = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({
    args: ["--no-sandbox"],
    executablePath: process.env.BROWSER,
  });
  try {
    const p = await b.newPage();
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    p.on("requestfailed", (r) => errors.push(r.url()));
    p.setDefaultTimeout(2500);
    const click = async (a) =>
      p.locator(`[data-a="${a}"]:visible`).first().click();
    await p.goto(pathToFileURL(resolve("dist/index.html")).href);
    await p.evaluate(() => document.fonts.ready);
    for (const lang of ["fa", "en"]) {
      for (const width of [1440, 1150, 1024, 800, 390, 320]) {
        await p.setViewportSize({ width, height: 1050 });
        const over = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        console.log(lang, width, over);
        if (over > 0) errors.push("overflow " + width);
        if ([390, 1440].includes(width))
          await p.screenshot({ path: `/tmp/${lang}${width}.png` });
      }
      await click("lang");
    }
    await p.setViewportSize({ width: 1440, height: 950 });
    await click("shelf:due");
    await click("goal:0");
    await click("all");
    await click("bank:archive");
    assert.equal(await p.locator("article").count(), 3);
    await click("bank:needs");
    await click("open:1");
    await click("note:1");
    await p.fill("textarea", "Test");
    await p.click("#entry .primary");
    await p.screenshot({ path: "/tmp/panel.png" });
    await click("close");
    await click("save:1");
    await click("pick:1");
    await click("pick:9");
    await click("compare");
    assert.ok(await p.locator("table").isVisible());
    await click("close");
    await click("clear");
    await p.fill("#keyword", "energy");
    await p.press("#keyword", "Enter");
    await click("watch");
    await click("profile");
    await p.fill("[name=name]", "Tester");
    await p.click("#entry .primary");
    await click("close");
    await click("filter");
    await p.selectOption("#type", "1");
    await click("apply");
    assert.equal(await p.locator("article").count(), 1);
    await click("rows");
    await click("grid");
    await click("submit");
    const entry = {
      title: "Demo title",
      summary: "first summary",
      url: "https://example.com/1",
      host: "University",
      date: "2099-05-05",
      who: "students",
      amount: "900",
      country: "ir",
      type: "0",
      field: "0",
    };
    for (const [key, value] of Object.entries(entry))
      if (!["country", "type", "field"].includes(key))
        await p.fill(`[name=${key}]`, value);
    await p.click("#entry .primary");
    await click("review");
    await click("publish:0");
    await click("batch");
    await p.fill(
      "textarea",
      JSON.stringify([{ ...entry, summary: "second summary" }]),
    );
    await p.click("#entry .primary");
    await click("merge:1");
    await click("close");
    await p.reload();
    await click("all");
    await click("open:0");
    await click("fit:0");
    await p.click("#entry .primary");
    await p.click('dialog [data-a="open:0"]');
    await click("plan:0");
    await p.fill("[name=task]", "Prepare");
    await p.click("#entry .primary");
    assert.match(await p.innerText("dialog"), /Prepare/);
    await click("close");
    await click("open:15");
    assert.match(await p.innerText("dialog"), /second summary/);
    await click("report:15");
    await p.fill("textarea", "test");
    await p.click("#entry .primary");
    await click("resolve:0");
    await click("finish:0");
    await click("close");
    await click("bank:history");
    assert.equal(await p.locator("article").count(), 1);
    await p.setViewportSize({ width: 390, height: 850 });
    await click("menu");
    await p.click("dialog [data-a=saved]");
    await click("open:1");
    await click("calendar:1");
    await click("close");
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
