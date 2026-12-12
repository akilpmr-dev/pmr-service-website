import { describe, expect, it } from "vitest";
import { formatInr, MAX_SCREENSHOT_BYTES, normalisePhone, normaliseUtr, validateForm, validateScreenshot } from "@/lib/validation";

const ok = { full_name: "Ravi Kumar", business_name: "Ravi e-Sevai", phone: "98765 43210", email: "ravi@example.in", district: "Madurai", address: "12, Main Road", utr: "412345678901" };

describe("mobile numbers (same rules as the server)", () => {
  it.each([["9876543210", "9876543210"], ["+91 98765-43210", "9876543210"], ["919876543210", "9876543210"], ["09876543210", "9876543210"], ["(987) 654-3210", "9876543210"]])("%s → %s", (a, b) => expect(normalisePhone(a)).toBe(b));
  it.each(["5876543210", "98765", "98765432101", "abcdefghij", ""])("rejects %s", (a) => expect(normalisePhone(a)).toBeNull());
});

describe("UTR", () => {
  it("upper-cases and removes spaces", () => expect(normaliseUtr(" ab12 cd34 ")).toBe("AB12CD34"));
  it.each(["AB1", "AB!12345", "X".repeat(31), ""])("rejects %s", (a) => expect(normaliseUtr(a)).toBeNull());
});

describe("form", () => {
  it("accepts a complete form", () => expect(validateForm(ok)).toEqual({}));
  it("requires every field", () => {
    const e = validateForm({ full_name: "", business_name: "", phone: "", email: "", district: "", address: "", utr: "" });
    expect(Object.keys(e).sort()).toEqual(["address", "business_name", "district", "email", "full_name", "phone", "utr"]);
  });
  it("checks e-mail, mobile, UTR and lengths", () => {
    const e = validateForm({ ...ok, email: "a@b", phone: "12345", utr: "x!", full_name: "R", address: "x".repeat(501) });
    expect(e.email).toMatch(/valid e-mail/);
    expect(e.phone).toMatch(/10-digit/);
    expect(e.utr).toMatch(/6–30/);
    expect(e.full_name).toMatch(/at least 2/);
    expect(e.address).toMatch(/at most 500/);
  });
});

describe("payment screenshot (checked by its own bytes, like the server)", () => {
  const file = (bytes: number[], size = bytes.length) => { const b = new Uint8Array(size); b.set(bytes); return new File([b], "x"); };
  it("accepts PNG and JPEG", async () => {
    expect(await validateScreenshot(file([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 100))).toBeNull();
    expect(await validateScreenshot(file([0xff, 0xd8, 0xff, 0xe0], 100))).toBeNull();
  });
  it("refuses other types, empty and > 5 MB files, and a missing file", async () => {
    expect(await validateScreenshot(file([0x47, 0x49, 0x46, 0x38], 100))).toMatch(/PNG or JPG/);
    expect(await validateScreenshot(new File([], "x"))).toMatch(/empty/);
    expect(await validateScreenshot(file([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], MAX_SCREENSHOT_BYTES + 1))).toMatch(/5 MB/);
    expect(await validateScreenshot(null)).toMatch(/Upload/);
  });
});

it("formats rupees", () => { expect(formatInr(199)).toBe("₹199"); expect(formatInr(999)).toBe("₹999"); });
