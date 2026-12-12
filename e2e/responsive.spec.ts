/** Desktop, tablet and phone: no sideways scrolling, menu works, registration usable, QR matches the type. */
import { expect, test } from "@playwright/test";
import { LABEL, openSite, QR_SIZE, qrImages, staging, TYPES, watchErrors } from "./helpers";

test("layout fits the screen; menu, download and registration work", async ({ page }, ti) => {
  await staging(page, { op: "open", open: true });
  const errors = watchErrors(page);
  await openSite(page);
  const w = page.viewportSize()!.width;
  for (const id of ["#tools", "#platform-features", "#download", "#partners", "#how-it-works", "#plans", "#register", "#status", "#faq"]) {
    await page.locator(id).scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `${ti.project.name} ${id}`).toBeLessThanOrEqual(0);
  }
  // wide elements inside sections
  const wide = await page.evaluate((vw) => [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > vw + 1 && getComputedStyle(e).position !== "fixed" && !e.closest(".pointer-events-none")).map((e) => e.tagName + "." + (e.className + "").slice(0, 40)).slice(0, 5), w);
  expect(wide).toEqual([]);

  const menu = page.getByRole("button", { name: "Open menu" });
  if (await menu.isVisible()) {
    await menu.click();
    await page.locator("header").getByRole("link", { name: "Register" }).last().click();
    await expect(page.locator("#register")).toBeInViewport({ ratio: 0.05 });
  }
  const dl = page.locator("#download a");
  await dl.scrollIntoViewIfNeeded();
  const box = (await dl.boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(w);
  expect(box.height).toBeGreaterThanOrEqual(44); // comfortable touch target

  for (const t of TYPES) {
    await page.locator("#register").getByRole("radio", { name: new RegExp(`^${LABEL[t]}`) }).click();
    await expect.poll(async () => (await qrImages(page))[0]?.w).toBe(QR_SIZE[t]);
    const qr = (await page.locator("#register img").boundingBox())!;
    expect(qr.x).toBeGreaterThanOrEqual(0);
    expect(qr.x + qr.width).toBeLessThanOrEqual(w);
  }
  await page.screenshot({ path: `test-results/screens/${ti.project.name}-register.png`, fullPage: false });
  expect(errors).toEqual([]);
});
