# DATABASE.md — Supabase Schema

## Setup Order

1. Jalankan SQL di bawah **secara berurutan** di Supabase SQL Editor
2. Aktifkan RLS per tabel
3. Buat RLS policies
4. Buat function + trigger untuk auto-approve voting
5. Buat admin user manual di Supabase Auth dashboard

---

## 1. Extensions

```sql
-- Pastikan uuid extension aktif
create extension if not exists "uuid-ossp";
```

---

## 2. Tabel `profiles`

```sql
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  role text not null default 'client' check (role in ('admin', 'client')),
  created_at timestamptz not null default now()
);

-- Auto-create profile saat user baru register/dibuat
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure handle_new_user();
```

---

## 3. Tabel `trials`

```sql
create table trials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  prompt_text text not null,
  style text not null check (style in (
    'ugc',
    'product-showcase',
    'talking-head',
    'lifestyle',
    'before-after',
    'demo',
    'unboxing',
    'skit',
    'reaction',
    'comparison'
  )),
  product_name text,
  video_url text,
  notes text,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  vote_count int not null default 0,
  created_at timestamptz not null default now()
);
```

---

## 4. Tabel `votes`

```sql
create table votes (
  id uuid primary key default gen_random_uuid(),
  trial_id uuid not null references trials(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (trial_id, user_id)  -- 1 user hanya bisa vote 1x per trial
);
```

---

## 5. Function & Trigger Auto-Approve

```sql
-- Function: update vote_count + auto-approve kalau > 50% total user
create or replace function handle_vote()
returns trigger as $$
declare
  total_users int;
  current_votes int;
begin
  -- hitung vote terbaru untuk trial ini
  select count(*) into current_votes
  from votes
  where trial_id = NEW.trial_id;

  -- hitung total semua user terdaftar
  select count(*) into total_users
  from profiles;

  -- update vote_count dan status di trials
  update trials
  set
    vote_count = current_votes,
    status = case
      when current_votes > (total_users * 0.5) then 'approved'
      else status
    end
  where id = NEW.trial_id;

  return NEW;
end;
$$ language plpgsql security definer;

-- Trigger: jalankan setiap ada vote baru
create trigger on_vote_inserted
after insert on votes
for each row execute procedure handle_vote();
```

---

## 6. Row Level Security (RLS)

### `profiles`

```sql
alter table profiles enable row level security;

-- User bisa baca semua profile (untuk keperluan tampilan nama)
create policy "authenticated can read profiles"
on profiles for select
to authenticated
using (true);

-- User hanya bisa update profile sendiri
create policy "users can update own profile"
on profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);
```

### `trials`

```sql
alter table trials enable row level security;

-- Semua authenticated user bisa baca semua trial
create policy "authenticated can read trials"
on trials for select
to authenticated
using (true);

-- User hanya bisa insert trial milik sendiri
create policy "users can insert own trials"
on trials for insert
to authenticated
with check (auth.uid() = user_id);

-- Tidak ada update/delete dari client
-- Update hanya lewat trigger (vote_count + status) — pakai security definer
```

### `votes`

```sql
alter table votes enable row level security;

-- Semua authenticated user bisa baca semua votes
create policy "authenticated can read votes"
on votes for select
to authenticated
using (true);

-- User hanya bisa insert vote milik sendiri
create policy "users can insert own votes"
on votes for insert
to authenticated
with check (auth.uid() = user_id);
```

---

## 7. Indexes

```sql
-- Untuk filter trials by style dan status (sering dipakai di dashboard)
create index idx_trials_style on trials(style);
create index idx_trials_status on trials(status);
create index idx_trials_user_id on trials(user_id);
create index idx_trials_created_at on trials(created_at desc);
create index idx_trials_vote_count on trials(vote_count desc);

-- Untuk check apakah user sudah vote trial tertentu
create index idx_votes_trial_user on votes(trial_id, user_id);
```

---

## 8. TypeScript Types

Generate otomatis dari Supabase CLI:

```bash
pnpm supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/database.types.ts
```

Atau definisikan manual di `lib/supabase/database.types.ts`:

```typescript
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: "admin" | "client";
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: "admin" | "client";
          created_at?: string;
        };
        Update: {
          full_name?: string | null;
          role?: "admin" | "client";
        };
      };
      trials: {
        Row: {
          id: string;
          user_id: string;
          prompt_text: string;
          style: TrialStyle;
          product_name: string | null;
          video_url: string | null;
          notes: string | null;
          status: "pending" | "approved";
          vote_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          prompt_text: string;
          style: TrialStyle;
          product_name?: string | null;
          video_url?: string | null;
          notes?: string | null;
          status?: "pending" | "approved";
          vote_count?: number;
          created_at?: string;
        };
        Update: {
          video_url?: string | null;
          notes?: string | null;
        };
      };
      votes: {
        Row: {
          id: string;
          trial_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          trial_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: never;
      };
    };
  };
};

export type TrialStyle =
  | "ugc"
  | "product-showcase"
  | "talking-head"
  | "lifestyle"
  | "before-after"
  | "demo"
  | "unboxing"
  | "skit"
  | "reaction"
  | "comparison";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Trial = Database["public"]["Tables"]["trials"]["Row"];
export type Vote = Database["public"]["Tables"]["votes"]["Row"];
```

---

## 9. Setup Admin User

Setelah schema selesai, buat admin user manual:

1. Buka **Supabase Dashboard → Authentication → Users**
2. Klik **"Add user"** → isi email + password
3. Buka **SQL Editor**, jalankan:

```sql
-- Set role admin untuk user yang baru dibuat
-- Ganti email dengan email admin yang baru dibuat
update profiles
set role = 'admin'
where email = 'admin@email.com';
```

4. Untuk tambah client user — ulangi langkah 1–2, tidak perlu update role (default sudah `client`)

---

## 10. Query yang Sering Dipakai

### Dashboard — ambil semua trials dengan info uploader

```sql
select
  t.*,
  p.full_name as uploader_name,
  p.email as uploader_email
from trials t
join profiles p on p.id = t.user_id
order by t.created_at desc;
```

### Cek apakah user sudah vote trial tertentu

```sql
select exists (
  select 1 from votes
  where trial_id = $1
  and user_id = $2
) as has_voted;
```

### Ambil trials pending yang belum divote user ini

```sql
select t.*
from trials t
where t.status = 'pending'
and t.id not in (
  select trial_id from votes where user_id = $1
)
order by t.vote_count desc;
```

### Total user (untuk hitung threshold voting)

```sql
select count(*) as total from profiles;
```
