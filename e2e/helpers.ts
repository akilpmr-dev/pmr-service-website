import { expect, type Page } from "@playwright/test";

export const STAGING = "https://127.0.0.1:54329";
export const TYPES = ["retailer", "distributor", "super_distributor"] as const;
export type T = (typeof TYPES)[number];
export const LABEL: Record<T, string> = { retailer: "Retailer", distributor: "Distributor", super_distributor: "Super Distributor" };
/** Approved registration amounts and what each payment is for. */
export const PRICE: Record<T, string> = { retailer: "₹199", distributor: "₹699", super_distributor: "₹999" };
export const PURPOSE: Record<T, string> = {
  retailer: "First 30-Day Software Licence Fee",
  distributor: "One-time Partner ID Fee",
  super_distributor: "One-time Partner ID Fee",
};
/** Each staging QR is a PNG of its own size (e2e/staging/server.ts), so the size proves WHICH QR is shown. */
export const QR_SIZE: Record<T, number> = { retailer: 201, distributor: 202, super_distributor: 203 };

/** Test-only control of the staging API (Admin Portal calls as the Super Admin). */
export async function staging(page: Page, body: Record<string, unknown>) {
  const r = await page.request.post(`${STAGING}/__e2e`, { data: body, ignoreHTTPSErrors: true });
  const j = await r.json();
  if (!j.ok) throw new Error(`staging ${body.op}: ${j.error}`);
  return j.data;
}

/**
 * Cloudflare's widget script cannot load from the test machine, so it is replaced by a stub with the same API
 * (render / reset / remove / getResponse). Clicking "Verify you are human" issues a single-use token for the widget's
 * action; with window.__turnstileMode = "fail" it issues a token the staging siteverify refuses. The SERVER decides.
 */
export async function stubTurnstile(page: Page) {
  await page.route("https://challenges.cloudflare.com/turnstile/v0/api.js*", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `(() => {
        const widgets = new Map(); let n = 0;
        window.turnstile = {
          render(el, opts) {
            const id = "w" + (++n);
            const b = document.createElement("button");
            b.type = "button"; b.textContent = "Verify you are human"; b.setAttribute("data-testid", "turnstile-" + opts.action);
            b.onclick = () => {
              const t = (window.__turnstileMode === "fail" ? "e2e-fail." : "e2e-pass.") + opts.action + "." + Math.random().toString(36).slice(2);
              widgets.get(id).token = t; b.textContent = "Verified"; opts.callback(t);
            };
            el.appendChild(b); widgets.set(id, { el: b, opts, token: undefined }); return id;
          },
          reset(id) { const w = widgets.get(id); if (w) { w.token = undefined; w.el.textContent = "Verify you are human"; } },
          remove(id) { const w = widgets.get(id); if (w) { w.el.remove(); widgets.delete(id); } },
          getResponse(id) { return widgets.get(id)?.token; },
        };
      })();`,
    }),
  );
}

/** Collects console errors and failed requests for a page (asserted empty at the end of tests). */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

export async function openSite(page: Page, hash = "") {
  await stubTurnstile(page);
  await page.goto("/" + hash);
  await expect(page.locator("#register")).toBeVisible();
}

/** The QR images currently in the registration section, with their real decoded sizes. */
export async function qrImages(page: Page) {
  return page.locator("#register img").evaluateAll((imgs) =>
    (imgs as HTMLImageElement[]).map((i) => ({ alt: i.alt, w: i.naturalWidth, complete: i.complete })),
  );
}

export const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
