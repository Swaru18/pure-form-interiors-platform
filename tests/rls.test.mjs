import { beforeAll, describe, expect, it } from "vitest";
import { asUser, createDb } from "./db.mjs";

let db; const u = {};
const q = (who, sql, p) => asUser(db, who && u[who], (t) => t.query(sql, p));
const rows = async (...a) => (await q(...a)).rows;
const denied = (...a) => expect(q(...a)).rejects.toThrow();
const enq = (email) => `insert into enquiries (name,email,phone,city,service) values ('Test Person','${email}','9000000000','Pune','Renovation')`;
let pid, pid2, qid;

beforeAll(async () => {
  db = await createDb();
  for (const n of ["admin", "designer", "pm", "pm2", "alice", "bob"]) {
    const r = await db.query("insert into auth.users (email, raw_user_meta_data, email_confirmed_at) values ($1, $2, now()) returning id", [`${n}@example.test`, { full_name: n, role: "admin" }]);
    u[n] = r.rows[0].id;
  }
  await db.query("update profiles set role='admin' where id=$1", [u.admin]);
  await db.query("update profiles set role='designer' where id=$1", [u.designer]);
  await db.query("update profiles set role='project_manager' where id in ($1,$2)", [u.pm, u.pm2]);
  pid = (await rows("pm", "insert into projects (title,customer_id,designer_id,manager_id,city) values ('A home',$1,$2,$3,'Pune') returning id", [u.alice, u.designer, u.pm]))[0].id;
  pid2 = (await rows("admin", "insert into projects (title,customer_id,manager_id,city) values ('B home',$1,$2,'Thane') returning id", [u.bob, u.pm2]))[0].id;
}, 60000);

describe("roles", () => {
  it("signup metadata cannot set a role", async () => expect((await rows("alice", "select role from profiles where id=$1", [u.alice]))[0].role).toBe("customer"));
  it("customer cannot update own role", () => denied("alice", "update profiles set role='admin' where id=$1", [u.alice]));
  it("customer cannot call set_user_role", () => denied("alice", "select set_user_role($1,'admin')", [u.alice]));
  it("anon cannot call set_user_role", () => denied(null, "select set_user_role($1,'admin')", [u.alice]));
  it("pm cannot call set_user_role", () => denied("pm", "select set_user_role($1,'admin')", [u.pm]));
  it("admin cannot change own role", () => denied("admin", "select set_user_role($1,'customer')", [u.admin]));
  it("customer cannot call internal notify", () => denied("alice", "select private.notify($1,'x','y','z')", [u.bob]));
  it("customer edits own profile only", async () => {
    await q("alice", "update profiles set city='Pune' where id=$1", [u.alice]);
    expect((await q("alice", "update profiles set city='X' where id=$1", [u.bob])).affectedRows).toBe(0);
  });
  it("customer sees only own profile", async () => expect(await rows("alice", "select id from profiles")).toHaveLength(1));
  it("anon sees no profiles", () => denied(null, "select * from profiles"));
  it("every public table has RLS", async () => expect((await db.query("select relname from pg_class where relnamespace='public'::regnamespace and relkind='r' and not relrowsecurity")).rows).toEqual([]));
});

describe("intake", () => {
  it("anon can submit but not read", async () => { await q(null, enq("guest@example.test")); await denied(null, "select * from enquiries"); });
  it("anon cannot set status or owner", async () => {
    await denied(null, "insert into enquiries (name,email,phone,city,service,status) values ('Aa','a@b.c','9000000000','Pune','x','won')");
    await denied(null, `insert into enquiries (name,email,phone,city,service,user_id) values ('Aa','a@b.c','9000000000','Pune','x','${u.bob}')`);
  });
  it("rate limits the sixth submission", async () => {
    for (let i = 0; i < 5; i++) await q(null, enq("spam@example.test"));
    await expect(q(null, enq("SPAM@example.test"))).rejects.toThrow("rate_limited");
  });
  it("customers see only their own", async () => {
    await q("alice", enq("alice@example.test"));
    expect(await rows("alice", "select * from enquiries")).toHaveLength(1);
    expect(await rows("bob", "select * from enquiries")).toHaveLength(0);
  });
  it("customer cannot update status", async () => expect((await q("alice", "update enquiries set status='won'")).affectedRows).toBe(0));
  it("guest requests attach only on verification", async () => {
    await q(null, enq("late@example.test"));
    u.late = (await db.query("insert into auth.users (email) values ('late@example.test') returning id")).rows[0].id;
    expect(await rows("late", "select * from enquiries")).toHaveLength(0);
    await db.query("update auth.users set email_confirmed_at=now() where id=$1", [u.late]);
    expect(await rows("late", "select * from enquiries")).toHaveLength(1);
  });
  it("designer sees only assigned leads", async () => {
    expect(await rows("designer", "select * from enquiries")).toHaveLength(0);
    await q("pm", "update enquiries set assigned_to=$1 where email='guest@example.test'", [u.designer]);
    expect(await rows("designer", "select * from enquiries")).toHaveLength(1);
  });
  it("leads cannot be assigned to customers", () => denied("pm", "update enquiries set assigned_to=$1", [u.bob]));
  it("staff notes hidden from customers", async () => {
    const id = (await rows("alice", "select id from enquiries"))[0].id;
    await q("pm", "insert into staff_notes (enquiry_id, body) values ($1,'private')", [id]);
    expect(await rows("alice", "select * from staff_notes")).toHaveLength(0);
  });
});

describe("consultations", () => {
  const ins = (d) => `insert into consultation_requests (name,email,phone,city,project_type,mode,preferred_date,preferred_slot) values ('Alice A','alice@example.test','9000000000','Pune','Home','video_call',current_date + ${d},'10:00')`;
  it("rejects past dates", () => denied("alice", ins(-1)));
  it("needs a time before confirming and blocks double booking", async () => {
    await q("alice", ins(5)); await q("alice", ins(6));
    await denied("pm", "update consultation_requests set status='confirmed'");
    const ids = await rows("pm", "select id from consultation_requests");
    const up = "update consultation_requests set status='confirmed', assigned_to=$2, scheduled_at='2027-01-05 10:00+05:30' where id=$1";
    await q("pm", up, [ids[0].id, u.designer]);
    await denied("pm", up, [ids[1].id, u.designer]);
    expect((await rows("alice", "select title from notifications")).map((r) => r.title)).toContain("Consultation confirmed");
  });
});

describe("projects", () => {
  it("customers are isolated", async () => { expect((await rows("alice", "select id from projects")).map((r) => r.id)).toEqual([pid]); });
  it("customers cannot write", async () => {
    await denied("alice", `insert into projects (title,customer_id,city) values ('x','${u.alice}','Pune')`);
    expect((await q("alice", "update projects set title='x'")).affectedRows).toBe(0);
  });
  it("drafts hidden until published", async () => {
    await q("designer", "insert into project_milestones (project_id,title) values ($1,'draft')", [pid]);
    await q("designer", "insert into project_milestones (project_id,title,is_published) values ($1,'live',true)", [pid]);
    expect((await rows("alice", "select title from project_milestones")).map((r) => r.title)).toEqual(["live"]);
  });
  it("unassigned staff have no access", async () => {
    expect((await rows("pm2", "select id from projects")).map((r) => r.id)).toEqual([pid2]);
    await denied("pm2", "insert into project_updates (project_id,title,body) values ($1,'x','y')", [pid]);
  });
  it("pm cannot open a project under someone else", () => denied("pm", `insert into projects (title,customer_id,manager_id,city) values ('x','${u.bob}','${u.pm2}','Pune')`));
});

describe("quotations", () => {
  it("draft hidden, total computed", async () => {
    const r = (await rows("designer", "insert into quotations (customer_id,project_id,title,items) values ($1,$2,'Q',$3) returning id,total", [u.alice, pid, JSON.stringify([{ description: "a", qty: 2, rate: 1500.5 }])]))[0];
    qid = r.id; expect(Number(r.total)).toBe(3001);
    expect(await rows("alice", "select * from quotations")).toHaveLength(0);
  });
  it("cannot quote an unrelated customer", () => denied("designer", "insert into quotations (customer_id,title) values ($1,'Q')", [u.bob]));
  it("cannot respond to a draft", () => denied("alice", "select respond_to_quotation($1,'accepted')", [qid]));
  it("staff cannot accept for a customer", () => denied("admin", "update quotations set status='accepted' where id=$1", [qid]));
  it("other customers cannot see or respond", async () => {
    await q("designer", "update quotations set status='shared' where id=$1", [qid]);
    expect(await rows("bob", "select * from quotations")).toHaveLength(0);
    await denied("bob", "select respond_to_quotation($1,'accepted')", [qid]);
  });
  it("customer cannot change the quotation directly", async () => expect((await q("alice", "update quotations set title='x' where id=$1", [qid])).affectedRows).toBe(0));
  it("customer accepts, then it is frozen", async () => {
    await q("alice", "select respond_to_quotation($1,'accepted','ok')", [qid]);
    await denied("alice", "select respond_to_quotation($1,'declined')", [qid]);
    await denied("admin", "update quotations set items='[]' where id=$1", [qid]);
    expect((await rows("designer", "select title from notifications")).map((r) => r.title)).toContain("Quotation accepted");
  });
  it("expired quotations cannot be accepted", async () => {
    const r = (await rows("admin", "insert into quotations (customer_id,title,valid_until,status) values ($1,'old','2020-01-01','shared') returning id", [u.alice]))[0];
    await denied("alice", "select respond_to_quotation($1,'accepted')", [r.id]);
  });
});

describe("content", () => {
  it("anon reads published only", async () => {
    await q("admin", "insert into services (slug,title,category,summary,image_url) values ('hidden','H','residential','s','/x')");
    const slugs = (await rows(null, "select slug from services")).map((r) => r.slug);
    expect(slugs).toContain("renovation"); expect(slugs).not.toContain("hidden");
  });
  it.each(["services", "faqs", "testimonials", "portfolio_projects", "site_settings"])("customers cannot write %s", async (t) => {
    const r = await q("alice", `update ${t} set updated_at=now()`).catch(() => ({ affectedRows: 0 }));
    expect(r.affectedRows).toBe(0);
  });
  it("client work needs approval to publish", () => denied("admin", "insert into portfolio_projects (slug,title,category,property_type,style,summary,cover_url,is_published) values ('xx','x','residential','a','b','c','/d',true)"));
  it("testimonials need approval", () => denied("admin", "insert into testimonials (author_name,quote,is_published) values ('a','b',true)"));
  it("designer edits portfolio, not services", async () => {
    expect((await q("designer", "update portfolio_projects set summary=summary")).affectedRows).toBeGreaterThan(0);
    expect((await q("designer", "update services set title='x'")).affectedRows).toBe(0);
  });
  it("notifications cannot be forged", () => denied("alice", `insert into notifications (user_id,title) values ('${u.bob}','x')`));
});

describe("storage", () => {
  const put = (who, b, n) => q(who, "insert into storage.objects (bucket_id,name) values ($1,$2)", [b, n]);
  it("project files follow sharing", async () => {
    const path = `projects/${pid}/plan.pdf`;
    await expect(put("alice", "documents", path)).rejects.toThrow();
    await expect(put("pm2", "documents", path)).rejects.toThrow();
    await put("pm", "documents", path);
    await q("pm", "insert into project_documents (project_id,name,path) values ($1,'Plan',$2)", [pid, path]);
    expect(await rows("alice", "select * from storage.objects")).toHaveLength(0);
    await q("pm", "update project_documents set is_shared=true where path=$1", [path]);
    expect(await rows("alice", "select * from storage.objects")).toHaveLength(1);
    expect(await rows("bob", "select * from storage.objects")).toHaveLength(0);
    expect(await rows(null, "select * from storage.objects")).toHaveLength(0);
  });
  it("cannot claim another project's path", () => denied("pm2", "insert into project_documents (project_id,name,path,is_shared) values ($1,'x',$2,true)", [pid2, `projects/${pid}/plan2.pdf`]));
  it("portfolio bucket is staff-write", async () => { await expect(put("alice", "portfolio", "a.jpg")).rejects.toThrow(); await put("designer", "portfolio", "a.jpg"); });
});
