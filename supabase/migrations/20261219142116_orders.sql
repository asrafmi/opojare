-- Order pembayaran (docs/payment-ipaymu.md). Tanpa data pribadi: nama, HP, dan email pembeli tidak disimpan.
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  -- set null: catatan transaksi tetap ada setelah laporan dihapus, buat pembukuan.
  report_id uuid references reports (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed')),
  amount int not null check (amount > 0),
  provider_session_id text,
  provider_transaction_id text unique,
  payment_url text,
  channel text,
  fee int,
  paid_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists orders_one_pending_idx on orders (report_id) where status = 'pending';
create index if not exists orders_report_idx on orders (report_id);

create or replace trigger orders_set_updated_at before update on orders
  for each row execute function set_updated_at();

alter table orders enable row level security;
revoke all on orders from anon, authenticated;

-- Order jadi paid dan laporan terbuka dalam satu transaksi. Aman dipanggil berulang.
-- 'orphan' = uangnya masuk tapi laporannya sudah dihapus, perlu ditangani manual.
create or replace function mark_order_paid(p_order_id uuid, p_transaction_id text, p_channel text, p_fee int)
returns text
language plpgsql as $$
declare
  v_report uuid;
begin
  update orders
     set status = 'paid', provider_transaction_id = p_transaction_id, channel = p_channel, fee = p_fee, paid_at = now()
   where id = p_order_id and status <> 'paid'
  returning report_id into v_report;

  if not found then
    return 'already';
  end if;
  if v_report is null then
    return 'orphan';
  end if;
  update reports set unlocked = true where id = v_report;
  return 'paid';
end;
$$;

-- Fungsi baru bisa dipanggil siapa pun secara bawaan, jadi dibatasi ke server.
revoke execute on function mark_order_paid(uuid, text, text, int) from public, anon, authenticated;
grant execute on function mark_order_paid(uuid, text, text, int) to service_role;
