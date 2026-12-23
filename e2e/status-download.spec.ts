/**
 * App download for APPROVED partners only, through "Track your registration", against the staging API (the REAL
 * partner-id handler and its app_download action on the real migrations; a stand-in private asset host whose links
 * expire). Test data only. Every refusal is checked both in the page AND directly against the API, so hiding the
 * button is never what makes it safe.
 */
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { LABEL, openSite, PNG_1PX, staging, STAGING, watchErrors, type T } from "./helpers";

test.describe.configure({ mode: "serial" });
// every browser test comes from one address: start each test with fresh hourly limits (the limit itself is tested in
// the backend suite and below)
test.beforeEach(async ({ page }) => { await staging(page, { op: "reset_rate" }); });

const API = `${STAGING}/functions/v1/partner-id`;
const ORIGIN = "http://localhost:3100";
let n = Date.now() % 100_000;
const tok = (action: string) => `e2e-pass.${action}.${(++n).toString(36)}x${Math.random().toString(36).slice(2, 8)}`;
let phoneN = 9_300_000_000 + (Date.now() % 1_000_000);

type App = { ref: string; phone: string; type: T };
const app: Record<string, App> = {};

async function register(req: APIRequestContext, type: T): Promise<App> {
  const phone = String(++phoneN), utr = `DLUTR${++n}`;
  const r = await req.post(API, {
    ignoreHTTPSErrors: true,
    headers: { origin: ORIGIN, "x-pmr-upload": "1", "x-forwarded-for": `203.0.113.${n % 250}` },
    data: { action: "submit_payment", turnstile_token: tok("partner_registration"), partner_type: type, full_name: "Download Tester", business_name: `Centre ${utr}`,
      phone, email: `dl.${utr.toLowerCase()}@example.test`, district: "Madurai", address: "12, Main Road, Madurai 625001", utr, file_b64: PNG_1PX.toString("base64") },
  });
  const j = await r.json();
  expect(r.status(), JSON.stringify(j)).toBe(200);
  return { ref: j.data.reference, phone, type };
}
/** The download request exactly as the website sends it, straight to the API (no browser UI involved). */
async function apiDownload(req: APIRequestContext, a: { ref: string; phone: string }, token = tok("partner_download"), extra: Record<string, unknown> = {}) {
  const r = await req.post(API, { ignoreHTTPSErrors: true, headers: { origin: ORIGIN }, data: { action: "app_download", turnstile_token: token, reference: a.ref, phone: a.phone, ...extra } });
  return { status: r.status(), body: await r.json() };
}
async function checkStatus(page: Page, a: { ref: string; phone: string }) {
  const s = page.locator("#status");
  await s.locator("#st-reference").fill(a.ref);
  await s.locator("#st-phone").fill(a.phone);
  await s.getByTestId("turnstile-partner_status").click();
  await s.getByRole("button", { name: "Check status" }).click();
}
const noDownloadUi = async (page: Page) => {
  await expect(page.getByTestId("app-download")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Download PMR SERVICES App/i })).toHaveCount(0);
  await expect(page.locator("#status")).not.toContainText("REGISTRATION APPROVED", { ignoreCase: true });
};

test("setup: registrations in every state (staging data)", async ({ page }) => {
  await staging(page, { op: "open", open: true });
  await staging(page, { op: "installer_ttl", ms: 5 * 60_000 });
  const req = page.request;
  app.pending = await register(req, "retailer");
  app.rejected = await register(req, "distributor");
  app.processing = await register(req, "retailer");
  app.noId = await register(req, "retailer");
  app.retailer = await register(req, "retailer");
  app.distributor = await register(req, "distributor");
  app.sd = await register(req, "super_distributor");
  await staging(page, { op: "reject", reference: app.rejected.ref, reason: "Screenshot does not match the UTR" });
  await staging(page, { op: "set_state", reference: app.processing.ref, status: "approved" });            // approved, not completed yet
  await staging(page, { op: "set_state", reference: app.noId.ref, status: "completed", partner_code: null }); // completed, no Partner ID
  for (const k of ["retailer", "distributor", "sd"]) {
    const a = await staging(page, { op: "approve", reference: app[k].ref });                              // the Admin Portal's own sequence
    expect(a.status).toBe("completed");
    app[k] = { ...app[k], partnerId: a.partner_code } as App & { partnerId: string };
  }
});

test("pending: 'Pending Verification', no download button; the API refuses too", async ({ page }) => {
  const errors = watchErrors(page);
  await openSite(page, "#status");
  await checkStatus(page, app.pending);
  await expect(page.getByTestId("status-card")).toContainText("Pending Verification");
  await noDownloadUi(page);
  const r = await apiDownload(page.request, app.pending);
  expect([r.status, r.body.code]).toEqual([403, "DOWNLOAD_NOT_ALLOWED"]);
  expect(JSON.stringify(r.body)).not.toContain("http");
  expect(errors).toEqual([]);
});

test("rejected: status and reason, no download button; the API refuses too", async ({ page }) => {
  await openSite(page, "#status");
  await checkStatus(page, app.rejected);
  const card = page.getByTestId("status-card");
  await expect(card).toContainText("Rejected");
  await expect(card).toContainText("Screenshot does not match the UTR");
  await noDownloadUi(page);
  expect((await apiDownload(page.request, app.rejected)).body.code).toBe("DOWNLOAD_NOT_ALLOWED");
});

test("approved by the Super Admin but not completed yet, and completed WITHOUT a Partner ID: no download", async ({ page }) => {
  await openSite(page, "#status");
  await checkStatus(page, app.processing);
  await expect(page.getByTestId("status-card")).toBeVisible();
  await noDownloadUi(page);
  await checkStatus(page, app.noId);
  await expect(page.getByTestId("status-card")).toBeVisible();
  await noDownloadUi(page);
  for (const a of [app.processing, app.noId]) {
    const r = await apiDownload(page.request, a);
    expect([r.status, r.body.code]).toEqual([403, "DOWNLOAD_NOT_ALLOWED"]);
    // the browser cannot claim approval
    expect((await apiDownload(page.request, a, tok("partner_download"), { approved: true, status: "completed", partner_id: "PMRC-00001" })).status).toBe(403);
  }
});

test("unknown reference and wrong mobile number: nothing revealed, no download; the API refuses too", async ({ page }) => {
  await openSite(page, "#status");
  await checkStatus(page, { ref: "PIR-999999", phone: app.retailer.phone });
  await expect(page.locator("#status [role=alert]")).toContainText("No registration found");
  await noDownloadUi(page);
  await checkStatus(page, { ref: app.retailer.ref, phone: app.distributor.phone });
  await expect(page.locator("#status [role=alert]")).toContainText("No registration found");
  await noDownloadUi(page);
  for (const a of [{ ref: "PIR-999999", phone: app.retailer.phone }, { ref: app.retailer.ref, phone: app.distributor.phone }, { ref: app.retailer.ref, phone: "9000000001" }]) {
    const r = await apiDownload(page.request, a);
    expect([r.status, r.body.code]).toEqual([404, "NOT_FOUND"]);
  }
});

test("approved with a generated Partner ID: confirmation card and the download works, for every partner type", async ({ page }) => {
  const errors = watchErrors(page);
  await openSite(page, "#status");
  for (const k of ["retailer", "distributor", "sd"] as const) {
    const a = app[k] as App & { partnerId: string };
    await checkStatus(page, a);
    const card = page.getByTestId("approved-card");
    await expect(card).toContainText(/registration approved/i);
    await expect(card.getByTestId("partner-id")).toHaveText(a.partnerId);
    await expect(card).toContainText("Your Partner ID");
    await expect(card).toContainText("Your partner account has been successfully approved.");
    await expect(card).toContainText(LABEL[a.type]);
    await expect(card).toContainText(a.ref);
    await expect(card.getByRole("heading", { name: /download pmr services app/i })).toBeVisible();
    const btn = card.getByRole("button", { name: "Download PMR SERVICES App" });
    await expect(btn).toBeVisible();
    // no installer link anywhere in the page before the click
    expect(await page.locator('a[href*="releases/download"], a[href*="__asset"], a[href$=".exe"]').count()).toBe(0);
    await card.getByTestId("turnstile-partner_download").click();
    const [dl] = await Promise.all([page.waitForEvent("download"), btn.click()]);
    expect(dl.suggestedFilename()).toBe("PMR-SERVICES-Setup-2.3.4-x64.exe");
    expect(dl.url()).toMatch(/\/__asset\/PMR-SERVICES-Setup-2\.3\.4-x64\.exe\?sig=[0-9a-f-]{36}&exp=\d+$/);
    expect(await dl.failure()).toBeNull();
  }
  expect(errors).toEqual([]);
});

test("download needs its own human check; a refused or reused token gets no link", async ({ page }) => {
  await openSite(page, "#status");
  await checkStatus(page, app.retailer);
  const card = page.getByTestId("approved-card");
  const btn = card.getByRole("button", { name: "Download PMR SERVICES App" });
  await btn.click();                                              // not verified yet
  await expect(card.getByRole("alert")).toContainText("I am human");
  await page.evaluate(() => { (window as unknown as { __turnstileMode: string }).__turnstileMode = "fail"; });
  await card.getByTestId("turnstile-partner_download").click();
  let downloads = 0; page.on("download", () => downloads++);
  await btn.click();
  await expect(card.getByRole("alert")).toContainText(/human check|try again/i);
  expect(downloads).toBe(0);
  // straight to the API: an invalid token, a token for another action, and a reused token
  const human = (r: { status: number; body: { code?: string } }) => [r.status, r.body.code];
  expect(human(await apiDownload(page.request, app.retailer, "e2e-fail.partner_download.x1"))).toEqual([400, "HUMAN_CHECK_FAILED"]);
  expect(human(await apiDownload(page.request, app.retailer, tok("partner_status")))).toEqual([400, "HUMAN_CHECK_FAILED"]);
  expect(human(await apiDownload(page.request, app.retailer, ""))).toEqual([400, "HUMAN_CHECK_FAILED"]);
  const once = tok("partner_download");
  expect((await apiDownload(page.request, app.retailer, once)).status).toBe(200);
  const again = await apiDownload(page.request, app.retailer, once);
  expect(human(again)).toEqual([400, "HUMAN_CHECK_FAILED"]);
  expect(JSON.stringify(again.body)).not.toContain("__asset");
});

test("links are short-lived and fresh each time; an expired link and a bare installer URL are refused", async ({ page }) => {
  await staging(page, { op: "installer_ttl", ms: 2000 });
  try {
    const a = await apiDownload(page.request, app.distributor);
    const b = await apiDownload(page.request, app.distributor);
    expect(a.status).toBe(200);
    expect(a.body.data.url).not.toBe(b.body.data.url);
    const left = Date.parse(a.body.data.expires_at) - Date.now();
    expect(left).toBeGreaterThan(0);
    expect(left).toBeLessThanOrEqual(2000);
    const fresh = await page.request.get(a.body.data.url, { ignoreHTTPSErrors: true });
    expect(fresh.status()).toBe(200);
    await page.waitForTimeout(2300);
    const expired = await page.request.get(a.body.data.url, { ignoreHTTPSErrors: true });
    expect(expired.status()).toBe(403);
    expect((await expired.body()).length).toBeLessThan(100);
    // the installer path without a signature it issued, or with a made-up / altered one
    const u = new URL(a.body.data.url);
    for (const bad of [`${u.origin}${u.pathname}`, `${u.origin}${u.pathname}?sig=00000000-0000-0000-0000-000000000000&exp=${Date.now() + 60000}`,
      `${u.origin}${u.pathname}?sig=${u.searchParams.get("sig")}&exp=${Date.now() + 600000}`]) {
      expect((await page.request.get(bad, { ignoreHTTPSErrors: true })).status(), bad).toBe(404);
    }
  } finally {
    await staging(page, { op: "installer_ttl", ms: 5 * 60_000 });
  }
});

test("approved card fits a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openSite(page, "#status");
  await checkStatus(page, app.sd);
  const card = page.getByTestId("approved-card");
  await expect(card).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const btn = card.getByRole("button", { name: "Download PMR SERVICES App" });
  await btn.scrollIntoViewIfNeeded();
  const box = (await btn.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await card.screenshot({ path: "test-results/screens/approved-card-mobile.png" });
  await page.setViewportSize({ width: 1366, height: 900 });
  await checkStatus(page, app.sd);
  await page.getByTestId("approved-card").screenshot({ path: "test-results/screens/approved-card-desktop.png" });
});
