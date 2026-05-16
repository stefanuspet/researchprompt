@AGENTS.md

# CLAUDE.md — Seedance Prompt Playbook

## Project Overview

Platform dokumentasi private untuk research prompt Seedance 2.0.
Baca PRD-lean.md untuk detail fitur, schema, dan pages.

---

## Stack & Versions

- **Next.js 15** — App Router, Server Components by default
- **Tailwind CSS v4** — tidak ada tailwind.config.js, semua via CSS
- **Supabase** — Auth + PostgreSQL + Storage (thumbnail)
- **Cloudflare R2** — video storage via presigned URL
- **pnpm** — package manager, jangan pakai npm/yarn
- **TypeScript** — strict mode, tidak ada `any`

---

## Commands

```bash
pnpm dev          # development
pnpm build        # production build
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
```

---

## Project Structure

```
/
├── app/                    # Next.js App Router
│   ├── (auth)/             # login, invite — no sidebar layout
│   ├── (dashboard)/        # semua halaman authenticated — pakai sidebar layout
│   └── api/                # API routes
├── components/             # shared components
├── content/docs/           # file .md dokumentasi playbook
├── lib/
│   ├── supabase/
│   │   ├── client.ts       # createBrowserClient
│   │   ├── server.ts       # createServerClient
│   │   └── middleware.ts   # updateSession
│   └── r2.ts               # S3Client untuk Cloudflare R2
├── middleware.ts            # auth guard + role check
└── .env.local
```

---

## Coding Conventions

### General

- Gunakan **Server Components** by default
- Tambah `'use client'` hanya kalau butuh: hooks, event handlers, browser API
- Semua data fetching di Server Component atau Server Action
- Tidak ada `useEffect` untuk fetch data — pakai server component

### TypeScript

- Strict mode aktif
- Tidak ada `any` — pakai `unknown` kalau terpaksa
- Definisikan type untuk semua Supabase response
- Gunakan `Database` type yang di-generate dari Supabase

### Naming

- Components: PascalCase (`TrialCard.tsx`)
- Hooks: camelCase dengan prefix `use` (`useVote.ts`)
- Utils: camelCase (`formatDate.ts`)
- Constants: UPPER_SNAKE_CASE
- Database columns: snake_case (sesuai Supabase)
- CSS classes: Tailwind utility classes only

### File Structure per Component

```
components/
└── trial-card/
    ├── index.tsx           # export utama
    └── trial-card.tsx      # implementasi
```

Atau single file kalau simple: `components/trial-card.tsx`

### Supabase Pattern

```typescript
// Server Component — gunakan server client
import { createServerClient } from "@/lib/supabase/server";

// Client Component — gunakan browser client
import { createBrowserClient } from "@/lib/supabase/client";

// Selalu handle error dari Supabase
const { data, error } = await supabase.from("trials").select();
if (error) throw new Error(error.message);
```

### Server Actions

```typescript
"use server";
import { createServerClient } from "@/lib/supabase/server";

export async function submitVote(trialId: string) {
  const supabase = createServerClient();
  // validasi session dulu
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Unauthorized");
  // lanjut logic
}
```

### API Routes

```typescript
// app/api/r2/presigned-url/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // selalu validasi auth dulu
  // return NextResponse.json(...)
}
```

---

## Auth & Middleware

### Middleware

- Protect semua route kecuali `/login` dan `/invite/[token]`
- Check role untuk admin routes — redirect ke `/` kalau bukan admin
- Gunakan `updateSession` dari `lib/supabase/middleware.ts`

### Role Check Pattern

```typescript
// di server component atau server action
const { data: profile } = await supabase
  .from("profiles")
  .select("role")
  .eq("id", session.user.id)
  .single();

if (profile?.role !== "admin") redirect("/");
```

---

## Supabase RLS Policies

Semua tabel harus punya RLS aktif. Pattern:

```sql
-- trials: semua authenticated user bisa read
-- hanya owner yang bisa insert
-- tidak ada update/delete dari client

alter table trials enable row level security;

create policy "authenticated can read trials"
on trials for select
to authenticated
using (true);

create policy "users can insert own trials"
on trials for insert
to authenticated
with check (auth.uid() = user_id);

-- votes: sama
alter table votes enable row level security;

create policy "authenticated can read votes"
on votes for select
to authenticated
using (true);

create policy "users can insert own votes"
on votes for insert
to authenticated
with check (auth.uid() = user_id);
```

---

## Cloudflare R2 Pattern

```typescript
// lib/r2.ts
import { S3Client } from "@aws-sdk/client-s3";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

// Generate presigned URL untuk upload langsung dari browser
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function generatePresignedUrl(key: string) {
  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: key,
    ContentType: "video/mp4",
  });
  return getSignedUrl(r2, command, { expiresIn: 3600 });
}
```

---

## Environment Variables

Semua env vars ada di `.env.example`. Jangan hardcode nilai apapun.
Gunakan `process.env.VARIABLE_NAME!` untuk server-side.
Gunakan `process.env.NEXT_PUBLIC_VARIABLE_NAME` untuk client-side.

---

## UI & Styling

### Design System

- **Dark theme** — background `#0a0a0f`, surface `#13131a`
- **Accent** — violet `#7c6af7`
- **Font display** — Syne (bold, heading)
- **Font body** — DM Sans (readable, body text)
- Import font via `next/font/google`

### Tailwind v4 Notes

- Tidak ada `tailwind.config.js` — konfigurasi via `@theme` di CSS
- Gunakan CSS variables untuk custom colors
- Contoh setup di `app/globals.css`:

```css
@import "tailwindcss";

@theme {
  --color-bg: #0a0a0f;
  --color-surface: #13131a;
  --color-accent: #7c6af7;
  --font-display: "Syne", sans-serif;
  --font-body: "DM Sans", sans-serif;
}
```

### Component Rules

- Gunakan `shadcn/ui` untuk base components (button, input, dialog, tabs)
- Custom styling via Tailwind utility classes
- Tidak ada inline styles kecuali dynamic values
- Responsive: mobile-first, sidebar jadi drawer di mobile

### Style Badge Colors

```typescript
export const STYLE_COLORS = {
  ugc: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  "product-showcase": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "talking-head": "bg-green-500/20 text-green-300 border-green-500/30",
  lifestyle: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "before-after": "bg-pink-500/20 text-pink-300 border-pink-500/30",
  demo: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  unboxing: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  skit: "bg-red-500/20 text-red-300 border-red-500/30",
  reaction: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  comparison: "bg-gray-500/20 text-gray-300 border-gray-500/30",
} as const;
```

---

## What NOT To Do

- ❌ Jangan pakai `npm` atau `yarn` — pakai `pnpm`
- ❌ Jangan pakai `useEffect` untuk data fetching
- ❌ Jangan hardcode credentials atau URL
- ❌ Jangan skip RLS di Supabase
- ❌ Jangan pakai `any` di TypeScript
- ❌ Jangan buat halaman tanpa auth check
- ❌ Jangan upload video ke Supabase Storage — pakai R2
- ❌ Jangan pakai `tailwind.config.js` — ini Tailwind v4
- ❌ Jangan over-engineer — ini tools internal, bukan SaaS publik

---

## Setup Order untuk Claude Code

1. Setup project `pnpm create next-app`
2. Install dependencies
3. Setup Supabase client (server + browser + middleware)
4. Setup middleware.ts auth guard
5. Buat database schema + RLS + trigger (lihat `docs/DATABASE.md`)
6. Setup Cloudflare R2 client (lihat `docs/R2.md`)
7. Build layout + sidebar
8. Build pages satu per satu sesuai urutan di PRD
9. Copy file `.md` dari `seedance-playbook/` ke `content/docs/`
