// deno-lint-ignore-file require-await
// STAGING for browser tests (test data only, 127.0.0.1 only, nothing leaves this machine).
//
// Runs the REAL partner-id Edge Function handler and the REAL platform handler (create_login) from the backend
// repository, on the REAL database migrations (PostgreSQL 17 in-process via PGlite, through the backend's own
// test harness). Only the Supabase platform pieces are stand-ins: Storage (in memory, signed links expire), Auth
// tokens, and Cloudflare's siteverify (see `turnstile` below).
//
//   PMR_PLATFORM_DIR=/path/to/pmr-esevai-platform deno run -A e2e/staging/server.ts
//   env: PORT (default 54329), WEBSITE_ORIGIN (default http://localhost:3100), REGISTRATION_OPEN ("true" = open)
//
// Test-only control endpoint POST /__e2e { op } runs the Admin Portal's own calls as the Super Admin:
//   open {open}          – flip the PARTNER_REGISTRATION_OPEN switch (two handlers, one per setting)
//   list                 – sa_list_partner_id_payments (Admin Portal → Partner ID Payments)
//   approve {reference}  – the portal's approve sequence: licence_prepare (Retailer) → sa_approve_partner_id_payment
//                          → existing create_login → sa_finish_partner_id_payment
//   reject {reference, reason} – sa_decline_partner_id_payment (portal "Reject payment")
//   qr_remove / qr_upload {type} – Admin Portal "remove QR" / "upload QR" for one type
//   set_state {reference, status, partner_code} – TEST FIXTURE ONLY: put a registration into a state the portal can't
//                          easily produce (e.g. completed without a Partner ID) to prove the download is refused
//   reset_rate           – clear the hourly rate-limit counters (browser tests all come from one address)
//   installer_ttl {ms}   – lifetime of the installer links (expired-link test)
//
// App download (approved partners): the REAL app_download action, with a stand-in for the private GitHub asset host.
// /__asset/<file>?sig=…&exp=… serves a small fake installer only with a signature it issued and before expiry.
const dir = Deno.env.get('PMR_PLATFORM_DIR');
if (!dir) throw new Error('Set PMR_PLATFORM_DIR to the pmr-esevai-platform checkout');
const base = new URL(dir.replace(/\/?$/, '/'), 'file:///');
const imp = (p: string) => import(new URL(p, base).href);
const { createPartnerIdHandler } = await imp('supabase/functions/partner-id/handler.ts');
const { createPlatformHandler } = await imp('supabase/functions/platform/handler.ts');
const { importKeyEncryptionKey } = await imp('supabase/functions/_shared/licensing.ts');
const { addAuthUser, asRole, createTestDb, pgDb, testAuth, TEST_PEPPER } = await imp('supabase/tests/harness.ts');

const PORT = Number(Deno.env.get('PORT') || 54329);
const WEBSITE_ORIGIN = Deno.env.get('WEBSITE_ORIGIN') || 'http://localhost:3100';
let open = Deno.env.get('REGISTRATION_OPEN') === 'true';
// HTTPS with a throw-away self-signed certificate (the website only accepts an HTTPS API in a production build)
const CERT = Deno.env.get('STAGING_CERT'), KEY = Deno.env.get('STAGING_KEY');
const baseUrl = `${CERT ? 'https' : 'http'}://127.0.0.1:${PORT}`;

const { pg } = await createTestDb({ paymentProof: true });
const db = pgDb(pg);
type U = { id: string; email: string; aal?: 'aal1' | 'aal2' };
const tokens = new Map<string, U>();
const auth = testAuth(tokens);
const keyEncKey = await importKeyEncryptionKey(btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))));

// ---- Storage stand-in: private buckets, short-lived signed links (like Supabase Storage)
const stored = new Map<string, { bytes: Uint8Array; type: string }>();
const signed = new Map<string, { key: string; until: number }>();
const files = {
  async upload(b: string, p: string, bytes: Uint8Array, type: string) { stored.set(b + '/' + p, { bytes, type }); },
  async remove(b: string, ps: string[]) { for (const p of ps) stored.delete(b + '/' + p); },
  async signedUrl(b: string, p: string, s: number) {
    if (!stored.has(b + '/' + p)) throw new Error('storage: object not found');
    const t = crypto.randomUUID(); signed.set(t, { key: b + '/' + p, until: Date.now() + s * 1000 });
    return `${baseUrl}/__files/${t}?token=${t}`;
  },
};

// ---- Cloudflare siteverify stand-in. The browser tests replace Cloudflare's widget script with a stub that issues
// "e2e-pass.<action>.<random>" (or "e2e-fail…" for the failure tests). Like Cloudflare, a token is single-use and
// carries the action it was issued for; the handler itself checks action + hostname, unchanged.
const used = new Set<string>();
const turnstile = async (token: string) => {
  const m = /^e2e-pass\.([a-z_]+)\.[a-z0-9-]+$/.exec(token);
  if (!m || used.has(token)) return { success: false, 'error-codes': [used.has(token) ? 'timeout-or-duplicate' : 'invalid-input-response'] };
  used.add(token);
  return { success: true, hostname: new URL(WEBSITE_ORIGIN).hostname, action: m[1] };
};

const authAdmin = {
  async createUser(e: string) { try { const u = await addAuthUser(pg, e); return { id: u.id }; } catch { return { error: 'A user with this email address has already been registered' }; } },
  async setBanned() { return {}; },
  async deleteUser(id: string) { await pg.query('delete from auth.users where id = $1', [id]); return {}; },
  async deleteFactors() { return {}; },
};
// ---- private installer stand-in (GitHub private release asset → short-lived signed link)
const issued = new Map<string, number>();     // signature → expiry
let installerTtl = 5 * 60_000;
const INSTALLER = new TextEncoder().encode('MZ fake PMR SERVICES installer for browser tests');
const installer = {
  async link(version: string) {
    const sig = crypto.randomUUID(), exp = Date.now() + installerTtl; issued.set(sig, exp);
    const file = `PMR-SERVICES-Setup-${version}-x64.exe`;
    return { url: `${baseUrl}/__asset/${file}?sig=${sig}&exp=${exp}`, expires_at: new Date(exp).toISOString(), file_name: file };
  },
};
const deps = { installer, db, auth, files, turnstile, pepper: TEST_PEPPER, keyEncKey, websiteOrigins: [WEBSITE_ORIGIN], adminOrigins: [], turnstileHostnames: [new URL(WEBSITE_ORIGIN).hostname] };
const handlers = { true: createPartnerIdHandler({ ...deps, registrationOpen: true }), false: createPartnerIdHandler({ ...deps, registrationOpen: false }) };
const platform = createPlatformHandler({ db, auth, pepper: TEST_PEPPER, allowedOrigins: [], authAdmin, keyEncKey, files });

// ---- fixtures: Super Admin (fully signed in), plan pricing as approved (Retailer 199 / Distributor 149 / SD 99 per 30 days)
const sa = await addAuthUser(pg, 'owner@pmr.test', 'super_admin');
const SA = 'staging-sa-token'; tokens.set(SA, { ...sa, aal: 'aal2' });
async function as(fn: string, args: Record<string, unknown> = {}) {
  const k = Object.keys(args);
  const params = k.map((x) => (args[x] !== null && typeof args[x] === 'object' ? JSON.stringify(args[x]) : args[x]));
  return (await asRole(pg, 'authenticated', `select public.${fn}(${k.map((x, i) => `${x} => $${i + 1}`).join(', ')}) as r`, params, sa.id))[0].r;
}
await as('sa_set_settings', { p: { wallet_min_recharge: 100, wallet_max_recharge: 50000, wallet_max_balance_sd: 90000, wallet_max_balance_distributor: 90000, fee_flat: 0, fee_percent: 0, upi_id: 'pmr@okaxis', upi_payee_name: 'PMR SERVICES' } });
await as('sa_set_plan_pricing', { p_type: 'monthly', p: { is_active: true, device_limit: 1, pmr_base_price: 79, sd_purchase_price: 99, distributor_price_min: 149, distributor_price_max: 149,
  retailer_price_min: 199, retailer_price_max: 199, direct_distributor_price: 149, direct_retailer_price: 199, sd_commission_percent: 0 } });

// One QR per partner type, each a real PNG with its OWN size so a browser test can tell exactly which QR it shows.
const QR_SIZE: Record<string, number> = { retailer: 201, distributor: 202, super_distributor: 203 };
async function png(n: number, rgb: [number, number, number]) {
  const row = new Uint8Array(1 + n * 3); for (let x = 0; x < n; x++) row.set(rgb, 1 + x * 3);
  const raw = new Uint8Array(row.length * n); for (let y = 0; y < n; y++) raw.set(row, y * row.length);
  const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const crcT = Array.from({ length: 256 }, (_, k) => { let c = k; for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t: string, d: Uint8Array) => { const o = new Uint8Array(12 + d.length), v = new DataView(o.buffer); v.setUint32(0, d.length); o.set(new TextEncoder().encode(t), 4); o.set(d, 8); v.setUint32(8 + d.length, crc(o.subarray(4, 8 + d.length))); return o; };
  const ih = new Uint8Array(13); const v = new DataView(ih.buffer); v.setUint32(0, n); v.setUint32(4, n); ih.set([8, 2, 0, 0, 0], 8);
  const parts = [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', z), chunk('IEND', new Uint8Array())];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const COLORS: Record<string, [number, number, number]> = { retailer: [220, 40, 40], distributor: [40, 160, 60], super_distributor: [40, 70, 220] };
const call = (h: (r: Request) => Promise<Response>, body: Record<string, unknown>, upload = false) =>
  h(new Request('http://staging/functions/v1/partner-id', { method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + SA, ...(upload ? { 'x-pmr-upload': '1' } : {}) } })).then(async (r) => ({ status: r.status, body: await r.json() }));
for (const t of Object.keys(QR_SIZE)) {
  const r = await call(handlers.true, { action: 'qr_upload', partner_type: t, file_b64: b64(await png(QR_SIZE[t], COLORS[t])) }, true);
  if (r.status !== 200) throw new Error('qr_upload ' + t + ': ' + JSON.stringify(r.body));
}

// one published desktop release (as the Super Admin publishes it in the Admin Portal)
{
  const rel = await asRole(pg, 'authenticated', `select public.sa_save_release(p_id => null, p => $1::jsonb) as r`, [JSON.stringify({ version: '2.3.4', title: 'Staging', notes: 'Staging',
    update_type: 'optional', sha256: 'c'.repeat(64), installer_url: 'https://github.com/pmr-services/pmr-services-releases/releases/download/v2.3.4/PMR-SERVICES-Setup-2.3.4-x64.exe' })], sa.id, 'aal2');
  await asRole(pg, 'authenticated', `select public.sa_publish_release(p_id => $1) as r`, [rel[0].r.id], sa.id, 'aal2');
}

async function idOf(reference: string) {
  const r = await pg.query<{ id: string; partner_type: string }>('select id, partner_type from public.partner_id_payments where reference = $1', [reference]);
  if (!r.rows[0]) throw new Error('no payment ' + reference); return r.rows[0];
}
// deno-lint-ignore no-explicit-any
async function control(b: Record<string, any>) {
  switch (b.op) {
    case 'open': open = b.open === true; return { open };
    case 'list': return await as('sa_list_partner_id_payments', { p: { partner_type: null, status: null, q: null } });
    case 'approve': {   // exactly the Admin Portal's sequence (web/js/partner-id.js)
      const { id, partner_type } = await idOf(b.reference);
      if (partner_type === 'retailer') { const p = await call(handlers[String(open) as 'true'], { action: 'licence_prepare', id }); if (p.status !== 200) throw new Error(JSON.stringify(p.body)); }
      const a = await as('sa_approve_partner_id_payment', { p_id: id, p: { payment_verified: true } });
      const L = await platform(new Request('http://staging', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + SA },
        body: JSON.stringify({ action: 'create_login', entity: a.partner_type, id: a.account_id, email: a.email, password: 'Tmp' + crypto.randomUUID().replace(/-/g, '').slice(0, 11) + '7' }) }));
      if (L.status !== 200) throw new Error('create_login: ' + await L.text());
      const f = await as('sa_finish_partner_id_payment', { p_id: id });
      return { status: f.status, partner_code: a.partner_code };
    }
    case 'reject': { const { id } = await idOf(b.reference); return await as('sa_decline_partner_id_payment', { p_id: id, p: { note: b.reason, payment_received: false } }); }
    case 'qr_remove': return (await call(handlers.true, { action: 'qr_remove', partner_type: b.type })).body;
    case 'qr_upload': return (await call(handlers.true, { action: 'qr_upload', partner_type: b.type, file_b64: b64(await png(QR_SIZE[b.type], COLORS[b.type])) }, true)).body;
    case 'set_state': {
      await pg.exec('set session_replication_role = replica');
      try {
        await pg.query(`update public.partner_id_payments set status = $2, partner_code = $3,
          account_id = case when $2 in ('approved','completed') then coalesce(account_id, gen_random_uuid()) end,
          login_user_id = case when $2 = 'completed' then coalesce(login_user_id, gen_random_uuid()) end,
          completed_at = case when $2 = 'completed' then coalesce(completed_at, now()) end where reference = $1`, [b.reference, b.status, b.partner_code ?? null]);
      } finally { await pg.exec('set session_replication_role = origin'); }
      return { ok: true };
    }
    case 'reset_rate': await pg.exec('delete from public.partner_id_public_hits'); return { ok: true };   // test-only: fresh hourly limits
    case 'installer_ttl': installerTtl = Number(b.ms); return { ttl: installerTtl };
    default: throw new Error('unknown op');
  }
}

Deno.serve({ hostname: '127.0.0.1', port: PORT, ...(CERT && KEY ? { cert: Deno.readTextFileSync(CERT), key: Deno.readTextFileSync(KEY) } : {}), onListen: () => console.log(JSON.stringify({ ready: true, url: baseUrl, open })) }, async (req) => {
  const url = new URL(req.url);
  if (url.pathname.startsWith('/__files/')) {
    const s = signed.get(url.pathname.slice(9)); const f = s && s.until > Date.now() ? stored.get(s.key) : undefined;
    return f ? new Response(f.bytes, { headers: { 'content-type': f.type, 'cache-control': 'no-store' } }) : new Response('expired', { status: 400 });
  }
  if (url.pathname.startsWith('/__asset/')) {   // private asset host: signed + unexpired only
    const sig = url.searchParams.get('sig') ?? '', exp = issued.get(sig);
    if (exp === undefined || String(exp) !== url.searchParams.get('exp')) return new Response('Not Found', { status: 404 });
    if (Date.now() > exp) return new Response('Request has expired', { status: 403 });
    return new Response(INSTALLER, { headers: { 'content-type': 'application/octet-stream', 'content-disposition': `attachment; filename="${url.pathname.slice(9)}"`, 'cache-control': 'no-store' } });
  }
  if (url.pathname === '/functions/v1/partner-id') return handlers[String(open) as 'true' | 'false'](req);
  if (url.pathname === '/__e2e' && req.method === 'POST') {
    try { return Response.json({ ok: true, data: await control(await req.json()) }); } catch (e) { return Response.json({ ok: false, error: (e as Error).message }, { status: 500 }); }
  }
  return new Response('not found', { status: 404 });
});
