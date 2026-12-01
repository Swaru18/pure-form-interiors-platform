-- Grants and Row Level Security. Nothing is reachable unless listed here.
do $$ declare t record; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('revoke all on public.%I from anon, authenticated', t.tablename);
    execute format('grant all on public.%I to service_role', t.tablename);
  end loop;
end $$;
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema private to anon, authenticated, service_role;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.my_role(), private.is_admin(), private.is_staff(), private.manages_leads(),
  private.edits_portfolio(), private.works_on(uuid), private.owns_project(uuid), private.works_with_customer(uuid),
  private.edits_quotation(uuid), private.can_read_document(text), private.can_write_document(text)
  to anon, authenticated, service_role;
revoke execute on function public.respond_to_quotation(uuid, text, text), public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.respond_to_quotation(uuid, text, text), public.set_user_role(uuid, public.app_role) to authenticated;

-- Published content
grant select on public.services, public.portfolio_projects, public.project_images, public.testimonials, public.faqs,
  public.site_settings, public.pricing_configurations to anon, authenticated;
grant insert, update, delete on public.services, public.portfolio_projects, public.project_images, public.testimonials,
  public.faqs, public.pricing_configurations to authenticated;
grant update on public.site_settings to authenticated;

create policy read_published on public.services for select using (is_published or private.is_staff());
create policy read_published on public.portfolio_projects for select using (is_published or private.is_staff());
create policy read_published on public.project_images for select using (
  exists (select 1 from public.portfolio_projects p where p.id = portfolio_project_id and (p.is_published or private.is_staff())));
create policy read_published on public.testimonials for select using ((is_published and is_approved) or private.is_admin());
create policy read_published on public.faqs for select using (is_published or private.is_admin());
create policy read_published on public.pricing_configurations for select using (is_published or private.is_admin());
create policy read_all on public.site_settings for select using (true);

create policy admin_write on public.services for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy admin_write on public.testimonials for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy admin_write on public.faqs for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy admin_write on public.pricing_configurations for all to authenticated using (private.is_admin()) with check (private.is_admin());
create policy admin_update on public.site_settings for update to authenticated using (private.is_admin()) with check (private.is_admin());
create policy portfolio_write on public.portfolio_projects for all to authenticated using (private.edits_portfolio()) with check (private.edits_portfolio());
create policy portfolio_write on public.project_images for all to authenticated using (private.edits_portfolio()) with check (private.edits_portfolio());

-- Profiles: the role column is not grantable to clients; see set_user_role().
grant select on public.profiles to authenticated;
grant update (full_name, phone, city, property_type) on public.profiles to authenticated;
create policy read_profiles on public.profiles for select to authenticated using (
  id = (select auth.uid()) or private.manages_leads() or private.works_with_customer(id)
  or (private.is_staff() and role <> 'customer'));
create policy update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Intake
grant insert (name, email, phone, city, service, property_type, area_sqft, budget_range, message, source)
  on public.enquiries to anon, authenticated;
grant insert (name, email, phone, city, project_type, property_type, area_sqft, mode, preferred_date, preferred_slot, message)
  on public.consultation_requests to anon, authenticated;
grant select on public.enquiries, public.consultation_requests to authenticated;
grant update (status, assigned_to) on public.enquiries to authenticated;
grant update (status, assigned_to, scheduled_at) on public.consultation_requests to authenticated;
create policy submit on public.enquiries for insert to anon, authenticated with check (status = 'new' and user_id is not distinct from (select auth.uid()));
create policy submit on public.consultation_requests for insert to anon, authenticated with check (status = 'pending' and user_id is not distinct from (select auth.uid()));
create policy read_own_or_lead on public.enquiries for select to authenticated using (
  user_id = (select auth.uid()) or private.manages_leads() or (private.is_staff() and assigned_to = (select auth.uid())));
create policy read_own_or_lead on public.consultation_requests for select to authenticated using (
  user_id = (select auth.uid()) or private.manages_leads() or (private.is_staff() and assigned_to = (select auth.uid())));
create policy lead_update on public.enquiries for update to authenticated using (private.manages_leads()) with check (private.manages_leads());
create policy lead_update on public.consultation_requests for update to authenticated using (private.manages_leads()) with check (private.manages_leads());

grant select, insert on public.staff_notes to authenticated;
create policy read_notes on public.staff_notes for select to authenticated using (
  private.manages_leads() or (private.is_staff() and author_id = (select auth.uid())));
create policy add_notes on public.staff_notes for insert to authenticated
  with check (private.manages_leads() and author_id = (select auth.uid()));

-- Projects
grant select, insert, update, delete on public.projects, public.project_milestones, public.project_updates, public.project_documents to authenticated;
create policy read_projects on public.projects for select to authenticated using (
  customer_id = (select auth.uid()) or private.is_admin()
  or (private.is_staff() and (select auth.uid()) in (designer_id, manager_id)));
create policy create_projects on public.projects for insert to authenticated with check (
  private.is_admin() or (private.manages_leads() and manager_id = (select auth.uid())));
create policy update_projects on public.projects for update to authenticated
  using (private.is_admin() or (private.manages_leads() and manager_id = (select auth.uid())))
  with check (private.is_admin() or (private.manages_leads() and manager_id = (select auth.uid())));
create policy delete_projects on public.projects for delete to authenticated using (private.is_admin());

create policy read_shared on public.project_milestones for select to authenticated using (
  private.works_on(project_id) or (is_published and private.owns_project(project_id)));
create policy read_shared on public.project_updates for select to authenticated using (
  private.works_on(project_id) or (is_published and private.owns_project(project_id)));
create policy read_shared on public.project_documents for select to authenticated using (
  private.works_on(project_id) or (is_shared and private.owns_project(project_id)));
create policy team_write on public.project_milestones for all to authenticated using (private.works_on(project_id)) with check (private.works_on(project_id));
create policy team_write on public.project_updates for all to authenticated using (private.works_on(project_id)) with check (private.works_on(project_id));
create policy team_write on public.project_documents for all to authenticated using (private.works_on(project_id)) with check (private.works_on(project_id));

-- Quotations
grant select on public.quotations to authenticated;
grant insert (customer_id, project_id, title, items, notes, valid_until, status) on public.quotations to authenticated;
grant update (customer_id, project_id, title, items, notes, valid_until, status, file_path) on public.quotations to authenticated;
create policy read_quotations on public.quotations for select to authenticated using (
  private.is_admin() or (private.is_staff() and (created_by = (select auth.uid()) or private.works_on(project_id)))
  or (status <> 'draft' and customer_id = (select auth.uid())));
create policy create_quotations on public.quotations for insert to authenticated with check (
  created_by = (select auth.uid()) and (private.is_admin() or (private.is_staff()
    and private.works_with_customer(customer_id) and (project_id is null or private.works_on(project_id)))));
create policy update_quotations on public.quotations for update to authenticated
  using (private.is_admin() or (private.is_staff() and (created_by = (select auth.uid()) or private.works_on(project_id))))
  with check (private.is_admin() or (private.is_staff() and private.works_with_customer(customer_id)
    and (created_by = (select auth.uid()) or private.works_on(project_id))));

-- Notifications: written only by triggers.
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
create policy read_own on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy mark_own on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
