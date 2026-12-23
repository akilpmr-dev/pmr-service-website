/** Whole page: navigation, links, images, SEO, accessibility basics and console. */
import { expect, test } from "@playwright/test";
import { openSite, staging, watchErrors } from "./helpers";

/** Anything that would let a visitor download the installer without approval. */
const INSTALLER_PATTERNS = [/releases\/download/i, /pmr-services-releases/i, /PMR-SERVICES-Setup/i, /\.exe\b/i, /github\.com\/pmr-services/i, /release-assets\.githubusercontent/i];

test("every in-page link points at a section that exists; every nav link scrolls to it", async ({ page }) => {
  await openSite(page);
  const hrefs = await page.locator('a[href^="#"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")!))]);
  expect(hrefs.length).toBeGreaterThan(5);
  for (const h of hrefs) expect(await page.locator(h === "#top" ? "#top, body" : h).count(), h).toBeGreaterThan(0);
  const nav = page.locator("header nav a[href^='#']");
  for (let i = 0; i < (await nav.count()); i++) {
    const a = nav.nth(i);
    if (!(await a.isVisible())) continue;
    const h = (await a.getAttribute("href"))!;
    await a.click();
    await expect(page.locator(h)).toBeInViewport({ ratio: 0.05 });
  }
});

test("external links are safe and real; there is no public download anywhere", async ({ page }) => {
  await openSite(page);
  const ext = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href")!, target: a.getAttribute("target"), rel: a.getAttribute("rel") })));
  for (const a of ext) {
    expect(a.href).toMatch(/^https:\/\/(wa\.me\/919345304355|www\.instagram\.com\/akil_pmr\/)/);
    if (a.target === "_blank") expect(a.rel).toContain("noopener");
  }
  await expect(page.locator("#download")).toHaveCount(0);
  await expect(page.locator('a[href="#download"], a[download], a[href$=".exe"]')).toHaveCount(0);
  await expect(page.locator("header")).not.toContainText(/download/i);
  await expect(page.locator("footer")).not.toContainText(/download/i);
  // no download button anywhere outside Track your registration (which shows one only after server approval)
  const buttons = await page.locator("a, button").evaluateAll((els) => els.filter((e) => /download/i.test(e.textContent || "") && !e.closest("#status") && !e.closest("#faq")).map((e) => e.outerHTML.slice(0, 120)));
  expect(buttons).toEqual([]);
});

test("no installer link in the website HTML or any of its JavaScript", async ({ page }) => {
  const scripts = new Set<string>();
  page.on("response", (r) => { if (/\.js(\?|$)/.test(r.url()) && r.url().startsWith("http://localhost:3100")) scripts.add(r.url()); });
  await openSite(page);
  for (let y = 0; y < 30; y++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(40); }
  await page.waitForLoadState("networkidle");
  const html = await (await page.request.get("/")).text();
  for (const p of INSTALLER_PATTERNS) expect(html, String(p)).not.toMatch(p);
  expect(scripts.size).toBeGreaterThan(3);
  for (const s of scripts) {
    const js = await (await page.request.get(s)).text();
    for (const p of INSTALLER_PATTERNS) expect(js, `${s} ${p}`).not.toMatch(p);
  }
});

test("no console errors, no broken images, no placeholder text", async ({ page }) => {
  await staging(page, { op: "open", open: true });
  const errors = watchErrors(page);
  await openSite(page);
  // scroll through the whole page so every lazy part renders
  for (let y = 0; y < 30; y++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(60); }
  await page.waitForLoadState("networkidle");
  const broken = await page.locator("img").evaluateAll((is) => (is as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);
  const text = await page.locator("body").innerText();
  for (const p of [/lorem ipsum/i, /\bTODO\b/, /placeholder/i, /coming soon/i, /\bundefined\b/, /\bNaN\b/, /\[object Object\]/]) expect(text).not.toMatch(p);
  expect(errors).toEqual([]);
});

test("SEO and accessibility basics", async ({ page }) => {
  await openSite(page);
  await expect(page).toHaveTitle(/PMR SERVICES 2\.3\.5/);
  for (const [sel, attr] of [["meta[name=description]", "content"], ["link[rel=canonical]", "href"], ["meta[property='og:title']", "content"],
    ["meta[property='og:image']", "content"], ["meta[name='twitter:card']", "content"]]) await expect(page.locator(sel).first(), sel).toHaveAttribute(attr, /.+/);
  expect(await page.locator("html").getAttribute("lang")).toBe("en");
  await expect(page.locator("h1")).toHaveCount(1);
  expect(JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)["@type"]).toBe("SoftwareApplication");
  // every image has alt text; every form control has a label
  expect(await page.locator("img:not([alt])").count()).toBe(0);
  const unlabeled = await page.locator("input:not([type=hidden]):not(.sr-only), textarea, select").evaluateAll((els) =>
    els.filter((e) => !(e.id && document.querySelector(`label[for="${e.id}"]`)) && !e.getAttribute("aria-label")).map((e) => e.outerHTML.slice(0, 80)));
  expect(unlabeled).toEqual([]);
  // buttons and links have an accessible name
  const nameless = await page.locator("a, button").evaluateAll((els) =>
    els.filter((e) => !(e.textContent || "").trim() && !e.getAttribute("aria-label") && !e.querySelector("img[alt]")).map((e) => e.outerHTML.slice(0, 80)));
  expect(nameless).toEqual([]);
  for (const p of ["/robots.txt", "/sitemap.xml", "/opengraph-image.png", "/icon.png"]) expect((await page.request.get(p)).status(), p).toBe(200);
});

test("security headers: CSP limits scripts, frames, connections and images", async ({ page }) => {
  const r = await page.request.get("/");
  const csp = r.headers()["content-security-policy"];
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).toContain("frame-src https://challenges.cloudflare.com");
  expect(csp).toMatch(/connect-src 'self' https:\/\/127\.0\.0\.1:54329/);
  expect(csp).toContain("object-src 'none'");
});
