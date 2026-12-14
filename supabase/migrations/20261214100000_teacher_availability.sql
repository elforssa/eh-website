-- Teacher availability & preference form (/teacher-availability), first used for Term 2
-- (Jan 5th – March 13th, 2027). One row per submission; the term column lets the same
-- table be reused next term (update the classes list below and on the page).
--
-- Reuses the parent survey's rate-limit table and function
-- (public.parent_survey_rate_limits, public.check_parent_survey_rate_limit),
-- so the 30/hour per-IP limit is shared with /enquete and /enquete-adultes.
-- Does not touch parent_survey_responses or adult_survey_responses (they hold live answers).

create table public.teacher_availability_responses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  term text not null default 'T2 2026-27' check (char_length(term) between 2 and 40),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),

  age_groups text[] not null check (
    cardinality(age_groups) between 1 and 3
    and age_groups <@ array['young_learners', 'juniors', 'adults']::text[]
  ),
  classes text[] not null check (
    classes = array['none']::text[]
    or (
      cardinality(classes) between 1 and 8
      and classes <@ array[
        'tue_child1', 'tue_child3', 'tue_child5',
        'wed_child1', 'wed_junior7', 'wed_junior9',
        'fri_child3', 'fri_child5'
      ]::text[]
    )
  ),

  open_slots text check (char_length(open_slots) <= 2000),
  hours_per_week text not null check (char_length(trim(hours_per_week)) between 1 and 120),
  substitution text check (char_length(substitution) <= 2000),
  online boolean not null,
  one_to_one boolean not null,

  media_consent boolean not null,
  media_optout_reason text check (char_length(media_optout_reason) <= 2000),
  can_invoice boolean not null,
  collab_agreement boolean,
  term_commitment boolean not null,
  commitment_notes text check (char_length(commitment_notes) <= 2000),

  constraint media_optout_reason_when_disagree check (
    media_consent or char_length(trim(coalesce(media_optout_reason, ''))) > 0
  ),
  constraint collab_agreement_when_no_invoice check (
    (can_invoice and collab_agreement is null) or (not can_invoice and collab_agreement is not null)
  ),
  constraint commitment_notes_when_no_commitment check (
    term_commitment or char_length(trim(coalesce(commitment_notes, ''))) > 0
  )
);

create index teacher_availability_responses_term_idx
  on public.teacher_availability_responses (term, created_at desc);

alter table public.teacher_availability_responses enable row level security;
revoke all on public.teacher_availability_responses from public, anon, authenticated;
grant select, insert on public.teacher_availability_responses to service_role;

comment on table public.teacher_availability_responses is
  'Teacher availability & preferences per term (first used for Term 2, Jan–Mar 2027). Keep for the term; the class list on the page is term-specific.';

-- The rate-limit table and function are now shared with the teacher form too.
comment on table public.parent_survey_rate_limits is
  'Rate limiting shared by the parent and adult surveys (Nov 2026) and the teacher availability form. Drop only after all three response tables are dropped.';

comment on function public.check_parent_survey_rate_limit(text, integer, integer) is
  'Rate limit shared by the parent and adult surveys and the teacher availability form. Drop only after all three response tables are dropped.';
