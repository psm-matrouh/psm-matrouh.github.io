-- محكمة التدريب: إيقاف مؤقت + إضافة دقيقة (شاشة المضيف)
alter table mk_rooms add column if not exists paused_at timestamptz;

create or replace function mk_host_state(p_code text, p_token text) returns jsonb language plpgsql security definer set search_path=public as $$
declare r mk_rooms;
begin
  select * into r from mk_rooms where code=p_code and host_token=p_token;
  if not found then raise exception 'bad room'; end if;
  return jsonb_build_object(
    'room', jsonb_build_object('code',r.code,'status',r.status,'case_idx',r.case_idx,'case_started',r.case_started,'paused_at',r.paused_at),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'joined_at',t.joined_at) order by t.joined_at) from mk_teams t where t.room_code=r.code),'[]'::jsonb),
    'answers', coalesce((select jsonb_agg(jsonb_build_object('team_id',a.team_id,'case_idx',a.case_idx,'verdict',a.verdict,'evidence',a.evidence,'diagnosis',a.diagnosis,'court',a.court,'reason',a.reason,'ms_left',a.ms_left,'reason_pts',a.reason_pts)) from mk_answers a where a.room_code=r.code),'[]'::jsonb)
  );
end $$;

create or replace function mk_team_state(p_code text, p_token text) returns jsonb language plpgsql security definer set search_path=public as $$
declare r mk_rooms; t mk_teams; a mk_answers;
begin
  select * into t from mk_teams where room_code=p_code and token=p_token;
  if not found then raise exception 'bad team'; end if;
  select * into r from mk_rooms where code=p_code;
  select * into a from mk_answers where team_id=t.id and case_idx=r.case_idx;
  return jsonb_build_object(
    'team', jsonb_build_object('id',t.id,'name',t.name),
    'room', jsonb_build_object('status',r.status,'case_idx',r.case_idx,'case_started',r.case_started,'paused_at',r.paused_at),
    'answer', case when a.id is null then null else jsonb_build_object('verdict',a.verdict,'evidence',a.evidence,'diagnosis',a.diagnosis,'court',a.court,'reason',a.reason) end
  );
end $$;

create or replace function mk_host_set(p_code text, p_token text, p_status text, p_case_idx int) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_rooms set status=p_status,
    case_idx=coalesce(p_case_idx,case_idx),
    case_started=case when p_status='case' then now() else case_started end,
    paused_at=case when p_status='case' then null else paused_at end
  where code=p_code;
end $$;

create or replace function mk_pause(p_code text, p_token text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_rooms set status='paused', paused_at=now() where code=p_code and status='case';
end $$;

create or replace function mk_resume(p_code text, p_token text) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_rooms set case_started=case_started+(now()-paused_at), paused_at=null, status='case'
  where code=p_code and status='paused' and paused_at is not null;
end $$;

create or replace function mk_extend(p_code text, p_token text, p_secs int) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_rooms set case_started=case_started+(greatest(0,least(600,p_secs))||' seconds')::interval where code=p_code;
end $$;

grant execute on function mk_pause, mk_resume, mk_extend to anon, authenticated;
