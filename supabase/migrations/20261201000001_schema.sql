-- Pure Form Interiors: tables, constraints, indexes, triggers.
create schema if not exists private;

create type public.app_role as enum ('customer', 'designer', 'project_manager', 'admin');
create type public.portfolio_kind as enum ('completed', 'inspiration');
create type public.space_category as enum ('residential', 'commercial', 'renovation');
create type public.enquiry_status as enum ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost');
create type public.consultation_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type public.project_status as enum ('planning', 'design', 'approval', 'execution', 'handover', 'completed', 'on_hold');
create type public.milestone_status as enum ('upcoming', 'in_progress', 'done');
create type public.quotation_status as enum ('draft', 'shared', 'accepted', 'declined', 'revision_requested');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text check (char_length(full_name) <= 120),
  email text not null,
  phone text check (char_length(phone) <= 20),
  city text check (char_length(city) <= 60),
  property_type text check (char_length(property_type) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.profiles (role);
create index on public.profiles (lower(email));

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  title text not null,
  category text not null check (category in ('residential', 'commercial')),
  summary text not null,
  body text not null default '',
  inclusions text[] not null default '{}',
  image_url text not null,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  title text not null,
  kind public.portfolio_kind not null default 'completed',
  category public.space_category not null,
  property_type text not null,
  style text not null,
  city text,
  area_sqft int check (area_sqft > 0),
  summary text not null,
  body text not null default '',
  cover_url text not null,
  is_featured boolean not null default false,
  client_approved boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Completed client work can only go public once the client has approved it.
  constraint completed_needs_approval check (kind = 'inspiration' or not is_published or client_approved)
);
create index on public.portfolio_projects (is_published, sort_order);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  portfolio_project_id uuid not null references public.portfolio_projects (id) on delete cascade,
  url text not null,
  alt text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.project_images (portfolio_project_id, sort_order);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254 and email like '%_@_%'),
  phone text not null check (phone ~ '^\+?[0-9 ]{10,16}$'),
  city text not null check (char_length(city) <= 60),
  service text not null check (char_length(service) <= 80),
  property_type text check (char_length(property_type) <= 60),
  area_sqft int check (area_sqft between 50 and 500000),
  budget_range text check (char_length(budget_range) <= 60),
  message text check (char_length(message) <= 3000),
  source text not null default 'contact' check (source in ('contact', 'service', 'project', 'estimate')),
  status public.enquiry_status not null default 'new',
  assigned_to uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.enquiries (user_id);
create index on public.enquiries (status, created_at desc);
create index on public.enquiries (assigned_to);
create index on public.enquiries (lower(email), created_at);

create table public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254 and email like '%_@_%'),
  phone text not null check (phone ~ '^\+?[0-9 ]{10,16}$'),
  city text not null check (char_length(city) <= 60),
  project_type text not null check (char_length(project_type) <= 80),
  property_type text check (char_length(property_type) <= 60),
  area_sqft int check (area_sqft between 50 and 500000),
  mode text not null check (mode in ('video_call', 'phone_call', 'site_visit')),
  preferred_date date not null,
  preferred_slot text not null check (preferred_slot in ('10:00', '12:00', '14:00', '16:00', '18:00')),
  message text check (char_length(message) <= 3000),
  status public.consultation_status not null default 'pending',
  scheduled_at timestamptz,
  assigned_to uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint confirmed_has_time check (status <> 'confirmed' or scheduled_at is not null)
);
create index on public.consultation_requests (user_id);
create index on public.consultation_requests (status, preferred_date);
create index on public.consultation_requests (lower(email), created_at);
-- One person cannot hold two confirmed consultations at the same time.
create unique index consultation_no_double_booking
  on public.consultation_requests (assigned_to, scheduled_at) where status = 'confirmed';

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  customer_id uuid not null references public.profiles (id) on delete restrict,
  designer_id uuid references public.profiles (id) on delete set null,
  manager_id uuid references public.profiles (id) on delete set null,
  status public.project_status not null default 'planning',
  city text not null,
  summary text not null default '',
  start_date date,
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (target_date is null or start_date is null or target_date >= start_date)
);
create index on public.projects (customer_id);
create index on public.projects (designer_id);
create index on public.projects (manager_id);

create table public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  description text not null default '',
  status public.milestone_status not null default 'upcoming',
  due_date date,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.project_milestones (project_id, sort_order);

create table public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  body text not null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.project_updates (project_id, created_at desc);

create table public.project_documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  path text not null unique,
  is_shared boolean not null default false,
  created_at timestamptz not null default now(),
  check (path like 'projects/' || project_id::text || '/%')
);
create index on public.project_documents (project_id);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  customer_id uuid not null references public.profiles (id) on delete restrict,
  project_id uuid references public.projects (id) on delete set null,
  title text not null,
  items jsonb not null default '[]' check (jsonb_typeof(items) = 'array'),
  total numeric(14, 2) not null default 0,
  notes text not null default '',
  valid_until date,
  status public.quotation_status not null default 'draft',
  file_path text,
  response_note text check (char_length(response_note) <= 2000),
  responded_at timestamptz,
  created_by uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (file_path is null or file_path like 'quotations/' || id::text || '/%')
);
create index on public.quotations (customer_id);
create index on public.quotations (project_id);
create index on public.quotations (created_by);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  context text not null default '',
  quote text not null,
  is_approved boolean not null default false,
  is_published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_needs_approval check (not is_published or is_approved)
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null unique,
  answer text not null,
  topic text not null default 'General',
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);

create table public.site_settings (
  id int primary key default 1 check (id = 1),
  statement text not null default 'Interior design for homes and workplaces',
  phone text,
  email text,
  address text,
  hours text,
  instagram_url text check (instagram_url ~ '^https://'),
  linkedin_url text check (linkedin_url ~ '^https://'),
  facebook_url text check (facebook_url ~ '^https://'),
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1);

create table public.pricing_configurations (
  id uuid primary key default gen_random_uuid(),
  category public.space_category not null,
  finish text not null,
  description text not null default '',
  rate_min int not null check (rate_min > 0),
  rate_max int not null,
  sort_order int not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (category, finish),
  check (rate_max >= rate_min)
);

create table public.staff_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid references public.enquiries (id) on delete cascade,
  consultation_id uuid references public.consultation_requests (id) on delete cascade,
  author_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now(),
  check (num_nonnulls(enquiry_id, consultation_id) = 1)
);
create index on public.staff_notes (enquiry_id);
create index on public.staff_notes (consultation_id);

-- ---------------------------------------------------------------- helpers
create function private.my_role() returns public.app_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = (select auth.uid())
$$;
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() = 'admin', false)
$$;
create function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('admin', 'designer', 'project_manager'), false)
$$;
create function private.manages_leads() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('admin', 'project_manager'), false)
$$;
create function private.edits_portfolio() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.my_role() in ('admin', 'designer'), false)
$$;
-- Staff member who may work on this project.
create function private.works_on(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or (private.is_staff() and exists (
    select 1 from public.projects p where p.id = pid
      and (select auth.uid()) in (p.designer_id, p.manager_id)))
$$;
create function private.owns_project(pid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.projects p where p.id = pid and p.customer_id = (select auth.uid()))
$$;
create function private.works_with_customer(cid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_staff() and exists (
    select 1 from public.projects p where p.customer_id = cid
      and (select auth.uid()) in (p.designer_id, p.manager_id))
$$;
create function private.edits_quotation(qid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_admin() or (private.is_staff() and exists (
    select 1 from public.quotations q where q.id = qid
      and (q.created_by = (select auth.uid()) or private.works_on(q.project_id))))
$$;
create function private.can_read_document(object_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
      select 1 from public.project_documents d where d.path = object_name
        and (private.works_on(d.project_id) or (d.is_shared and private.owns_project(d.project_id))))
    or exists (
      select 1 from public.quotations q where q.file_path = object_name
        and (private.edits_quotation(q.id) or (q.status <> 'draft' and q.customer_id = (select auth.uid()))))
$$;
create function private.can_write_document(object_name text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare parts text[] := string_to_array(object_name, '/');
begin
  if coalesce(array_length(parts, 1), 0) < 3
     or parts[2] !~ '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' then return false; end if;
  if parts[1] = 'projects' then return private.works_on(parts[2]::uuid); end if;
  if parts[1] = 'quotations' then return private.edits_quotation(parts[2]::uuid); end if;
  return false;
end $$;

-- --------------------------------------------------------------- triggers
create function private.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['profiles','services','portfolio_projects','enquiries','consultation_requests','projects',
    'project_milestones','project_updates','quotations','testimonials','faqs','site_settings','pricing_configurations'] loop
    execute format('create trigger touch before update on public.%I for each row execute function private.touch()', t);
  end loop;
end $$;

-- Every new account is a customer. Nothing in user metadata can change that.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, coalesce(new.email, ''), nullif(left(new.raw_user_meta_data ->> 'full_name', 120), ''), 'customer');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- Once an email address is verified, earlier guest requests from it join the account.
create function private.handle_user_verified() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null and (tg_op = 'INSERT' or old.email_confirmed_at is null) then
    update public.enquiries set user_id = new.id where user_id is null and lower(email) = lower(new.email);
    update public.consultation_requests set user_id = new.id where user_id is null and lower(email) = lower(new.email);
  end if;
  if tg_op = 'UPDATE' and new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end $$;
create trigger on_auth_user_verified after insert or update of email_confirmed_at, email on auth.users
  for each row execute function private.handle_user_verified();

-- Public intake: normalise, enforce initial state, limit repeat submissions.
create function private.guard_intake() returns trigger
language plpgsql security definer set search_path = '' as $$
declare recent int;
begin
  new.email := lower(trim(new.email));
  new.user_id := (select auth.uid());
  new.status := case when tg_table_name = 'enquiries' then 'new' else 'pending' end;
  new.assigned_to := null;
  perform pg_advisory_xact_lock(hashtext(tg_table_name || new.email));
  execute format('select count(*) from public.%I where lower(email) = $1 and created_at > now() - interval ''1 hour''', tg_table_name)
    into recent using new.email;
  if recent >= 5 then raise exception 'rate_limited' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger guard_intake before insert on public.enquiries for each row execute function private.guard_intake();

create function private.guard_consultation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.scheduled_at := null;
  if new.preferred_date <= (now() at time zone 'Asia/Kolkata')::date
     or new.preferred_date > (now() at time zone 'Asia/Kolkata')::date + 90 then
    raise exception 'invalid_date' using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger guard_intake before insert on public.consultation_requests for each row execute function private.guard_intake();
create trigger guard_when before insert on public.consultation_requests for each row execute function private.guard_consultation();

create function private.check_assignees() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.designer_id is not null and (tg_op = 'INSERT' or new.designer_id is distinct from old.designer_id)
     and not exists (select 1 from public.profiles where id = new.designer_id and role in ('designer', 'admin')) then
    raise exception 'designer_id must reference a designer' using errcode = '23514'; end if;
  if new.manager_id is not null and (tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id)
     and not exists (select 1 from public.profiles where id = new.manager_id and role in ('project_manager', 'admin')) then
    raise exception 'manager_id must reference a project manager' using errcode = '23514'; end if;
  return new;
end $$;
create trigger check_assignees before insert or update on public.projects for each row execute function private.check_assignees();

create function private.check_lead_assignee() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.assigned_to is not null and new.assigned_to is distinct from old.assigned_to
     and not exists (select 1 from public.profiles where id = new.assigned_to and role <> 'customer') then
    raise exception 'assigned_to must reference a staff member' using errcode = '23514'; end if;
  return new;
end $$;
create trigger check_lead_assignee before update on public.enquiries for each row execute function private.check_lead_assignee();
create trigger check_lead_assignee before update on public.consultation_requests for each row execute function private.check_lead_assignee();

-- Totals are computed here; only the customer can record a response; accepted quotations are frozen.
create function private.guard_quotation() returns trigger
language plpgsql security definer set search_path = '' as $$
declare item jsonb; running numeric := 0;
begin
  for item in select * from jsonb_array_elements(new.items) loop
    if coalesce((item ->> 'qty')::numeric, -1) < 0 or coalesce((item ->> 'rate')::numeric, -1) < 0
       or coalesce(item ->> 'description', '') = '' then
      raise exception 'invalid quotation item' using errcode = '23514'; end if;
    running := running + round((item ->> 'qty')::numeric * (item ->> 'rate')::numeric, 2);
  end loop;
  new.total := running;
  if new.project_id is not null and not exists (
    select 1 from public.projects where id = new.project_id and customer_id = new.customer_id) then
    raise exception 'project does not belong to this customer' using errcode = '23514'; end if;
  if tg_op = 'INSERT' then
    if new.status in ('accepted', 'declined', 'revision_requested') then
      raise exception 'only the customer can respond' using errcode = '42501'; end if;
  else
    if new.status in ('accepted', 'declined', 'revision_requested') and new.status <> old.status
       and (select auth.uid()) is distinct from new.customer_id then
      raise exception 'only the customer can respond' using errcode = '42501'; end if;
    if old.status = 'accepted' and (new.items, new.status, new.customer_id, new.title, new.file_path, new.notes, new.valid_until)
       is distinct from (old.items, old.status, old.customer_id, old.title, old.file_path, old.notes, old.valid_until) then
      raise exception 'accepted quotations cannot be changed' using errcode = '42501'; end if;
  end if;
  return new;
end $$;
create trigger guard_quotation before insert or update on public.quotations for each row execute function private.guard_quotation();

create function public.respond_to_quotation(quotation_id uuid, response text, note text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if response not in ('accepted', 'declined', 'revision_requested') then
    raise exception 'invalid response' using errcode = '22023'; end if;
  update public.quotations
     set status = response::public.quotation_status, response_note = left(note, 2000), responded_at = now()
   where id = quotation_id and customer_id = (select auth.uid()) and status = 'shared'
     and (response <> 'accepted' or valid_until is null or valid_until >= (now() at time zone 'Asia/Kolkata')::date);
  if not found then raise exception 'quotation not available' using errcode = 'P0002'; end if;
end $$;

create function public.set_user_role(target uuid, new_role public.app_role) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  if target = (select auth.uid()) then raise exception 'you cannot change your own role' using errcode = '42501'; end if;
  update public.profiles set role = new_role where id = target;
  if not found then raise exception 'user not found' using errcode = 'P0002'; end if;
end $$;

-- ---------------------------------------------------------- notifications
create function private.notify(uid uuid, t text, b text, h text) returns void
language sql security definer set search_path = '' as $$
  insert into public.notifications (user_id, title, body, href) select uid, t, b, h where uid is not null
$$;
create function private.notify_event() returns trigger
language plpgsql security definer set search_path = '' as $$
declare owner uuid;
begin
  if tg_table_name = 'enquiries' then
    if new.status <> old.status and new.status in ('contacted', 'proposal') then
      perform private.notify(new.user_id, 'Your enquiry has moved forward', 'Our team has reviewed your request.', '/account/enquiries'); end if;
  elsif tg_table_name = 'consultation_requests' then
    if new.status <> old.status or (new.status = 'confirmed' and new.scheduled_at is distinct from old.scheduled_at) then
      perform private.notify(new.user_id,
        case new.status when 'confirmed' then 'Consultation confirmed' when 'cancelled' then 'Consultation cancelled'
          when 'completed' then 'Consultation completed' else 'Consultation updated' end,
        coalesce(to_char(new.scheduled_at at time zone 'Asia/Kolkata', 'FMDD Mon YYYY, HH12:MI am'), ''), '/account/consultations'); end if;
  elsif tg_table_name = 'projects' then
    if tg_op = 'INSERT' then
      perform private.notify(new.customer_id, 'Your project is open', new.title, '/account/projects/' || new.id);
    elsif new.status <> old.status then
      perform private.notify(new.customer_id, 'Project stage changed', new.title, '/account/projects/' || new.id); end if;
  elsif tg_table_name in ('project_updates', 'project_milestones') then
    if new.is_published and (tg_op = 'INSERT' or not old.is_published) then
      select customer_id into owner from public.projects where id = new.project_id;
      perform private.notify(owner, case tg_table_name when 'project_updates' then 'New project update' else 'New project milestone' end,
        new.title, '/account/projects/' || new.project_id); end if;
  elsif tg_table_name = 'project_documents' then
    if new.is_shared and (tg_op = 'INSERT' or not old.is_shared) then
      select customer_id into owner from public.projects where id = new.project_id;
      perform private.notify(owner, 'Document shared with you', new.name, '/account/projects/' || new.project_id); end if;
  elsif tg_table_name = 'quotations' then
    if new.status = 'shared' and (tg_op = 'INSERT' or old.status <> 'shared') then
      perform private.notify(new.customer_id, 'Quotation ready to review', new.title, '/account/quotations/' || new.id);
    elsif tg_op = 'UPDATE' and new.status <> old.status and new.status in ('accepted', 'declined', 'revision_requested') then
      perform private.notify(new.created_by, 'Quotation ' || replace(new.status::text, '_', ' '), new.title, '/admin/quotations/' || new.id); end if;
  end if;
  return new;
end $$;
create trigger notify_event after update on public.enquiries for each row execute function private.notify_event();
create trigger notify_event after update on public.consultation_requests for each row execute function private.notify_event();
create trigger notify_event after insert or update on public.projects for each row execute function private.notify_event();
create trigger notify_event after insert or update on public.project_updates for each row execute function private.notify_event();
create trigger notify_event after insert or update on public.project_milestones for each row execute function private.notify_event();
create trigger notify_event after insert or update on public.project_documents for each row execute function private.notify_event();
create trigger notify_event after insert or update on public.quotations for each row execute function private.notify_event();
