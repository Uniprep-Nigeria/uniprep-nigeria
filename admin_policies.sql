-- Run this in Supabase SQL Editor.
-- Public can read the lookup data used by the question manager.
grant select on public.subjects, public.topics, public.exam_years, public.questions to anon, authenticated;

drop policy if exists "Public can read subjects" on public.subjects;
create policy "Public can read subjects" on public.subjects for select to anon, authenticated using (true);

drop policy if exists "Public can read exam years" on public.exam_years;
create policy "Public can read exam years" on public.exam_years for select to anon, authenticated using (is_published = true);

drop policy if exists "Public can read published questions" on public.questions;
create policy "Public can read published questions" on public.questions for select to anon, authenticated using (is_published = true);

-- IMPORTANT:
-- Do NOT create an anonymous INSERT/UPDATE/DELETE policy for questions.
-- Admin authentication/authorization should be added before enabling writes.
