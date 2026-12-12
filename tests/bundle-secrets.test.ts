/** Runs after `next build`: no server secret may end up in what the browser downloads. */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const roots = [".next/static", ".next/server/app"].filter(existsSync);
const files = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? files(join(d, f)) : [join(d, f)]));
const text = roots.flatMap(files).filter((f) => /\.(js|html|json|txt|rsc|body)$/.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");

describe.skipIf(!roots.length)("production bundle", () => {
  it.each([
    ["Supabase service_role JWT", /"role"\s*:\s*"service_role"|c2VydmljZV9yb2xl/],
    ["Supabase secret key", /sb_secret_[A-Za-z0-9_-]{10,}/],
    ["environment variable names of secrets", /TURNSTILE_SECRET_KEY|SUPABASE_SERVICE_ROLE_KEY|LICENSE_KEY_PEPPER|LICENSE_KEY_ENC_KEY/],
    ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ["database URL", /postgres(ql)?:\/\/[^"'\s]+:[^"'\s]+@/],
  ])("contains no %s", (_n, re) => expect(text).not.toMatch(re));
});
