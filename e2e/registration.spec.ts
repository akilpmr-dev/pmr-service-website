/**
 * Partner ID registration, end to end, against the staging API (real partner-id handler + real migrations).
 * Order matters (serial): closed state → open state → submissions → Admin Portal decisions → status checks.
 */
import { expect, test, type Page } from "@playwright/test";
import { LABEL, openSite, PNG_1PX, PRICE, PURPOSE, QR_SIZE, qrImages, staging, TYPES, watchErrors, type T } from "./helpers";

test.describe.configure({ mode: "serial" });

const radio = (page: Page, t: T) => page.locator("#register").getByRole("radio", { name: new RegExp(`^${LABEL[t]}`) });
let utrN = Date.now() % 1_000_000;
const newUtr = () => `E2EUTR${++utrN}`;
let phoneN = 9_400_000_000;
const newPhone = () => String(++phoneN);

async function fill(page: Page, v: { phone: string; utr: string; name?: string }) {
  await page.fill("#reg-full_name", v.name ?? "Test Applicant");
  await page.fill("#reg-business_name", `Test e-Sevai Centre ${v.utr}`);
  await page.fill("#reg-phone", v.phone);
  await page.fill("#reg-email", `applicant.${v.utr.toLowerCase()}@example.test`);
  await page.fill("#reg-district", "Madurai");
  await page.fill("#reg-address", "12, Main Road, Madurai 625001");
  await page.fill("#reg-utr", v.utr);
  await page.setInputFiles("#reg-screenshot", { name: "payment.png", mimeType: "image/png", buffer: PNG_1PX });
}

async function submit(page: Page, t: T, v: { phone: string; utr: string; name?: string }) {
  await radio(page, t).click();
  await expect(page.locator("#reg-full_name")).toBeVisible();
  await fill(page, v);
  await page.getByTestId("turnstile-partner_registration").click();
  await page.getByRole("button", { name: "Submit for verification" }).click();
}

async function reference(page: Page) {
  const popup = page.getByRole("dialog");
  await expect(popup).toBeVisible();
  const ref = (await page.locator("#register [role=status] .font-mono").first().innerText()).trim();
  expect(ref).toMatch(/^PIR-\d{6}$/);
  await popup.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "Start another registration" }).click();
  return ref;
}

async function checkStatus(page: Page, ref: string, phone: string) {
  const s = page.locator("#status");
  await s.locator("#st-reference").fill(ref);
  await s.locator("#st-phone").fill(phone);
  await s.getByTestId("turnstile-partner_status").click();
  await s.getByRole("button", { name: "Check status" }).click();
}

test("closed: clear notice, prices shown, no QR, no form, no payment encouraged", async ({ page }) => {
  await staging(page, { op: "open", open: false });
  const errors = watchErrors(page);
  await openSite(page, "#register");
  await expect(page.getByTestId("registration-closed")).toContainText("registration is closed right now");
  await expect(page.getByTestId("registration-closed")).toContainText("don't make any payment");
  for (const t of TYPES) {
    await radio(page, t).click();
    await expect(page.getByTestId("payment-closed")).toContainText(PRICE[t]);
    await expect(page.getByTestId("payment-purpose")).toHaveText(`${LABEL[t]}: ${PURPOSE[t]}`);
    expect(await qrImages(page)).toEqual([]);
    await expect(page.locator("#register form")).toHaveCount(0);
    await expect(page.locator("#register")).not.toContainText("Scan this QR");
  }
  // status checks still work while closed (a reference that does not exist)
  await checkStatus(page, "PIR-999999", "9876543210");
  await expect(page.locator("#status [role=alert]")).toContainText("No registration found");
  expect(errors.filter((e) => !/status of 404/.test(e))).toEqual([]);
});

test("open: each partner type shows only its own QR, with its own amount and purpose", async ({ page }) => {
  await staging(page, { op: "open", open: true });
  const errors = watchErrors(page);
  await openSite(page, "#register");
  await expect(page.getByTestId("registration-closed")).toHaveCount(0);
  // every order of switching, including back and forth
  for (const t of [...TYPES, "retailer", "super_distributor", "distributor"] as T[]) {
    await radio(page, t).click();
    await expect(radio(page, t)).toHaveAttribute("aria-checked", "true");
    const img = page.locator("#register img");
    await expect(img).toHaveCount(1);
    await expect(img).toHaveAttribute("alt", `UPI payment QR for ${LABEL[t]}`);
    await expect.poll(async () => (await qrImages(page))[0]?.w).toBe(QR_SIZE[t]);
    await expect(page.getByTestId("payment-purpose")).toHaveText(`${LABEL[t]}: ${PURPOSE[t]}`);
    await expect(page.locator("#register")).toContainText(`pay exactly ${PRICE[t]}`);
    await expect(page.locator("#register form")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("form validation: required fields, mobile, e-mail, UTR, screenshot type/size, human check", async ({ page }) => {
  await openSite(page, "#register");
  await radio(page, "retailer").click();
  await page.getByRole("button", { name: "Submit for verification" }).click();
  const form = page.locator("#register form");
  for (const m of ["Full name is required.", "Business / shop name is required.", "Mobile number is required.", "E-mail is required.",
    "District is required.", "Address is required.", "UTR / transaction reference is required.", "Upload a screenshot of your payment.",
    'Please complete the "I am human" check.']) await expect(form).toContainText(m);
  await page.fill("#reg-phone", "12345");
  await page.fill("#reg-email", "not-an-email");
  await page.fill("#reg-utr", "AB!");
  await page.setInputFiles("#reg-screenshot", { name: "x.gif", mimeType: "image/gif", buffer: Buffer.from("GIF89a-not-allowed") });
  await expect(form).toContainText("Only PNG or JPG screenshots are accepted.");
  await page.setInputFiles("#reg-screenshot", { name: "big.png", mimeType: "image/png", buffer: Buffer.concat([PNG_1PX, Buffer.alloc(5 * 1024 * 1024)]) });
  await expect(form).toContainText("The screenshot must be 5 MB or smaller.");
  await page.getByRole("button", { name: "Submit for verification" }).click();
  await expect(form).toContainText("Enter a valid 10-digit Indian mobile number.");
  await expect(form).toContainText("Enter a valid e-mail address.");
  await expect(form).toContainText("6–30 letters or digits");
  expect((await staging(page, { op: "list" })).length ?? 0).toBe(0);
});

test("Turnstile is enforced by the SERVER: a refused token creates nothing", async ({ page }) => {
  await openSite(page, "#register");
  await page.evaluate(() => ((window as unknown as { __turnstileMode: string }).__turnstileMode = "fail"));
  await submit(page, "retailer", { phone: newPhone(), utr: newUtr() });
  await expect(page.locator("#register form")).toContainText('"I am human" check failed');
  expect(await staging(page, { op: "list" })).toEqual([]);
});

const made: Record<string, { ref: string; phone: string; utr: string; type: T }> = {};

test("successful submissions for all three types: reference number, success popup, listed in Admin Portal", async ({ page }) => {
  await openSite(page, "#register");
  for (const t of TYPES) {
    const v = { phone: newPhone(), utr: newUtr(), name: `Applicant ${LABEL[t]}` };
    await submit(page, t, v);
    await expect(page.locator("#register [role=status]")).toContainText(`payment of ${PRICE[t]} (${PURPOSE[t]})`);
    made[t] = { ...v, type: t, ref: await reference(page) };
  }
  const extra = { phone: newPhone(), utr: newUtr(), name: "Applicant To Reject" };
  await submit(page, "distributor", extra);
  made.reject = { ...extra, type: "distributor", ref: await reference(page) };

  const list = (await staging(page, { op: "list" })) as { reference: string; status: string; amount: number; partner_type: string; utr: string }[];
  for (const m of Object.values(made)) {
    const row = list.find((r) => r.reference === m.ref);
    expect(row, m.ref).toBeTruthy();
    expect([row!.status, row!.partner_type, Number(row!.amount), row!.utr]).toEqual(["pending", m.type, Number(PRICE[m.type].slice(1)), m.utr]);
  }
});

test("duplicate UTR is refused and creates nothing", async ({ page }) => {
  await openSite(page, "#register");
  const before = (await staging(page, { op: "list" })).length;
  await submit(page, "distributor", { phone: newPhone(), utr: made.retailer.utr });
  await expect(page.locator("#reg-utr-error")).toBeVisible();
  expect((await staging(page, { op: "list" })).length).toBe(before);
});

test("status: pending; another mobile number sees nothing; approval generates the Partner ID; rejection shows the reason", async ({ page }) => {
  await openSite(page, "#status");
  await checkStatus(page, made.retailer.ref, made.retailer.phone);
  await expect(page.locator("#status [role=status]")).toContainText("Pending Verification");
  await expect(page.getByRole("button", { name: /download pmr services app/i })).toHaveCount(0);

  // someone else's reference with a different mobile number: nothing is revealed
  await checkStatus(page, made.retailer.ref, made.distributor.phone);
  await expect(page.locator("#status [role=alert]")).toContainText("No registration found");
  await expect(page.locator("#status")).not.toContainText("Applicant Retailer");

  for (const t of TYPES) {
    const a = await staging(page, { op: "approve", reference: made[t].ref });
    expect(a.status).toBe("completed");
    expect(a.partner_code).toMatch(/^[A-Z]{2,5}-\d{4,6}$/);
    await checkStatus(page, made[t].ref, made[t].phone);
    const card = page.getByTestId("approved-card");
    await expect(card).toContainText(/registration approved/i);
    await expect(card.getByTestId("partner-id")).toHaveText(a.partner_code);
    await expect(card).toContainText(LABEL[t]);
  }

  await staging(page, { op: "reject", reference: made.reject.ref, reason: "UTR not found in the bank statement" });
  await checkStatus(page, made.reject.ref, made.reject.phone);
  await expect(page.locator("#status [role=status]")).toContainText("Rejected");
  await expect(page.locator("#status [role=status]")).toContainText("UTR not found in the bank statement");
});

test("a QR removed in the Admin Portal: that type shows no QR and no form; others are unaffected", async ({ page }) => {
  await staging(page, { op: "qr_remove", type: "distributor" });
  try {
    await openSite(page, "#register");
    await radio(page, "distributor").click();
    await expect(page.locator("#register")).toContainText("Payment QR not available");
    expect(await qrImages(page)).toEqual([]);
    await expect(page.locator("#register form")).toHaveCount(0);
    await radio(page, "super_distributor").click();
    await expect.poll(async () => (await qrImages(page))[0]?.w).toBe(QR_SIZE.super_distributor);
  } finally {
    await staging(page, { op: "qr_upload", type: "distributor" });
  }
});

test("registration closed while the page is open: submission refused, page switches to the closed notice", async ({ page }) => {
  await staging(page, { op: "open", open: true });
  await openSite(page, "#register");
  await radio(page, "retailer").click();
  await fill(page, { phone: newPhone(), utr: newUtr() });
  await page.getByTestId("turnstile-partner_registration").click();
  const before = (await staging(page, { op: "list" })).length;
  await staging(page, { op: "open", open: false });
  await page.getByRole("button", { name: "Submit for verification" }).click();
  await expect(page.getByTestId("registration-closed")).toBeVisible();
  expect(await qrImages(page)).toEqual([]);
  expect((await staging(page, { op: "list" })).length).toBe(before);
});
