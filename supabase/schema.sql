-- Esquema sugerido para la migración a Supabase (no se usa todavía en el MVP).
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text, is_admin boolean not null default false, created_at timestamptz default now()
);
create table questions (
  id text primary key, text text not null, option_a text not null, option_b text not null,
  emoji_a text, emoji_b text, category text not null, level smallint check (level between 1 and 5),
  active boolean not null default true, created_at timestamptz default now()
);
create table votes (
  id bigserial primary key, question_id text references questions(id),
  voter_id uuid,            -- null = anónimo; usar un id anónimo de dispositivo
  choice char(1) check (choice in ('A','B')), created_at timestamptz default now(),
  unique (question_id, voter_id)
);
create view question_tallies as
  select question_id, count(*) filter (where choice='A') votes_a, count(*) filter (where choice='B') votes_b
  from votes group by question_id;
create table rooms (code char(6) primary key, host_id uuid, question_ids text[] not null, created_at timestamptz default now());
create table room_answers (
  room_code char(6) references rooms(code), player_name text not null, answers text not null, created_at timestamptz default now(),
  primary key (room_code, player_name)
);
-- RLS: lectura pública de questions/question_tallies; insert de votes solo vía RPC cast_vote;
-- escritura de questions solo si profiles.is_admin. Nunca expongas la service_role key en el frontend.

-- ───────── Modo Fiesta en vivo ─────────
-- Ya implementado: ejecuta supabase/party_live.sql (tablas privadas + funciones RPC + reglas de secreto de votos).
-- Es independiente de este archivo: no necesitas nada de arriba para jugar en vivo.
