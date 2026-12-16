-- إضافة على migration مسابقة رمضان: قايمة المستشفيات + عدّاد التصويت
-- (إضافي فقط)

create or replace function public.ramadan_facilities()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name_ar) order by f.name_ar), '[]'::jsonb)
  from public.facilities f
  where coalesce(f.status, '') <> 'archived';
$$;

grant execute on function public.ramadan_facilities() to anon, authenticated;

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
    'votes_a', (select count(*) from public.ramadan_entries e where e.night_id = n.id and e.vote = 'a'),
    'votes_b', (select count(*) from public.ramadan_entries e where e.night_id = n.id and e.vote = 'b'),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('ord', q.ord, 'kind', q.kind, 'prompt', q.prompt, 'options', q.options) order by q.ord)
      from public.ramadan_questions q where q.night_id = n.id), '[]'::jsonb)
  );
end $$;

grant execute on function public.ramadan_public_night(int, boolean) to anon, authenticated;
