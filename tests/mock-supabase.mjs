// Test double for Supabase's HTTP API. The database, constraints, triggers and RLS are real (PGlite).
// Auth and Storage are minimal stand-ins. Never deploy this.
import http from "node:http";
import crypto from "node:crypto";
import { createDb } from "./db.mjs";

const PORT = Number(process.env.MOCK_PORT ?? 54399);
const SECRET = crypto.randomBytes(32);
const db = await createDb();
const mail = [], refresh = new Map(), tokens = new Map(), files = new Map(), signed = new Map();
const b64 = (o) => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
const sign = (s) => crypto.createHmac("sha256", SECRET).update(s).digest("base64url");
const jwt = (sub, email) => { const h = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub, email, role: "authenticated", aud: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 })}`; return `${h}.${sign(h)}`; };
const subOf = (req) => { const t = (req.headers.authorization ?? "").replace("Bearer ", "").split("."); return t.length === 3 && sign(`${t[0]}.${t[1]}`) === t[2] ? JSON.parse(Buffer.from(t[1], "base64url")).sub : null; };
const user = async (id) => (await db.query("select * from auth.users where id = $1", [id])).rows[0];
const pub = (u) => ({ id: u.id, aud: "authenticated", role: "authenticated", email: u.email, user_metadata: u.raw_user_meta_data, app_metadata: {}, created_at: u.created_at });
const session = (u) => { const r = crypto.randomUUID(); refresh.set(r, u.id); return { access_token: jwt(u.id, u.email), token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: r, user: pub(u) }; };
const as = (sub, fn) => db.transaction(async (tx) => {
  await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [sub ?? ""]);
  await tx.exec(`set local role ${sub ? "authenticated" : "anon"}`);
  return fn(tx);
});
const lit = (v) => `'${String(v).replaceAll("'", "''")}'`;
const id = (s) => { if (!/^[a-z_]+$/.test(s)) throw new Error("bad identifier " + s); return `"${s}"`; };
const OPS = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=" };
function where(q) {
  const out = [];
  for (const [k, v] of q) {
    if (["select", "order", "limit", "offset", "columns"].includes(k)) continue;
    const not = v.startsWith("not.");
    const [op, ...r] = v.replace(/^not\./, "").split(".");
    const val = r.join(".");
    const e = op === "in" ? `${id(k)}::text in (${val.slice(1, -1).split(",").map((x) => lit(x.replace(/^"|"$/g, ""))).join(",")})`
      : op === "is" ? `${id(k)} is ${val}` : `${id(k)} ${OPS[op]} ${lit(val)}`;
    out.push(not ? `not (${e})` : e);
  }
  return out.length ? " where " + out.join(" and ") : "";
}
function columns(sel) {
  if (!sel || sel === "*") return "*";
  return sel.split(/,(?![^(]*\))/).map((c) => c.startsWith("images:project_images(")
    ? "(select coalesce(json_agg(json_build_object('url', i.url, 'alt', i.alt, 'sort_order', i.sort_order)), '[]') from public.project_images i where i.portfolio_project_id = portfolio_projects.id) as images" : id(c)).join(",");
}
async function rest(req, path, q, body, sub) {
  if (path.startsWith("rpc/")) return as(sub, async (tx) => { await tx.query(`select public.${id(path.slice(4))}(${Object.entries(body).map(([k, v]) => `${id(k)} => ${lit(v)}`).join(", ")})`); return [204, null]; });
  const t = `public.${id(path)}`;
  return as(sub, async (tx) => {
    const ret = (req.headers.prefer ?? "").includes("return=representation");
    const cols = columns(q.get("select"));
    let sql;
    if (req.method === "GET") {
      const o = q.get("order");
      sql = `select ${cols} from ${t}${where(q)}${o ? " order by " + o.split(",").map((x) => { const [c, d] = x.split("."); return id(c) + (d === "desc" ? " desc" : ""); }).join(",") : ""}${q.get("limit") ? ` limit ${+q.get("limit")}` : ""}${q.get("offset") ? ` offset ${+q.get("offset")}` : ""}`;
      const rows = (await tx.query(`select coalesce(json_agg(x), '[]')::text j from (${sql}) x`)).rows[0].j;
      return [200, JSON.parse(rows)];
    }
    const ks = body && Object.keys(body).map(id);
    if (req.method === "POST") sql = `insert into ${t} (${ks}) select ${ks} from json_populate_record(null::${t}, ${lit(JSON.stringify(body))}::json)`;
    if (req.method === "PATCH") sql = `update ${t} set ${ks.map((k) => `${k} = _b.${k}`)} from (select ${ks.map((k) => `${k}`)} from json_populate_record(null::${t}, ${lit(JSON.stringify(body))}::json)) _b${where(q).replace(/"([a-z_]+)"/g, `${path}."$1"`)}`;
    if (req.method === "DELETE") sql = `delete from ${t}${where(q)}`;
    if (!ret) { await tx.query(sql); return [201, null]; }
    const r = (await tx.query(`with x as (${sql} returning ${cols === "*" ? `${path}.*` : cols.split(",").map((c) => `${path}.${c}`)}) select coalesce(json_agg(x), '[]')::text j from x`)).rows[0].j;
    return [201, JSON.parse(r)];
  });
}
async function auth(req, path, q, body, sub) {
  const bad = (status, code, msg) => [status, { code: status, error_code: code, msg }];
  const send = (u, type) => { const h = crypto.randomUUID(); tokens.set(h, u.id); mail.push({ to: u.email, type, token_hash: h }); };
  if (path === "signup") {
    const old = (await db.query("select * from auth.users where email = $1", [body.email])).rows[0];
    if (old) return [200, { ...pub(old), id: crypto.randomUUID(), identities: [] }];
    const u = (await db.query("insert into auth.users (email, password, raw_user_meta_data) values ($1, $2, $3) returning *", [body.email, body.password, body.data ?? {}])).rows[0];
    send(u, "email");
    return [200, pub(u)];
  }
  if (path === "token" && q.get("grant_type") === "password") {
    const u = (await db.query("select * from auth.users where email = $1 and password = $2", [body.email, body.password])).rows[0];
    if (!u) return bad(400, "invalid_credentials", "Invalid login credentials");
    return u.email_confirmed_at ? [200, session(u)] : bad(400, "email_not_confirmed", "Email not confirmed");
  }
  if (path === "token") { const u = refresh.get(body.refresh_token); return u ? [200, session(await user(u))] : bad(400, "refresh_token_not_found", "Invalid"); }
  if (path === "verify") {
    const uid = tokens.get(body.token_hash);
    if (!uid) return bad(403, "otp_expired", "Expired");
    tokens.delete(body.token_hash);
    await db.query("update auth.users set email_confirmed_at = coalesce(email_confirmed_at, now()) where id = $1", [uid]);
    return [200, session(await user(uid))];
  }
  if (path === "recover") { const u = (await db.query("select * from auth.users where email = $1", [body.email])).rows[0]; if (u) send(u, "recovery"); return [200, {}]; }
  if (path === "logout") return [204, null];
  if (path === "user") {
    if (!sub) return bad(403, "bad_jwt", "bad jwt");
    if (req.method === "PUT") await db.query("update auth.users set password = $1 where id = $2", [body.password, sub]);
    return [200, pub(await user(sub))];
  }
  return [404, {}];
}
async function storage(req, path, raw, sub) {
  let m;
  if ((m = path.match(/^object\/sign\/(\w+)\/(.+)$/)) && req.method === "POST") {
    const ok = (await as(sub, (tx) => tx.query("select 1 from storage.objects where bucket_id = $1 and name = $2", [m[1], m[2]]))).rows.length;
    if (!ok) return [400, { statusCode: "404", error: "not_found", message: "Object not found" }];
    const t = crypto.randomUUID(); signed.set(t, `${m[1]}/${m[2]}`);
    return [200, { signedURL: `/object/sign/${m[1]}/${m[2]}?token=${t}` }];
  }
  if ((m = path.match(/^object\/sign\/(.+)$/))) { const key = signed.get(new URL(req.url, "http://x").searchParams.get("token")); return key === m[1] ? ["file", files.get(key)] : [400, {}]; }
  if ((m = path.match(/^object\/public\/(portfolio\/.+)$/))) return files.has(m[1]) ? ["file", files.get(m[1])] : [404, {}];
  if ((m = path.match(/^object\/(\w+)\/(.+)$/)) && req.method === "POST") {
    let buf = raw, type = req.headers["content-type"];
    if (type.startsWith("multipart/")) { const f = await new Response(raw, { headers: { "content-type": type } }).formData(); const file = [...f.values()].find((v) => v instanceof File); buf = Buffer.from(await file.arrayBuffer()); type = file.type; }
    await as(sub, (tx) => tx.query("insert into storage.objects (bucket_id, name) values ($1, $2)", [m[1], m[2]]));
    files.set(`${m[1]}/${m[2]}`, { buf, type });
    return [200, { Id: crypto.randomUUID(), Key: `${m[1]}/${m[2]}` }];
  }
  return [404, {}];
}
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);
  const p = url.pathname;
  let out;
  try {
    const json = (req.headers["content-type"] ?? "").includes("json") && raw.length ? JSON.parse(raw) : {};
    const sub = subOf(req);
    if (p === "/__mail") out = [200, mail];
    else if (p === "/__sql") out = [200, (await db.query(json.sql, json.params)).rows];
    else if (p.startsWith("/auth/v1/")) out = await auth(req, p.slice(9), url.searchParams, json, sub);
    else if (p.startsWith("/rest/v1/")) out = await rest(req, p.slice(9), url.searchParams, json, sub);
    else if (p.startsWith("/storage/v1/")) out = await storage(req, decodeURIComponent(p.slice(12)), raw, sub);
    else out = [404, {}];
    if (String(req.headers.accept).includes("vnd.pgrst.object") && Array.isArray(out[1])) out = out[1].length === 1 ? [out[0], out[1][0]] : [406, { code: "PGRST116", message: `${out[1].length} rows`, details: `Results contain ${out[1].length} rows` }];
  } catch (e) {
    if (process.env.DEBUG || !e.code) console.error(req.method, req.url, e.code, e.message);
    out = [400, { code: e.code ?? "XX000", message: [e.message, e.constraint].filter(Boolean).join(" ") }];
  }
  if (out[0] === "file") { res.writeHead(200, { "content-type": out[1].type }); return res.end(out[1].buf); }
  res.writeHead(out[0], { "content-type": "application/json" });
  res.end(out[1] === null ? undefined : JSON.stringify(out[1]));
}).listen(PORT, () => console.log("mock supabase on", PORT));
