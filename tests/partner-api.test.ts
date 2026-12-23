import { afterEach, describe, expect, it, vi } from "vitest";

const API = "https://example.supabase.co/functions/v1/partner-id";
async function load(env: Record<string, string> = {}) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_PARTNER_API_URL", API);
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return { api: await import("@/lib/partner-api"), cfg: await import("@/config/integration") };
}
const reply = (status: number, body: unknown) => vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("prices and QR links", () => {
  it("each type reads ONLY its own QR; never another type's; non-HTTPS or broken links are dropped", async () => {
    const { api } = await load();
    vi.stubGlobal("fetch", reply(200, { ok: true, data: {
      retailer: { price: 199, qr_url: "https://x.supabase.co/storage/v1/object/sign/upi-payment-qr/partner-qr/retailer/a.png?token=t" },
      distributor: { price: 699, qr_url: null },
      super_distributor: { price: "999", qr_url: "http://insecure.example/qr.png" },
      wallet: { qr_url: "https://x/wallet-recharge-qr.png" }, currency: "INR" } }));
    const p = await api.fetchPrices();
    expect(p.retailer).toEqual({ price: 199, qr_url: expect.stringContaining("partner-qr/retailer/") });
    expect(p.distributor).toEqual({ price: 699, qr_url: null });
    expect(p.super_distributor).toEqual({ price: 999, qr_url: null });
    expect(JSON.stringify(p)).not.toContain("wallet");
  });
  it("missing or invalid prices become null (shown as unavailable, never a guessed amount)", async () => {
    const { api } = await load();
    vi.stubGlobal("fetch", reply(200, { ok: true, data: { retailer: { price: -1 }, distributor: { price: "abc" } } }));
    const p = await api.fetchPrices();
    expect([p.retailer.price, p.distributor.price, p.super_distributor.price]).toEqual([null, null, null]);
  });
  it("registration switch: closed when every QR is null, open when any type has one", async () => {
    const { api } = await load();
    const all = (q: string | null) => ({ currency: "INR", retailer: { price: 199, qr_url: q }, distributor: { price: 699, qr_url: null }, super_distributor: { price: 999, qr_url: null } });
    expect(api.registrationOpenFromPrices(null)).toBe(false);
    expect(api.registrationOpenFromPrices(all(null))).toBe(false);
    expect(api.registrationOpenFromPrices(all("https://x/q.png"))).toBe(true);
  });
});

describe("requests", () => {
  it("submit_payment never sends an amount; status sends only reference + mobile + token", async () => {
    const { api } = await load();
    const f = reply(200, { ok: true, data: { reference: "PIR-000001", partner_type: "retailer", amount: 199, status: "pending" } });
    vi.stubGlobal("fetch", f);
    await api.submitPayment({ partner_type: "retailer", full_name: "A", business_name: "B", phone: "9876543210", email: "a@b.in", district: "D", address: "Addr 1", utr: "UTR123456", file_b64: "AAAA", turnstile_token: "t" });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe(API);
    expect(init.credentials).toBe("omit");
    expect(init.headers["x-pmr-upload"]).toBe("1");
    const body = JSON.parse(init.body);
    expect(body.action).toBe("submit_payment");
    expect(body).not.toHaveProperty("amount");
    f.mockResolvedValue(new Response(JSON.stringify({ ok: true, data: {} }), { status: 200 }));
    await api.checkStatus({ reference: "PIR-000001", phone: "9876543210", turnstile_token: "s" });
    expect(Object.keys(JSON.parse(f.mock.calls[1][1].body)).sort()).toEqual(["action", "phone", "reference", "turnstile_token"]);
  });
  it("server errors keep their code; visitor messages are friendly", async () => {
    const { api } = await load();
    vi.stubGlobal("fetch", reply(400, { ok: false, code: "DUPLICATE_UTR", message: "This UTR has already been used." }));
    const e = await api.submitPayment({} as never).catch((x) => x);
    expect([e.code, api.describeError(e)]).toEqual(["DUPLICATE_UTR", "This UTR has already been used."]);
    expect(api.describeError(new api.PartnerApiError(503, "REGISTRATION_CLOSED", "x"))).toMatch(/closed right now.*don't make any payment/);
    expect(api.describeError(new api.PartnerApiError(503, "HUMAN_CHECK_UNAVAILABLE", "x"))).toMatch(/security check/);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    expect((await api.fetchPrices().catch((x) => x)).code).toBe("NETWORK");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 502 })));
    expect((await api.fetchPrices().catch((x) => x)).code).toBe("BAD_RESPONSE");
  });
});

describe("configuration", () => {
  it("HTTPS only in production; credentials in the URL are refused", async () => {
    const { cfg } = await load();
    expect(cfg.secureApiUrl("https://a.supabase.co/functions/v1/partner-id", true)).toMatch(/^https:/);
    expect(cfg.secureApiUrl("http://a.supabase.co/x", true)).toBe("");
    expect(cfg.secureApiUrl("http://localhost:54321/x", true)).toBe("");
    expect(cfg.secureApiUrl("http://localhost:54321/x", false)).toMatch(/^http:\/\/localhost/);
    expect(cfg.secureApiUrl("https://user:pw@a.co/x", true)).toBe("");
    expect(cfg.secureApiUrl("not a url", true)).toBe("");
  });
  it("new registrations need the website switch set to exactly \"true\"; status checks do not", async () => {
    let { cfg } = await load({ NEXT_PUBLIC_REGISTRATION_ENABLED: "false" });
    expect([cfg.onlineRegistrationReady(), cfg.statusCheckReady()]).toEqual([false, true]);
    ({ cfg } = await load({ NEXT_PUBLIC_REGISTRATION_ENABLED: "TRUE" }));
    expect(cfg.onlineRegistrationReady()).toBe(false);
    ({ cfg } = await load({ NEXT_PUBLIC_REGISTRATION_ENABLED: "true" }));
    expect(cfg.onlineRegistrationReady()).toBe(true);
    ({ cfg } = await load({ NEXT_PUBLIC_REGISTRATION_ENABLED: "true", NEXT_PUBLIC_TURNSTILE_SITE_KEY: "" }));
    expect([cfg.onlineRegistrationReady(), cfg.statusCheckReady()]).toEqual([false, false]);
  });
});

describe("approved-partner app download", () => {
  const input = { reference: "PIR-000042", phone: "9876543210", turnstile_token: "tok" };
  it("sends ONLY reference, mobile and the Turnstile token: no approval flag from the browser", async () => {
    const { api } = await load();
    const f = reply(200, { ok: true, data: { url: "https://release-assets.githubusercontent.com/x?se=2026", expires_at: "2026-12-23T12:05:00Z", version: "2.3.4", file_name: "PMR-SERVICES-Setup-2.3.4-x64.exe" } });
    vi.stubGlobal("fetch", f);
    const d = await api.requestAppDownload(input);
    expect(d.url).toMatch(/^https:\/\//);
    const [, init] = f.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({ action: "app_download", turnstile_token: "tok", reference: "PIR-000042", phone: "9876543210" });
  });
  it("refusals keep their server code and get a clear message; nothing is downloaded", async () => {
    const { api } = await load();
    for (const [status, code, text] of [[403, "DOWNLOAD_NOT_ALLOWED", /only after your registration is approved/], [503, "DOWNLOAD_UNAVAILABLE", /not available right now/], [404, "NOT_FOUND", /No registration found/]] as const) {
      vi.stubGlobal("fetch", reply(status, { ok: false, code, message: code === "NOT_FOUND" ? "No registration found for this reference number and mobile number." : "x" }));
      const e = await api.requestAppDownload(input).catch((x) => x);
      expect(e).toBeInstanceOf(api.PartnerApiError);
      expect(e.code).toBe(code);
      expect(api.describeError(e)).toMatch(text);
    }
  });
  it("a reply without a valid HTTPS link is refused", async () => {
    const { api } = await load();
    for (const url of ["http://x/a.exe", "javascript:alert(1)", "", null, "not a url"]) {
      vi.stubGlobal("fetch", reply(200, { ok: true, data: { url, expires_at: "x", version: "2.3.4", file_name: "a" } }));
      await expect(api.requestAppDownload(input)).rejects.toMatchObject({ code: "BAD_RESPONSE" });
    }
  });
});
