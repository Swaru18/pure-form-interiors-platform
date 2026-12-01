// End-to-end journeys in real Chrome against the production build. Run with: npm run test:e2e
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = "http://localhost:3100", MOCK = "http://localhost:54399";
const env = { ...process.env, SUPABASE_URL: MOCK, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", SITE_URL: BASE, PORT: "3100", HOSTNAME: "localhost" };
const kids = [];
const start = (args) => { const k = spawn(process.execPath, args, { env, stdio: ["ignore", "inherit", "inherit"] }); kids.push(k); return k; };
const up = async (u) => { for (let i = 0; i < 120; i++) { try { await fetch(u); return; } catch { await new Promise((r) => setTimeout(r, 500)); } } throw new Error("not up: " + u); };
const sql = async (s, params = []) => { const r = await fetch(MOCK + "/__sql", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sql: s, params }) }); const j = await r.json(); if (!r.ok) throw new Error(j.message); return j; };
const lastMail = async (to) => (await (await fetch(MOCK + "/__mail")).json()).filter((m) => m.to === to).at(-1);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pf-"));
const pdf = path.join(tmp, "plan.pdf"); fs.writeFileSync(pdf, "%PDF-1.4\n%%EOF\n");
const fake = path.join(tmp, "fake.pdf"); fs.writeFileSync(fake, "<script>alert(1)</script>");
const PW = "correct-horse-battery";
let passed = 0; const failed = [];
const ok = (c, m) => { if (!c) throw new Error(m); };
const only = process.argv[2];

start(["tests/mock-supabase.mjs"]); await up(MOCK);
start([".next/standalone/server.js"]); await up(BASE);
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: "reduce", ...opts });
  const p = await ctx.newPage();
  p.setDefaultTimeout(30000);
  p.on("pageerror", (e) => errors.push(`${p.url()} ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(`${p.url()} ${m.text().slice(0, 300)}`); });
  return p;
}
const test = async (name, fn) => {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { failed.push(name); console.log("FAIL", name, "\n    ", e.message.split("\n").slice(0, 6).join("\n     ")); }
};
const go = async (p, u) => {
  p.__open ??= (() => { const m = new Map(); p.on("request", (r) => m.set(r, Date.now())); for (const e of ["requestfinished", "requestfailed"]) p.on(e, (r) => m.delete(r)); return m; })();
  const res = await p.goto(BASE + u, { waitUntil: "load" });
  // Hydrated: wait for quiet, and report anything the server leaves hanging.
  await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => console.log("     not idle", u, [...p.__open].filter(([, t]) => Date.now() - t > 3000).map(([r, t]) => r.method() + " " + r.url().slice(21, 160) + " " + (Date.now() - t) + "ms").slice(0, 4)));
  return res;
};
const F = (p, l) => p.getByLabel(l, { exact: false }).first();
const btn = (p, n) => p.getByRole("button", { name: n, exact: true });
const login = async (p, email, pw = PW) => { await go(p, "/login"); await F(p, "Email").fill(email); await p.getByLabel("Password").fill(pw); await btn(p, "Log in").click(); await p.waitForURL((u) => !u.pathname.startsWith("/login")); await p.waitForLoadState("networkidle"); };
const toast = (p, t) => p.getByText(t, { exact: true }).first().waitFor();
const signup = async (p, email, name) => {
  await go(p, "/signup"); await F(p, "Name").fill(name); await F(p, "Email").fill(email); await p.getByLabel("Password").fill(PW);
  await btn(p, "Create account").click(); await p.getByText("We have sent a confirmation link").waitFor();
  return lastMail(email);
};

const anon = await newPage(), alice = await newPage(), bob = await newPage(), admin = await newPage(), designer = await newPage();
let projectUrl, quoteUrl;
try {
  if (!only) {
  await test("guest enquiry: validation, then a stored row", async () => {
    await go(anon, "/contact"); await btn(anon, "Send enquiry").click();
    await anon.getByText("Enter your name").waitFor();
    ok((await sql("select count(*)::int n from enquiries"))[0].n === 0, "invalid form was stored");
    await F(anon, "Name").fill("Alice Rao"); await F(anon, "Email").fill("Alice@Example.test"); await F(anon, "Phone").fill("9000000001");
    await F(anon, "City").selectOption("Pune"); await F(anon, "Service").selectOption("Renovation"); await F(anon, "Area").fill("1200");
    await btn(anon, "Send enquiry").click(); await anon.getByText("Received.").waitFor();
    const [r] = await sql("select * from enquiries"); ok(r.email === "alice@example.test" && r.area_sqft === 1200 && r.status === "new", JSON.stringify(r));
  });
  await test("honeypot submissions are not stored", async () => {
    await go(anon, "/contact");
    for (const [l, v] of [["Name", "Bot"], ["Email", "bot@example.test"], ["Phone", "9000000009"]]) await F(anon, l).fill(v);
    await F(anon, "City").selectOption("Pune"); await F(anon, "Service").selectOption("Renovation");
    await anon.evaluate(() => { const i = document.querySelector("input[name=website]"); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "x"); i.dispatchEvent(new Event("input", { bubbles: true })); });
    await btn(anon, "Send enquiry").click(); await anon.waitForTimeout(800);
    ok((await sql("select * from enquiries where email='bot@example.test'")).length === 0, "bot row stored");
  });
  await test("guest consultation: three steps, pending row", async () => {
    await go(anon, "/consultation"); await btn(anon, "Continue").click(); await anon.getByText("Choose a project type").waitFor();
    await F(anon, "Project").selectOption("Residential interiors"); await F(anon, "City").selectOption("Pune"); await btn(anon, "Continue").click();
    const date = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
    await anon.getByLabel("Preferred date").fill(date); await anon.getByRole("radio", { name: "2:00 pm" }).check(); await btn(anon, "Continue").click();
    await F(anon, "Name").fill("Alice Rao"); await F(anon, "Phone").fill("9000000001"); await F(anon, "Email").fill("alice@example.test");
    await btn(anon, "Request consultation").click(); await anon.getByText("Request pending.").waitFor();
    const [c] = await sql("select * from consultation_requests"); ok(c.status === "pending" && c.preferred_slot === "14:00", JSON.stringify(c));
  });
  await test("signed-out visitors cannot open account, admin or files", async () => {
    for (const u of ["/account", "/admin", "/admin/settings", "/files/projects/x/y.pdf"]) { await go(anon, u); ok(new URL(anon.url()).pathname === "/login", u); }
  });
  await test("signup needs verification, then links earlier requests", async () => {
    const m = await signup(alice, "alice@example.test", "Alice Rao");
    await go(alice, "/login"); await F(alice, "Email").fill("alice@example.test"); await alice.getByLabel("Password").fill(PW); await btn(alice, "Log in").click();
    await alice.getByText("Confirm your email first").waitFor();
    await go(alice, `/auth/confirm?token_hash=${m.token_hash}&type=email&next=/account/profile`);
    ok(alice.url().endsWith("/account/profile"), alice.url());
    await F(alice, "Phone").fill("9000000001"); await F(alice, "City").selectOption("Pune"); await btn(alice, "Save profile").click(); await toast(alice, "Profile saved.");
    ok((await sql("select phone from profiles where email='alice@example.test'"))[0].phone === "9000000001", "profile not saved");
    await go(alice, "/account/enquiries"); await alice.getByText("Renovation").first().waitFor();
    await go(alice, "/account/consultations"); await alice.getByText("Pending").waitFor();
  });
  await test("used links and open redirects are refused", async () => {
    const p = await newPage(); await go(p, "/auth/confirm?token_hash=nope&type=email&next=//evil.test"); ok(p.url().startsWith(BASE + "/login?error=link"), p.url());
    const m = await signup(p, "bob@example.test", "Bob Shah"); await go(p, `/auth/confirm?token_hash=${m.token_hash}&type=email&next=//evil.test`); ok(p.url().startsWith(BASE), p.url()); await p.context().close();
    await login(bob, "bob@example.test");
  });
  await test("wrong password is refused", async () => { const p = await newPage(); await go(p, "/login"); await F(p, "Email").fill("alice@example.test"); await p.getByLabel("Password").fill("nope-nope-nope"); await btn(p, "Log in").click(); await p.getByText("do not match").waitFor(); await p.context().close(); });
  await test("password reset", async () => {
    const p = await newPage(); await go(p, "/forgot-password"); await F(p, "Email").fill("bob@example.test"); await btn(p, "Send reset link").click(); await p.getByText("reset link is on its way").waitFor();
    const m = await lastMail("bob@example.test"); await go(p, `/auth/confirm?token_hash=${m.token_hash}&type=recovery&next=/reset-password`);
    await p.getByLabel("New password").fill("a-brand-new-secret"); await btn(p, "Save password").click(); await p.waitForURL("**/account"); await p.context().close();
    const p2 = await newPage(); await login(p2, "bob@example.test", "a-brand-new-secret"); await p2.context().close();
  });
  await test("customers get 404 in admin", async () => {
    for (const u of ["/admin", "/admin/customers", "/admin/settings", "/admin/content/services", "/admin/leads"]) { await go(alice, u); await alice.getByText("There is no room here.").waitFor(); ok(!(await alice.content()).includes("Website settings"), u); }
  });
  for (const [p, e, n, r] of [[admin, "admin@example.test", "Asha Admin", "admin"], [designer, "designer@example.test", "Dev Designer", "customer"]]) {
    const m = await signup(p, e, n); await go(p, `/auth/confirm?token_hash=${m.token_hash}&type=email&next=/account`);
    if (r === "admin") await sql("update profiles set role='admin' where email=$1", [e]);
  }
  await test("admin promotes a designer", async () => {
    await go(admin, "/admin/customers"); await admin.getByText("Dev Designer").click(); await F(admin, "Role").selectOption("designer"); await btn(admin, "Change role").click(); await toast(admin, "Role changed.");
    ok((await sql("select role from profiles where email='designer@example.test'"))[0].role === "designer", "role");
  });
  await test("admin works an enquiry and adds a note", async () => {
    await go(admin, "/admin/enquiries"); await admin.getByText("Alice Rao").first().click(); await admin.waitForURL("**/admin/enquiries/*");
    await F(admin, "Status").selectOption("contacted"); await btn(admin, "Save").click(); await toast(admin, "Enquiry updated.");
    await F(admin, "Add a note").fill("Call after six"); await btn(admin, "Add note").click(); await admin.locator("article", { hasText: "Call after six" }).waitFor();
    await go(admin, "/admin/leads"); await admin.getByText("Alice Rao").first().waitFor();
    await go(alice, "/account/enquiries"); await alice.getByText("Contacted").waitFor(); ok(!(await alice.content()).includes("Call after six"), "note leaked");
  });
  await test("admin confirms a consultation; customer and calendar show it", async () => {
    await go(admin, "/admin/consultations"); await admin.getByText("Alice Rao").first().click(); await admin.waitForURL("**/admin/consultations/*");
    const at = await F(admin, "Date and time").inputValue();
    await F(admin, "Status").selectOption("confirmed"); await F(admin, "Led by").selectOption({ label: "Dev Designer (designer@example.test)" }); await btn(admin, "Save").click(); await toast(admin, "Consultation updated.");
    await go(alice, "/account/consultations"); await alice.getByText("Confirmed").waitFor(); await alice.getByText("2:00").first().waitFor();
    await go(admin, `/admin/calendar?month=${at.slice(0, 7)}`); await admin.getByText("14:00 Alice Rao").waitFor();
    await go(alice, "/account/notifications"); await alice.getByText("Consultation confirmed").waitFor(); await btn(alice, "Mark all as read").click(); await toast(alice, "All marked as read.");
  });
  await test("admin opens a project", async () => {
    await go(admin, "/admin/projects/new"); await F(admin, "Title").fill("Rao residence"); await F(admin, "Customer").selectOption({ label: "Alice Rao (alice@example.test)" });
    await F(admin, "City").selectOption("Pune"); await F(admin, "Designer").selectOption({ label: "Dev Designer (designer@example.test)" }); await btn(admin, "Save project").click();
    await admin.waitForURL(/projects\/[0-9a-f-]{36}$/); projectUrl = new URL(admin.url()).pathname;
  });
  await test("designer publishes milestones, updates and documents", async () => {
    await go(designer, projectUrl);
    await designer.getByText("Add a milestone").click(); let f = designer.locator("form").filter({ has: btn(designer, "Save milestone") }).last();
    await f.getByLabel("Title").fill("Layout approved"); await f.getByLabel("Visible to the customer").check(); await f.locator("button[type=submit]").click(); await toast(designer, "Milestone saved.");
    await designer.locator("summary", { hasText: "Layout approved" }).waitFor();
    f = designer.locator("form").filter({ has: btn(designer, "Save milestone") }).last();
    await f.getByLabel("Title").fill("Secret draft"); await f.locator("button[type=submit]").click(); await designer.locator("summary", { hasText: "Secret draft" }).waitFor();
    f = designer.locator("form").filter({ has: btn(designer, "Save update") }); await f.getByLabel("Title").fill("Survey done"); await f.getByLabel("Update").fill("All rooms measured."); await f.getByLabel("Publish to the customer").check(); await f.locator("button[type=submit]").click(); await toast(designer, "Update saved.");
    f = designer.locator("form").filter({ has: btn(designer, "Upload") }); await f.getByLabel("Name").fill("Bad file"); await f.getByLabel("File").setInputFiles(fake); await f.locator("button[type=submit]").click(); await designer.getByText("Use a PDF, JPEG, PNG or WebP file.").waitFor();
    await f.getByLabel("Name").fill("Floor plan"); await f.getByLabel("File").setInputFiles(pdf); await f.locator("button[type=submit]").click(); await toast(designer, "Document added.");
    await go(alice, projectUrl.replace("admin", "account")); await alice.getByText("Layout approved").waitFor(); await alice.getByText("Survey done").waitFor();
    const html = await alice.content(); ok(!html.includes("Secret draft") && !html.includes("Floor plan"), "draft leaked");
  });
  await test("documents: private until shared, and only to the owner", async () => {
    const [d] = await sql("select path from project_documents");
    const get = (p) => p.request.get(`${BASE}/files/${d.path}`);
    ok((await get(alice)).status() === 404, "unshared document readable");
    await designer.getByRole("button", { name: "Share with customer" }).click(); await toast(designer, "Shared with the customer.");
    const r = await get(alice); ok(r.status() === 200 && (await r.text()).startsWith("%PDF"), "owner cannot download " + r.status());
    ok((await get(bob)).status() === 404, "other customer can download");
    await go(bob, projectUrl.replace("admin", "account")); await bob.getByText("There is no room here.").waitFor();
  });
  await test("designer drafts and shares a quotation", async () => {
    await go(designer, `/admin/quotations/new?project=${projectUrl.split("/").pop()}`);
    await designer.getByLabel("Line 1 description").fill("Joinery"); await designer.getByLabel("Line 1 quantity").fill("2"); await designer.getByLabel("Line 1 rate").fill("50000");
    await btn(designer, "Add line").click(); await designer.getByLabel("Line 2 description").fill("Lighting"); await designer.getByLabel("Line 2 rate").fill("25000");
    await btn(designer, "Save draft").click(); await designer.waitForURL(/quotations\/[0-9a-f-]{36}$/); quoteUrl = new URL(designer.url()).pathname;
    await go(alice, "/account/quotations"); await alice.getByText("No quotations have been shared").waitFor();
    await go(designer, quoteUrl); await designer.getByLabel("File").setInputFiles(pdf); await btn(designer, "Attach file").click(); await toast(designer, "File attached.");
    await btn(designer, "Save and share with customer").click(); await toast(designer, "Shared with the customer.");
  });
  await test("customer downloads and accepts the quotation", async () => {
    await go(alice, quoteUrl.replace("admin", "account")); await alice.getByText("₹1,25,000").waitFor();
    const href = await alice.getByRole("link", { name: "Download attached file" }).getAttribute("href");
    ok((await alice.request.get(BASE + href)).status() === 200, "download"); ok((await bob.request.get(BASE + href)).status() === 404, "bob can download");
    await go(bob, quoteUrl.replace("admin", "account")); await bob.getByText("There is no room here.").waitFor();
    await F(alice, "Message").fill("Please begin"); await btn(alice, "Accept quotation").click(); await toast(alice, "Your response is recorded.");
    const [q] = await sql("select status, total::float t, response_note from quotations"); ok(q.status === "accepted" && q.t === 125000 && q.response_note === "Please begin", JSON.stringify(q));
    await go(designer, quoteUrl); await designer.getByText("Accepted quotations cannot be changed.").waitFor();
  });
  await test("CMS: portfolio upload, approval rule, public page", async () => {
    await go(admin, "/admin/content/portfolio/new");
    for (const [l, v] of [["Title", "Test house"], ["Web address", "test-house"], ["Property type", "Villa"], ["Style", "Warm"], ["Summary", "A summary"]]) await admin.getByLabel(l).fill(v);
    await F(admin, "Kind").selectOption("completed"); await F(admin, "Category").selectOption("residential"); await admin.getByLabel("Published on the website").check();
    await admin.getByLabel("Cover image").setInputFiles(fake); await btn(admin, "Save").click(); await admin.getByText("Use a JPEG, PNG, WebP or AVIF image.").waitFor();
    await admin.getByLabel("Cover image").setInputFiles("public/images/faq-shelf.jpg"); await btn(admin, "Save").click(); await admin.getByText("needs client approval").waitFor();
    ok((await admin.getByLabel("Title").inputValue()) === "Test house", "form was cleared after an error");
    await admin.getByLabel("Client has approved publication").check(); await btn(admin, "Save").click(); await admin.waitForURL(/portfolio\/[0-9a-f-]{36}$/);
    await go(anon, "/projects/test-house"); await anon.getByRole("heading", { level: 1, name: "Test house" }).waitFor();
    const r = await anon.request.get(BASE + (await anon.locator("article img").first().getAttribute("src"))); ok(r.status() === 200, "uploaded image " + r.status());
    await go(admin, admin.url().replace(BASE, "")); await btn(admin, "Delete portfolio project").click(); await admin.getByRole("alertdialog").getByRole("button", { name: "Delete portfolio project" }).click(); await toast(admin, "Deleted.");
    ok((await anon.request.get(BASE + "/projects/test-house")).status() === 404, "deleted project still public");
  });
  await test("CMS: settings, testimonial, FAQ and rates reach the site", async () => {
    await go(admin, "/admin/settings"); await admin.getByLabel("Phone").fill("+91 90000 00000"); await btn(admin, "Save settings").click(); await toast(admin, "Settings saved.");
    await go(admin, "/admin/content/testimonials/new"); await admin.getByLabel("Client name").fill("Test Client"); await admin.getByLabel("Their words").fill("A calm home."); await admin.getByLabel("Client approved").check(); await admin.getByLabel("Published").check(); await btn(admin, "Save").click(); await admin.waitForURL(/testimonials\/[0-9a-f-]{36}$/);
    await go(admin, "/admin/content/faqs/new"); await admin.getByLabel("Question").fill("Is this live?"); await admin.getByLabel("Answer").fill("Yes it is."); await admin.getByLabel("Topic").fill("General"); await admin.getByLabel("Published").check(); await btn(admin, "Save").click(); await admin.waitForURL(/faqs\/[0-9a-f-]{36}$/);
    await go(admin, "/admin/content/pricing/new"); await F(admin, "Category").selectOption("residential"); await admin.getByLabel("Finish level").fill("Essential"); await admin.getByLabel("From").fill("1000"); await admin.getByLabel("To, ₹ per sq ft").fill("1500"); await admin.getByLabel("Published").check(); await btn(admin, "Save").click(); await admin.waitForURL(/pricing\/[0-9a-f-]{36}$/);
    await go(anon, "/"); await anon.getByText("+91 90000 00000").first().waitFor(); await anon.getByText("A calm home.").waitFor();
    await go(anon, "/faq"); await anon.getByText("Is this live?").click(); await anon.getByText("Yes it is.").waitFor();
    await go(anon, "/estimate"); await anon.getByText("₹10,00,000 to ₹15,00,000").waitFor();
  });
  await test("designer cannot open admin-only screens", async () => { for (const u of ["/admin/settings", "/admin/customers", "/admin/content/services", "/admin/leads"]) { await go(designer, u); await designer.getByText("There is no room here.").waitFor(); } });
  await test("log out ends the session", async () => { await go(bob, "/account"); await btn(bob, "Log out").click(); await bob.waitForURL(BASE + "/"); await go(bob, "/account"); ok(bob.url().includes("/login"), bob.url()); });
  }

  const routes = ["/", "/about", "/services", "/services/residential-interiors", "/projects", "/projects/timber-pavilion", "/process", "/estimate", "/consultation", "/locations", "/locations/navi-mumbai", "/contact", "/faq", "/privacy", "/terms", "/login", "/signup", "/forgot-password", "/missing-page"];
  await test("every public route: status, one h1, metadata", async () => {
    for (const r of routes) { const res = await anon.goto(BASE + r); ok(res.status() === (r === "/missing-page" ? 404 : 200), r + " " + res.status()); ok((await anon.locator("h1").count()) === 1, r + " h1 count"); ok(await anon.title(), r); }
    for (const r of ["/sitemap.xml", "/robots.txt", "/icon.svg", "/opengraph-image"]) ok((await anon.request.get(BASE + r)).status() === 200, r);
  });
  await test("no overflow at 8 widths, public and signed-in", async () => {
    const bad = [];
    for (const w of [360, 390, 430, 768, 1024, 1280, 1440, 1920]) for (const [p, list] of [[anon, routes], ...(only ? [] : [[alice, ["/account", "/account/projects", projectUrl.replace("admin", "account"), quoteUrl.replace("admin", "account"), "/account/profile"]], [admin, ["/admin", "/admin/leads", "/admin/calendar", projectUrl, "/admin/quotations/new", "/admin/content/portfolio/new", "/admin/settings"]]])]) {
      await p.setViewportSize({ width: w, height: 900 });
      for (const r of list) {
        await p.goto(BASE + r, { waitUntil: "load" }); await p.waitForTimeout(60);
        const o = await p.evaluate(() => {
          const clipped = [...document.querySelectorAll("h1,h2,h3,p,a,button,label,dd")].filter((e) => {
            const b = e.getBoundingClientRect(); if (!b.width || b.right <= innerWidth + 1 || getComputedStyle(e).position === "fixed") return false;
            for (let a = e; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (["auto", "scroll"].includes(s.overflowX) || s.position === "fixed" || a.className?.includes?.("-left-[9999px]")) return false; } return true;
          }).map((e) => e.textContent.slice(0, 30));
          return { s: document.documentElement.scrollWidth, clipped };
        });
        if (o.s > w || o.clipped.length) bad.push(`${r}@${w}: ${o.s} ${o.clipped.slice(0, 2)}`);
      }
    }
    ok(!bad.length, bad.join("\n     "));
  });
  await test("axe WCAG A/AA, light and dark", async () => {
    const bad = new Set();
    for (const scheme of ["light", "dark"]) for (const [p, list] of [[anon, routes], ...(only ? [] : [[alice, ["/account", projectUrl.replace("admin", "account"), quoteUrl.replace("admin", "account"), "/account/notifications"]], [admin, ["/admin", "/admin/leads", "/admin/calendar", projectUrl, "/admin/quotations/new", "/admin/content/services", "/admin/content/portfolio/new"]]])]) {
      await p.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" }); await p.setViewportSize({ width: 1366, height: 900 });
      for (const r of list) { await p.goto(BASE + r, { waitUntil: "load" }); await p.waitForTimeout(250); const a = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze(); for (const v of a.violations) bad.add(`${scheme} ${r} ${v.id}: ${v.nodes[0].html.slice(0, 140)} ${v.nodes[0].any[0]?.message?.slice(0, 120) ?? ""}`); }
    }
    ok(!bad.size, [...bad].slice(0, 25).join("\n     "));
  });
  await test("theme: follows system, toggles, persists across pages and reload", async () => {
    const p = await newPage({ colorScheme: "dark" }); await go(p, "/"); const get = () => p.evaluate(() => document.documentElement.dataset.theme);
    ok((await get()) === "dark", "system"); await p.getByRole("button", { name: /light and dark/ }).first().click(); ok((await get()) === "light", "toggle"); await p.reload(); ok((await get()) === "light", "reload"); await go(p, "/contact"); ok((await get()) === "light", "route"); await p.context().close();
  });
  await test("keyboard: skip link, mega menu, lightbox, hero controls", async () => {
    const p = await newPage(); await go(p, "/"); await p.keyboard.press("Tab"); ok((await p.evaluate(() => document.activeElement.textContent)) === "Skip to content", "skip"); await p.keyboard.press("Enter"); ok((await p.evaluate(() => document.activeElement.id)) === "main", "skip target");
    const t = p.getByRole("button", { name: "Services" }); await t.focus(); await p.keyboard.press("Enter"); await p.getByText("For homes", { exact: true }).first().waitFor(); await p.keyboard.press("Escape"); await p.getByText("For homes", { exact: true }).first().waitFor({ state: "hidden" });
    await btn(p, "Next slide").focus(); await p.keyboard.press("Enter"); await p.getByRole("heading", { level: 1, name: /Rooms drawn/ }).waitFor();
    await go(p, "/projects/timber-pavilion"); const g = p.getByRole("button", { name: /^Enlarge/ }).first(); await g.focus(); await p.keyboard.press("Enter"); await p.getByText("1 of 3").waitFor(); await p.keyboard.press("ArrowRight"); await p.getByText("2 of 3").waitFor(); await p.keyboard.press("Escape"); await p.getByRole("dialog").waitFor({ state: "hidden" }); ok(await g.evaluate((e) => e === document.activeElement), "focus returns"); await p.context().close();
  });
  await test("mobile: menu opens, navigates and closes", async () => {
    const p = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await go(p, "/"); await p.getByRole("button", { name: "Open menu" }).tap(); await p.getByRole("dialog").getByText("Projects").tap(); await p.waitForURL("**/projects"); await p.getByRole("dialog").waitFor({ state: "hidden" }); await p.context().close();
  });
  await test("motion: hero advances and pauses, reveals run, tiles lift", async () => {
    const p = await newPage({ reducedMotion: "no-preference" }); await go(p, "/");
    const h = p.locator("h1"); await p.getByRole("heading", { level: 1, name: /Rooms drawn/ }).waitFor({ timeout: 11000 }); await btn(p, "Pause slides").click(); await p.waitForTimeout(8500); ok(/Rooms drawn/.test(await h.textContent()), "pause");
    const tile = p.locator("article").first(); await tile.scrollIntoViewIfNeeded(); await tile.hover(); await p.waitForTimeout(900); ok((await tile.evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).f)) < -6, "tile lift"); await p.getByText("View project", { exact: true }).waitFor();
    await p.context().close();
  });
  await test("projects: filter and search", async () => { await anon.setViewportSize({ width: 1366, height: 900 }); await go(anon, "/projects"); await btn(anon, "Commercial").click(); await anon.getByText("3 results").waitFor(); await anon.getByPlaceholder("Search").fill("store"); await anon.getByText("1 result", { exact: true }).waitFor(); await anon.getByPlaceholder("Search").fill("zzz"); await anon.getByText("Nothing matches").waitFor(); });
  await test("no page or console errors", async () => { const e = [...new Set(errors)]; ok(!e.length, e.slice(0, 8).join("\n     ")); });
} finally {
  console.log(`\n${passed} passed, ${failed.length} failed${failed.length ? ": " + failed.join("; ") : ""}`);
  await browser.close();
  if (!process.env.KEEP) kids.forEach((k) => k.kill());
  process.exitCode = failed.length ? 1 : 0;
}
