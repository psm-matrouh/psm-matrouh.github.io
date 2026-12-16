-- ============================================================
-- مسابقة رمضان — ٣٠ ليلة سلامة
-- migration إضافي فقط: جداول جديدة + دوال جديدة. مفيش أي تعديل
-- على أي جدول موجود. كل حاجة بتتنفّذ من خلال security definer.
-- آمن لإعادة التشغيل (create ... if not exists / create or replace).
-- ============================================================

create table if not exists public.ramadan_nights (
  id uuid primary key default gen_random_uuid(),
  day_no int not null unique check (day_no between 1 and 30),
  title text not null default '',
  video_url text,
  vote_question text,
  vote_a text,
  vote_b text,
  vote_correct char(1) check (vote_correct in ('a','b')),
  vote_reason text,
  opens_at timestamptz,
  closes_at timestamptz,
  status text not null default 'draft' check (status in ('draft','published','locked')),
  keywords_suggest boolean not null default true,
  trial boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ramadan_questions (
  id uuid primary key default gen_random_uuid(),
  night_id uuid not null references public.ramadan_nights(id) on delete cascade,
  ord int not null check (ord between 1 and 4),
  kind text not null check (kind in ('mcq4','mcq3','text')),
  prompt text not null default '',
  options jsonb not null default '[]'::jsonb,
  correct char(1),
  keywords text[] not null default '{}',
  points numeric not null default 2,
  created_at timestamptz not null default now(),
  unique (night_id, ord)
);

create table if not exists public.ramadan_players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  facility_id uuid,
  device_fp text not null,
  created_at timestamptz not null default now(),
  unique (phone)
);

create table if not exists public.ramadan_entries (
  id uuid primary key default gen_random_uuid(),
  night_id uuid not null references public.ramadan_nights(id) on delete cascade,
  player_id uuid not null references public.ramadan_players(id) on delete cascade,
  device_fp text not null,
  vote char(1) check (vote in ('a','b')),
  submitted_at timestamptz not null default now(),
  unique (night_id, device_fp)
);

create table if not exists public.ramadan_answers (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.ramadan_entries(id) on delete cascade,
  question_id uuid not null references public.ramadan_questions(id) on delete cascade,
  choice char(1),
  text_answer text check (text_answer is null or char_length(text_answer) <= 200),
  score numeric,
  graded_by uuid,
  graded_at timestamptz,
  note text,
  unique (entry_id, question_id)
);

alter table public.ramadan_nights    enable row level security;
alter table public.ramadan_questions enable row level security;
alter table public.ramadan_players   enable row level security;
alter table public.ramadan_entries   enable row level security;
alter table public.ramadan_answers   enable row level security;
-- مفيش أي policy: القراءة والكتابة كلها من الدوال تحت (security definer).

create index if not exists ramadan_entries_night on public.ramadan_entries(night_id);
create index if not exists ramadan_answers_entry on public.ramadan_answers(entry_id);
create index if not exists ramadan_entries_fp on public.ramadan_entries(device_fp);

-- ---------- helpers ----------
create or replace function public.ramadan_is_master()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select p.role from public.profiles p where p.id = auth.uid()), '') in ('master_admin','super_admin');
$$;

-- ---------- admin: list + save ----------
create or replace function public.ramadan_admin_list()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  return coalesce((
    select jsonb_agg(s.j order by s.day_no)
    from (
      select n.day_no, jsonb_build_object(
        'day_no', n.day_no, 'title', n.title, 'status', n.status, 'trial', n.trial,
        'video_url', n.video_url, 'vote_question', n.vote_question,
        'vote_a', n.vote_a, 'vote_b', n.vote_b, 'vote_correct', n.vote_correct,
        'vote_reason', n.vote_reason, 'opens_at', n.opens_at, 'closes_at', n.closes_at,
        'keywords_suggest', n.keywords_suggest,
        'questions', (select coalesce(jsonb_agg(jsonb_build_object(
              'ord', q.ord, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options,
              'correct', q.correct, 'keywords', to_jsonb(q.keywords), 'points', q.points
            ) order by q.ord), '[]'::jsonb)
          from public.ramadan_questions q where q.night_id = n.id),
        'votes', (select count(*) from public.ramadan_entries e where e.night_id = n.id),
        'pending', (select count(*) from public.ramadan_answers a
                      join public.ramadan_entries e2 on e2.id = a.entry_id
                      join public.ramadan_questions q2 on q2.id = a.question_id
                    where e2.night_id = n.id and q2.kind = 'text' and a.score is null)
      ) as j
      from public.ramadan_nights n
    ) s
  ), '[]'::jsonb);
end $$;

create or replace function public.ramadan_admin_save_night(p_day int, p jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; q jsonb;
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  if p_day < 1 or p_day > 30 then raise exception 'bad_day'; end if;

  insert into public.ramadan_nights(day_no,title,video_url,vote_question,vote_a,vote_b,vote_correct,vote_reason,opens_at,closes_at,keywords_suggest,updated_at)
  values (p_day, coalesce(p->>'title',''), nullif(p->>'video_url',''),
          nullif(p->>'vote_question',''), nullif(p->>'vote_a',''), nullif(p->>'vote_b',''),
          nullif(p->>'vote_correct',''), nullif(p->>'vote_reason',''),
          nullif(p->>'opens_at','')::timestamptz, nullif(p->>'closes_at','')::timestamptz,
          coalesce((p->>'keywords_suggest')::boolean, true), now())
  on conflict (day_no) do update set
    title = excluded.title, video_url = excluded.video_url,
    vote_question = excluded.vote_question, vote_a = excluded.vote_a, vote_b = excluded.vote_b,
    vote_correct = excluded.vote_correct, vote_reason = excluded.vote_reason,
    opens_at = excluded.opens_at, closes_at = excluded.closes_at,
    keywords_suggest = excluded.keywords_suggest, updated_at = now()
  returning id into v_id;

  for q in select * from jsonb_array_elements(coalesce(p->'questions','[]'::jsonb)) loop
    insert into public.ramadan_questions(night_id,ord,kind,prompt,options,correct,keywords,points)
    values (v_id, (q->>'ord')::int, coalesce(q->>'kind','mcq4'), coalesce(q->>'prompt',''),
            coalesce(q->'options','[]'::jsonb), nullif(q->>'correct',''),
            coalesce((select array_agg(x) from jsonb_array_elements_text(coalesce(q->'keywords','[]'::jsonb)) x), '{}'),
            coalesce((q->>'points')::numeric, 2))
    on conflict (night_id,ord) do update set
      kind = excluded.kind, prompt = excluded.prompt, options = excluded.options,
      correct = excluded.correct, keywords = excluded.keywords, points = excluded.points;
  end loop;

  delete from public.ramadan_questions
   where night_id = v_id
     and ord > coalesce(jsonb_array_length(coalesce(p->'questions','[]'::jsonb)), 0);

  return v_id;
end $$;

create or replace function public.ramadan_admin_set_status(p_day int, p_status text, p_trial boolean default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  if p_status not in ('draft','published','locked') then raise exception 'bad_status'; end if;
  update public.ramadan_nights
     set status = p_status,
         trial = coalesce(p_trial, trial),
         updated_at = now()
   where day_no = p_day;
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

-- ---------- public (participant) ----------
create or replace function public.ramadan_public_night(p_day int, p_trial boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n public.ramadan_nights;
begin
  select * into n from public.ramadan_nights where day_no = p_day;
  if n.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if not (n.status in ('published','locked') or (p_trial and n.trial)) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;
  return jsonb_build_object(
    'ok', true, 'day_no', n.day_no, 'title', n.title, 'video_url', n.video_url,
    'vote_question', n.vote_question, 'vote_a', n.vote_a, 'vote_b', n.vote_b,
    'vote_reason', n.vote_reason, 'status', n.status,
    'opens_at', n.opens_at, 'closes_at', n.closes_at,
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('ord', q.ord, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options) order by q.ord)
      from public.ramadan_questions q where q.night_id = n.id), '[]'::jsonb)
  );
end $$;

create or replace function public.ramadan_join(p_name text, p_phone text, p_facility uuid, p_fp text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if coalesce(trim(p_name),'') = '' or coalesce(trim(p_phone),'') = '' or coalesce(trim(p_fp),'') = '' then
    raise exception 'missing_fields';
  end if;
  insert into public.ramadan_players(name, phone, facility_id, device_fp)
  values (trim(p_name), trim(p_phone), p_facility, trim(p_fp))
  on conflict (phone) do update set name = excluded.name, facility_id = excluded.facility_id, device_fp = excluded.device_fp
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.ramadan_submit(p_day int, p_fp text, p_vote char(1), p_answers jsonb, p_trial boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n public.ramadan_nights; v_player uuid; v_entry uuid; a jsonb; q public.ramadan_questions; v_score numeric;
begin
  select * into n from public.ramadan_nights where day_no = p_day;
  if n.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if not (n.status = 'published' or (p_trial and n.trial)) then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;
  if n.closes_at is not null and now() > n.closes_at and not p_trial then
    return jsonb_build_object('ok', false, 'error', 'closed');
  end if;

  select id into v_player from public.ramadan_players where device_fp = trim(p_fp) order by created_at desc limit 1;
  if v_player is null then return jsonb_build_object('ok', false, 'error', 'not_registered'); end if;

  insert into public.ramadan_entries(night_id, player_id, device_fp, vote)
  values (n.id, v_player, trim(p_fp), p_vote)
  on conflict (night_id, device_fp) do nothing
  returning id into v_entry;
  if v_entry is null then return jsonb_build_object('ok', false, 'error', 'already'); end if;

  for a in select * from jsonb_array_elements(coalesce(p_answers,'[]'::jsonb)) loop
    select * into q from public.ramadan_questions where night_id = n.id and ord = (a->>'ord')::int;
    if q.id is null then continue; end if;
    if q.kind = 'text' then
      insert into public.ramadan_answers(entry_id, question_id, text_answer)
      values (v_entry, q.id, left(coalesce(a->>'text',''), 200));
    else
      v_score := case when q.correct is not null and (a->>'choice') = q.correct then q.points else 0 end;
      insert into public.ramadan_answers(entry_id, question_id, choice, score)
      values (v_entry, q.id, nullif(a->>'choice',''), v_score);
    end if;
  end loop;

  return jsonb_build_object('ok', true);
end $$;

-- ---------- admin: grading (شاشة تصحيح الليلة) ----------
create or replace function public.ramadan_admin_answers(p_day int)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'answer_id', a.id, 'ord', q.ord, 'prompt', q.prompt, 'kind', q.kind,
      'text', a.text_answer, 'choice', a.choice, 'score', a.score, 'note', a.note,
      'points', q.points, 'keywords', to_jsonb(q.keywords),
      'name', pl.name, 'facility', f.name_ar
    ) order by q.ord, pl.name)
    from public.ramadan_answers a
    join public.ramadan_entries e on e.id = a.entry_id
    join public.ramadan_questions q on q.id = a.question_id
    join public.ramadan_players pl on pl.id = e.player_id
    left join public.facilities f on f.id = pl.facility_id
    join public.ramadan_nights n on n.id = e.night_id
    where n.day_no = p_day), '[]'::jsonb);
end $$;

create or replace function public.ramadan_admin_grade(p_answer uuid, p_score numeric, p_note text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  update public.ramadan_answers
     set score = p_score, note = p_note, graded_by = auth.uid(), graded_at = now()
   where id = p_answer;
  get diagnostics v_n = row_count;
  return v_n > 0;
end $$;

-- ---------- trial ----------
create or replace function public.ramadan_trial_reset()
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_entries int; v_players int;
begin
  if not public.ramadan_is_master() then raise exception 'not_allowed'; end if;
  delete from public.ramadan_entries where night_id in (select id from public.ramadan_nights where trial);
  get diagnostics v_entries = row_count;
  delete from public.ramadan_players where id not in (select player_id from public.ramadan_entries);
  get diagnostics v_players = row_count;
  return jsonb_build_object('entries', v_entries, 'players', v_players);
end $$;

grant execute on function public.ramadan_public_night(int, boolean) to anon, authenticated;
grant execute on function public.ramadan_join(text, text, uuid, text) to anon, authenticated;
grant execute on function public.ramadan_submit(int, text, char, jsonb, boolean) to anon, authenticated;
grant execute on function public.ramadan_admin_list() to authenticated;
grant execute on function public.ramadan_admin_save_night(int, jsonb) to authenticated;
grant execute on function public.ramadan_admin_set_status(int, text, boolean) to authenticated;
grant execute on function public.ramadan_admin_answers(int) to authenticated;
grant execute on function public.ramadan_admin_grade(uuid, numeric, text) to authenticated;
grant execute on function public.ramadan_trial_reset() to authenticated;
