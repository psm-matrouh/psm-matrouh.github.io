-- محكمة التدريب: تخزين الغرف والفرق والإجابات (الحساب في الواجهة من mahkama.js)
create table if not exists mk_rooms(
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  host_token text not null,
  host_id uuid,
  status text not null default 'lobby',        -- lobby | case | reveal | final | end
  case_idx int not null default 0,             -- 0..4
  case_started timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists mk_teams(
  id uuid primary key default gen_random_uuid(),
  room_code text not null references mk_rooms(code) on delete cascade,
  name text not null,
  token text not null,
  joined_at timestamptz not null default now(),
  unique(room_code,name)
);
create table if not exists mk_answers(
  id uuid primary key default gen_random_uuid(),
  room_code text not null,
  team_id uuid not null references mk_teams(id) on delete cascade,
  case_idx int not null,
  verdict text, evidence int, diagnosis text, court text, reason text,
  ms_left int, reason_pts int not null default 0,
  submitted_at timestamptz not null default now(),
  unique(team_id,case_idx)
);
alter table mk_rooms enable row level security;
alter table mk_teams enable row level security;
alter table mk_answers enable row level security;
revoke all on mk_rooms, mk_teams, mk_answers from anon, authenticated;

create or replace function mk_new_room() returns jsonb language plpgsql security definer set search_path=public as $$
declare c text; t text; i int:=0;
begin
  loop
    i:=i+1;
    c:=lpad((floor(random()*900000)+100000)::int::text,6,'0');
    exit when not exists(select 1 from mk_rooms r where r.code=c);
    if i>200 then raise exception 'code space'; end if;
  end loop;
  t:=replace(gen_random_uuid()::text,'-','');
  insert into mk_rooms(code,host_token,host_id) values(c,t,auth.uid());
  return jsonb_build_object('code',c,'token',t);
end $$;

create or replace function mk_host_state(p_code text, p_token text) returns jsonb language plpgsql security definer set search_path=public as $$
declare r mk_rooms;
begin
  select * into r from mk_rooms where code=p_code and host_token=p_token;
  if not found then raise exception 'bad room'; end if;
  return jsonb_build_object(
    'room', jsonb_build_object('code',r.code,'status',r.status,'case_idx',r.case_idx,'case_started',r.case_started),
    'teams', coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'joined_at',t.joined_at) order by t.joined_at) from mk_teams t where t.room_code=r.code),'[]'::jsonb),
    'answers', coalesce((select jsonb_agg(jsonb_build_object('team_id',a.team_id,'case_idx',a.case_idx,'verdict',a.verdict,'evidence',a.evidence,'diagnosis',a.diagnosis,'court',a.court,'reason',a.reason,'ms_left',a.ms_left,'reason_pts',a.reason_pts)) from mk_answers a where a.room_code=r.code),'[]'::jsonb)
  );
end $$;

create or replace function mk_host_set(p_code text, p_token text, p_status text, p_case_idx int) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_rooms set status=p_status,
    case_idx=coalesce(p_case_idx,case_idx),
    case_started=case when p_status='case' then now() else case_started end
  where code=p_code;
end $$;

create or replace function mk_join(p_code text, p_name text) returns jsonb language plpgsql security definer set search_path=public as $$
declare t text; tid uuid; nm text;
begin
  nm:=left(trim(coalesce(p_name,'')),60);
  if length(nm)<2 then raise exception 'name'; end if;
  if not exists(select 1 from mk_rooms where code=p_code) then raise exception 'no room'; end if;
  select tk.id, tk.token into tid, t from mk_teams tk where tk.room_code=p_code and tk.name=nm;
  if found then return jsonb_build_object('team_id',tid,'token',t,'name',nm); end if;
  t:=left(replace(gen_random_uuid()::text,'-',''),24);
  insert into mk_teams(room_code,name,token) values(p_code,nm,t) returning id into tid;
  return jsonb_build_object('team_id',tid,'token',t,'name',nm);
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
    'room', jsonb_build_object('status',r.status,'case_idx',r.case_idx,'case_started',r.case_started),
    'answer', case when a.id is null then null else jsonb_build_object('verdict',a.verdict,'evidence',a.evidence,'diagnosis',a.diagnosis,'court',a.court,'reason',a.reason) end
  );
end $$;

create or replace function mk_submit(p_code text, p_token text, p_case_idx int, p_verdict text, p_evidence int, p_diagnosis text, p_court text, p_reason text) returns jsonb language plpgsql security definer set search_path=public as $$
declare t mk_teams; r mk_rooms; left_ms int;
begin
  select * into t from mk_teams where room_code=p_code and token=p_token;
  if not found then raise exception 'bad team'; end if;
  select * into r from mk_rooms where code=p_code;
  if r.status<>'case' or r.case_idx<>p_case_idx then raise exception 'closed'; end if;
  left_ms:=greatest(0, 360 - extract(epoch from (now()-r.case_started))::int);
  insert into mk_answers(room_code,team_id,case_idx,verdict,evidence,diagnosis,court,reason,ms_left)
  values(p_code,t.id,p_case_idx,p_verdict,p_evidence,p_diagnosis,p_court,left(p_reason,400),left_ms)
  on conflict (team_id,case_idx) do nothing;
  return jsonb_build_object('ok',true,'ms_left',left_ms);
end $$;

create or replace function mk_reason_point(p_code text, p_token text, p_team uuid, p_case_idx int, p_pts int) returns void language plpgsql security definer set search_path=public as $$
begin
  if not exists(select 1 from mk_rooms where code=p_code and host_token=p_token) then raise exception 'bad room'; end if;
  update mk_answers set reason_pts=greatest(0,least(10,p_pts)) where room_code=p_code and team_id=p_team and case_idx=p_case_idx;
end $$;

grant execute on function mk_new_room, mk_host_state, mk_host_set, mk_join, mk_team_state, mk_submit, mk_reason_point to anon, authenticated;
