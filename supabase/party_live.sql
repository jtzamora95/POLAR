-- ════════════════════════════════════════════════════════════════════
--  POLAR · Modo Fiesta EN VIVO  (pegar completo en Supabase → SQL Editor → Run)
--  Se puede ejecutar varias veces sin romper nada.
--
--  Diseño de seguridad:
--   • Las tablas NO tienen políticas de lectura/escritura para el rol anónimo:
--     nadie puede hacer `select * from party_votes` desde la API.
--   • Todo pasa por funciones (RPC) que validan nombre + token del jugador.
--   • Los votos de la ronda en curso NO se pueden leer hasta que se revela.
--   • Los tokens viven en una tabla privada (party_secrets) y nunca se devuelven.
--   • Las salas se borran solas pasado 1 día (se limpia al crear una nueva).
-- ════════════════════════════════════════════════════════════════════

create table if not exists party_rooms (
  code          text primary key,
  host          text not null,
  intensity     text not null check (intensity in ('suave','picante','sinfiltro')),
  total_rounds  smallint not null default 0,
  current_round smallint not null default 0,
  phase         text not null default 'lobby' check (phase in ('lobby','voting','reveal','end')),
  rounds        jsonb not null default '[]'::jsonb,
  skips_left    smallint not null default 3,
  created_at    timestamptz not null default now()
);

create table if not exists party_players (
  room_code  text not null references party_rooms(code) on delete cascade,
  name       text not null,
  voted_idx  smallint not null default -1,
  joined_at  timestamptz not null default now(),
  primary key (room_code, name)
);

create table if not exists party_secrets (
  room_code text not null,
  name      text not null,
  token     text not null,
  primary key (room_code, name),
  foreign key (room_code, name) references party_players(room_code, name) on delete cascade
);

create table if not exists party_votes (
  room_code text not null,
  round_idx smallint not null,
  voter     text not null,
  choice    char(1) not null check (choice in ('A','B')),
  primary key (room_code, round_idx, voter),
  foreign key (room_code, voter) references party_players(room_code, name) on delete cascade
);

-- RLS activado y SIN políticas = ningún acceso directo desde la API pública.
alter table party_rooms   enable row level security;
alter table party_players enable row level security;
alter table party_secrets enable row level security;
alter table party_votes   enable row level security;
revoke all on party_rooms, party_players, party_secrets, party_votes from anon, authenticated;

-- ───────────── helpers internos ─────────────
create or replace function _party_auth(p_code text, p_name text, p_token text)
returns party_rooms language plpgsql security definer set search_path = public as $$
declare r party_rooms;
begin
  select * into r from party_rooms where code = upper(p_code) for update;
  if not found then raise exception 'room_not_found'; end if;
  if not exists (select 1 from party_secrets s where s.room_code = r.code and s.name = p_name and s.token = p_token) then
    raise exception 'bad_player';
  end if;
  return r;
end $$;
revoke all on function _party_auth(text, text, text) from public, anon, authenticated;

-- ───────────── crear sala ─────────────
create or replace function create_party_room(p_host text, p_token text, p_intensity text, p_total int)
returns text language plpgsql security definer set search_path = public as $$
declare v_code text; v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; i int;
begin
  p_host := btrim(coalesce(p_host, ''));
  if char_length(p_host) < 1 or char_length(p_host) > 14 then raise exception 'bad_name'; end if;
  if p_token is null or char_length(p_token) < 16 or char_length(p_token) > 80 then raise exception 'bad_token'; end if;
  if p_intensity not in ('suave','picante','sinfiltro') then raise exception 'bad_intensity'; end if;
  if p_total < 4 or p_total > 30 then raise exception 'bad_total'; end if;

  delete from party_rooms where created_at < now() - interval '1 day';   -- limpieza

  loop
    v_code := '';
    for i in 1..5 loop v_code := v_code || substr(v_alpha, 1 + floor(random() * length(v_alpha))::int, 1); end loop;
    exit when not exists (select 1 from party_rooms where code = v_code);
  end loop;

  insert into party_rooms(code, host, intensity, total_rounds) values (v_code, p_host, p_intensity, p_total);
  insert into party_players(room_code, name) values (v_code, p_host);
  insert into party_secrets(room_code, name, token) values (v_code, p_host, p_token);
  return v_code;
end $$;

-- ───────────── unirse (o reconectarse) ─────────────
create or replace function join_party_room(p_code text, p_name text, p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms; v_tok text;
begin
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) < 1 or char_length(p_name) > 14 then raise exception 'bad_name'; end if;
  if p_token is null or char_length(p_token) < 16 or char_length(p_token) > 80 then raise exception 'bad_token'; end if;
  select * into r from party_rooms where code = upper(p_code) for update;
  if not found then raise exception 'room_not_found'; end if;

  select token into v_tok from party_secrets where room_code = r.code and lower(name) = lower(p_name);
  if found then
    if v_tok = p_token then return; end if;           -- el mismo celular se reconecta
    raise exception 'name_taken';
  end if;
  if r.phase <> 'lobby' then raise exception 'already_started'; end if;
  if (select count(*) from party_players where room_code = r.code) >= 12 then raise exception 'room_full'; end if;

  insert into party_players(room_code, name) values (r.code, p_name);
  insert into party_secrets(room_code, name, token) values (r.code, p_name, p_token);
end $$;

-- ───────────── salir del lobby ─────────────
create or replace function leave_party_room(p_code text, p_name text, p_token text)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms;
begin
  r := _party_auth(p_code, p_name, p_token);
  if r.phase <> 'lobby' then return; end if;
  if r.host = p_name then delete from party_rooms where code = r.code;
  else delete from party_players where room_code = r.code and name = p_name; end if;
end $$;

-- ───────────── empezar (solo anfitrión) ─────────────
-- p_rounds lo arma el anfitrión con el motor del juego (buildRounds) cuando la lista de jugadores ya está cerrada.
create or replace function start_party(p_code text, p_name text, p_token text, p_rounds jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms; n int;
begin
  r := _party_auth(p_code, p_name, p_token);
  if r.host <> p_name then raise exception 'not_host'; end if;
  if r.phase <> 'lobby' then return; end if;
  if (select count(*) from party_players where room_code = r.code) < 2 then raise exception 'need_players'; end if;
  if jsonb_typeof(p_rounds) <> 'array' then raise exception 'bad_rounds'; end if;
  n := jsonb_array_length(p_rounds);
  if n < 4 or n > 30 or n < r.total_rounds then raise exception 'bad_rounds'; end if;
  update party_rooms set rounds = p_rounds, total_rounds = r.total_rounds, phase = 'voting', current_round = 0 where code = r.code;
end $$;

-- ───────────── votar (secreto, definitivo) ─────────────
create or replace function cast_party_vote(p_code text, p_name text, p_token text, p_idx int, p_choice text)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms; voted int; total int;
begin
  r := _party_auth(p_code, p_name, p_token);
  if p_choice not in ('A','B') then raise exception 'bad_choice'; end if;
  if r.phase <> 'voting' or p_idx <> r.current_round then raise exception 'stale_round'; end if;

  insert into party_votes(room_code, round_idx, voter, choice) values (r.code, p_idx, p_name, p_choice)
    on conflict do nothing;
  update party_players set voted_idx = p_idx where room_code = r.code and name = p_name;

  select count(*) into voted from party_votes where room_code = r.code and round_idx = p_idx;
  select count(*) into total from party_players where room_code = r.code;
  if voted >= total then update party_rooms set phase = 'reveal' where code = r.code; end if;
end $$;

-- ───────────── revelar ya (cualquiera; por si alguien se desconectó) ─────────────
create or replace function reveal_party_round(p_code text, p_name text, p_token text, p_idx int)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms;
begin
  r := _party_auth(p_code, p_name, p_token);
  if r.phase = 'voting' and r.current_round = p_idx then
    update party_rooms set phase = 'reveal' where code = r.code;
  end if;
end $$;

-- ───────────── siguiente ronda (idempotente: si dos aprietan a la vez, avanza una sola) ─────────────
create or replace function next_party_round(p_code text, p_name text, p_token text, p_from int)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms;
begin
  r := _party_auth(p_code, p_name, p_token);
  if r.phase <> 'reveal' or r.current_round <> p_from then return; end if;
  if p_from + 1 >= r.total_rounds then
    update party_rooms set phase = 'end' where code = r.code;
  else
    update party_rooms set current_round = p_from + 1, phase = 'voting' where code = r.code;
  end if;
end $$;

-- ───────────── cambiar dilema (3 por partida; reinicia los votos de esa ronda) ─────────────
create or replace function skip_party_round(p_code text, p_name text, p_token text, p_idx int, p_round jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare r party_rooms;
begin
  r := _party_auth(p_code, p_name, p_token);
  if r.phase <> 'voting' or r.current_round <> p_idx or r.skips_left <= 0 then return; end if;
  if jsonb_typeof(p_round) <> 'object' then raise exception 'bad_rounds'; end if;
  delete from party_votes where room_code = r.code and round_idx = p_idx;
  update party_players set voted_idx = -1 where room_code = r.code and voted_idx = p_idx;
  update party_rooms
     set rounds = jsonb_set(rounds, array[p_idx::text], p_round), skips_left = skips_left - 1
   where code = r.code;
end $$;

-- ───────────── foto completa de la sala (lo único que lee el cliente) ─────────────
-- Los votos solo salen de rondas ya reveladas.
create or replace function party_snapshot(p_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r party_rooms; v_players jsonb; v_votes jsonb;
begin
  select * into r from party_rooms where code = upper(p_code);
  if not found then return null; end if;

  select coalesce(jsonb_agg(jsonb_build_object('name', name, 'votedIdx', voted_idx) order by joined_at), '[]'::jsonb)
    into v_players from party_players where room_code = r.code;

  select coalesce(jsonb_object_agg(round_idx::text, m), '{}'::jsonb) into v_votes from (
    select round_idx, jsonb_object_agg(voter, choice) as m
      from party_votes
     where room_code = r.code and (round_idx < r.current_round or r.phase in ('reveal','end'))
     group by round_idx
  ) t;

  return jsonb_build_object(
    'code', r.code, 'host', r.host, 'intensity', r.intensity, 'totalRounds', r.total_rounds,
    'currentRound', r.current_round, 'phase', r.phase, 'rounds', r.rounds, 'skipsLeft', r.skips_left,
    'players', v_players, 'votes', v_votes);
end $$;

grant execute on function create_party_room(text, text, text, int)       to anon, authenticated;
grant execute on function join_party_room(text, text, text)               to anon, authenticated;
grant execute on function leave_party_room(text, text, text)              to anon, authenticated;
grant execute on function start_party(text, text, text, jsonb)            to anon, authenticated;
grant execute on function cast_party_vote(text, text, text, int, text)    to anon, authenticated;
grant execute on function reveal_party_round(text, text, text, int)       to anon, authenticated;
grant execute on function next_party_round(text, text, text, int)         to anon, authenticated;
grant execute on function skip_party_round(text, text, text, int, jsonb)  to anon, authenticated;
grant execute on function party_snapshot(text)                            to anon, authenticated;
