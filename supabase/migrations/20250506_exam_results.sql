-- Stores the result of the Dutch intake exam for each applicant.
-- One row per user (unique constraint enforces no retakes).

create table if not exists exam_results (
  id               uuid        primary key default gen_random_uuid(),
  user_id          uuid        not null references auth.users(id) on delete cascade,
  completed_at     timestamptz not null default now(),

  -- Scores
  total_score      integer     not null,
  max_score        integer     not null,
  section_scores   jsonb       not null, -- { luister_a1: {score, max}, ... }

  -- Written answers stored verbatim for manual review
  written_answers  jsonb       not null, -- { schrijf_a1_sentences, schrijf_a1_free, schrijf_a2_email }

  -- Anti-cheat
  tab_switches     integer     not null default 0,
  flagged          boolean     not null default false,

  -- Enforce one submission per user
  unique (user_id)
);

-- Only the authenticated user can read their own result
alter table exam_results enable row level security;

create policy "users can read own exam result"
  on exam_results for select
  using (auth.uid() = user_id);

-- Inserts are done via service role (API route), not by the user directly
