# PRD — Seedance Prompt Playbook

## What Is This

Platform dokumentasi private untuk research prompt Seedance 2.0.
Digunakan oleh owner (admin) dan klien terpilih.

---

## Tech Stack

| Layer           | Tech                    |
| --------------- | ----------------------- |
| Frontend        | Next.js 15 (App Router) |
| Styling         | Tailwind CSS v4         |
| Auth            | Supabase Auth           |
| Database        | Supabase PostgreSQL     |
| Video Storage   | Cloudflare R2           |
| Deploy          | Vercel                  |
| Package Manager | pnpm                    |

---

## Roles

| Role     | Akses                                                    |
| -------- | -------------------------------------------------------- |
| `admin`  | Semua akses + ikut vote                                  |
| `client` | Baca docs + upload trial + lihat semua trial + ikut vote |

Admin buat akun client manual via Supabase dashboard — tidak perlu fitur invite.

---

## Database Schema

### `profiles`

```sql
id uuid references auth.users primary key
email text
full_name text
role text default 'client'  -- 'admin' | 'client'
created_at timestamptz default now()
```

### `trials`

```sql
id uuid primary key default gen_random_uuid()
user_id uuid references profiles(id)
prompt_text text not null
style text not null          -- ugc | product-showcase | talking-head | lifestyle | before-after | demo | unboxing | skit | reaction | comparison
product_name text
video_url text               -- Cloudflare R2 URL
notes text                   -- catatan bebas
status text default 'pending' -- 'pending' | 'approved'
vote_count int default 0     -- di-update via trigger
created_at timestamptz default now()
```

### `votes`

```sql
id uuid primary key default gen_random_uuid()
trial_id uuid references trials(id) on delete cascade
user_id uuid references profiles(id)
created_at timestamptz default now()
unique (trial_id, user_id)   -- 1 user 1 vote per trial
```

---

## Auto-Approve Logic

Threshold: `vote_count > total_users * 0.5` (strictly more than 50%)

Dengan 2 user → butuh **2 votes** untuk auto-approve (kedua pihak harus setuju).

Dihandle via Supabase Database Function + Trigger:

```sql
create or replace function handle_vote()
returns trigger as $$
declare
  total_users int;
  current_votes int;
begin
  select count(*) into current_votes
  from votes where trial_id = NEW.trial_id;

  select count(*) into total_users from profiles;

  update trials
  set
    vote_count = current_votes,
    status = case when current_votes > (total_users * 0.5) then 'approved' else status end
  where id = NEW.trial_id;

  return NEW;
end;
$$ language plpgsql;

create trigger on_vote_inserted
after insert on votes
for each row execute procedure handle_vote();
```

---

## Pages

```
/login                → Login page
/                     → Dashboard — ringkasan + shortcut ke dua section
/docs                 → Index dokumentasi (sidebar)
/docs/[slug]          → Halaman docs individual (render markdown)
/tutorial             → Panduan pakai system prompt di GPT/Claude/Gemini
/trials               → Index trial — dua tab: "Needs Vote" | "Approved"
/trials/new           → Upload trial baru
/trials/[id]          → Detail trial + video player + tombol vote
/admin/trials         → Semua trial + manual override status
```

### Halaman `/trials` — Two Tab Layout

**Tab 1: Needs Vote** — trial berstatus `pending`, diurutkan dari vote terbanyak ke paling sedikit. Tombol vote prominent di tiap card.

**Tab 2: Approved ✅** — trial berstatus `approved`, diurutkan dari terbaru. Read-only, tidak ada tombol vote.

Keduanya bisa difilter by style/category.

---

## Features

### 1. Auth

- Login email + password via Supabase
- Middleware protect semua halaman kecuali /login
- Admin buat akun client manual di Supabase dashboard

### 2. Dokumentasi

- Konten docs disimpan sebagai file `.md` di `/content/docs/`
- Render server-side pakai `gray-matter` + `remark`
- Sidebar navigasi sesuai struktur folder
- Copy prompt 1 klik untuk code block di dalam docs

### 3. Tutorial Page

- Static, tidak perlu database
- Konten:
  - System prompt lengkap yang bisa di-copy 1 klik
  - Step-by-step cara paste ke ChatGPT, Claude, Gemini (dengan screenshot placeholder)
  - Contoh cara describe produk ke AI
  - Tips kalau hasil prompt kurang sesuai

### 4. Upload Trial

- Form: prompt text + style (dropdown) + product name + notes + upload video
- Style options: UGC, Product Showcase, Talking Head, Lifestyle, Before-After, Demo, Unboxing, Skit, Reaction, Comparison
- Video upload ke Cloudflare R2 via presigned URL (langsung dari browser)
- Max video size: 500MB, format: MP4/MOV/WEBM
- Progress bar saat upload
- Status awal: `pending`

### 5. Voting & Auto-Approve

- Semua user bisa vote tiap trial — 1 vote per user per trial
- Tombol vote di halaman `/trials/[id]`
- Progress bar: `vote_count / total_users * 100%`
- Auto-approve via Supabase trigger saat votes ≥ 50% total user
- Status badge: `Pending` (abu) | `Approved ✅` (hijau)
- Tombol berubah jadi "Voted ✓" setelah vote

### 6. Browse & Filter Trial

- Dashboard tampilkan semua trial semua user
- Filter by: style, status (pending/approved)
- Sort by: terbaru, vote terbanyak
- Trial card: thumbnail, style badge, product name, uploader, vote count, status

### 7. Style Badge Colors

| Style            | Warna  |
| ---------------- | ------ |
| UGC              | Violet |
| Product Showcase | Blue   |
| Talking Head     | Green  |
| Lifestyle        | Orange |
| Before-After     | Pink   |
| Demo/How-to      | Teal   |
| Unboxing         | Yellow |
| Skit             | Red    |
| Reaction         | Purple |
| Comparison       | Gray   |

---

## API Routes

```
GET  /api/r2/presigned-url      → Generate presigned URL upload ke R2
POST /api/trials                → Simpan trial setelah video uploaded
POST /api/trials/[id]/vote      → Submit vote
```

---

## Folder Structure

```
/
├── app/
│   ├── login/page.tsx
│   ├── layout.tsx
│   ├── page.tsx                      ← dashboard
│   ├── docs/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── tutorial/page.tsx
│   ├── trials/
│   │   ├── new/page.tsx
│   │   └── [id]/page.tsx
│   ├── admin/trials/page.tsx
│   └── api/
│       ├── r2/presigned-url/route.ts
│       ├── trials/route.ts
│       └── trials/[id]/vote/route.ts
├── components/
│   ├── sidebar-nav.tsx
│   ├── copy-button.tsx
│   ├── video-player.tsx
│   ├── file-upload.tsx
│   ├── trial-card.tsx
│   ├── vote-button.tsx
│   ├── style-badge.tsx
│   └── vote-progress.tsx
├── content/docs/                     ← semua file .md playbook
│   ├── prompt-rules/
│   ├── style-library/
│   ├── constraints-bank/
│   └── ...
├── lib/
│   ├── supabase/client.ts
│   ├── supabase/server.ts
│   └── r2.ts
└── middleware.ts
```

---

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

NEXT_PUBLIC_APP_URL=
```

---

## Out of Scope

- CMS edit docs (edit .md langsung di repo)
- Search
- Komentar
- Notifikasi email
- Invitation system
- Analytics
