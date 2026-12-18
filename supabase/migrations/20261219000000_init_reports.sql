-- Laporan, data chat sementara, catatan antara, bagian laporan, dan log biaya LLM.
-- Semua akses lewat server dengan secret key; RLS aktif tanpa policy.

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  public_id text not null unique,
  persona text not null check (persona in ('mas-topik', 'mbak-gendis')),
  category text not null,
  language text not null default 'id' check (language in ('id', 'en')),
  status text not null default 'queued' check (status in ('queued', 'processing', 'done', 'failed')),
  stage text,
  progress int not null default 0 check (progress between 0 and 100),
  error_code text,
  chat_name text,
  me text not null,
  message_count int not null,
  participants jsonb not null,
  stats jsonb,
  title text,
  grade text,
  next_ideas jsonb not null default '[]'::jsonb,
  filler_pool jsonb not null default '[]'::jsonb,
  validation jsonb,
  unlocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '1 month'
);

create index if not exists reports_status_created_idx on reports (status, created_at);
create index if not exists reports_expires_idx on reports (expires_at);

create trigger reports_set_updated_at before update on reports
  for each row execute function set_updated_at();

create table if not exists report_chats (
  report_id uuid primary key references reports (id) on delete cascade,
  participants jsonb not null,
  messages jsonb not null,
  expires_at timestamptz not null default now() + interval '1 month'
);

create index if not exists report_chats_expires_idx on report_chats (expires_at);

create table if not exists report_notes (
  report_id uuid not null references reports (id) on delete cascade,
  idx int not null,
  notes jsonb not null,
  primary key (report_id, idx)
);

create table if not exists report_sections (
  report_id uuid not null references reports (id) on delete cascade,
  position int not null,
  key text not null,
  title text,
  subtitle text,
  teaser text,
  is_free boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'done')),
  blocks jsonb not null default '[]'::jsonb,
  primary key (report_id, position)
);

-- Biaya per tahap. Tanpa isi prompt atau response. Tetap ada setelah laporan dihapus.
create table if not exists llm_calls (
  id bigint generated always as identity primary key,
  report_id uuid references reports (id) on delete set null,
  stage text not null,
  model text not null,
  message_count int,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cache_read_tokens int not null default 0,
  cache_write_tokens int not null default 0,
  duration_ms int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists llm_calls_report_idx on llm_calls (report_id);

alter table reports enable row level security;
alter table report_chats enable row level security;
alter table report_notes enable row level security;
alter table report_sections enable row level security;
alter table llm_calls enable row level security;

-- Menghapus data yang sudah kedaluwarsa. Dipanggil berkala oleh pg_cron (migrasi berikutnya).
create or replace function purge_expired() returns void
language sql as $$
  delete from report_chats where expires_at < now();
  delete from reports where expires_at < now();
$$;
