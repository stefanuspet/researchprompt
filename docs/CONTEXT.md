# CONTEXT.md — Seedance Prompt Playbook

## Siapa yang Bikin Ini

Stefra (stefra.id) — software house solo founder berbasis di Yogyakarta, Indonesia.
Builder: Justiee / Stefra.

---

## Kenapa Dibangun

Seedance 2.0 adalah AI video generator yang bisa generate iklan produk berkualitas tinggi.
Tapi untuk hasil yang konsisten, prompt harus ditulis dengan struktur yang benar —
salah struktur = video drift, artifact, lip sync rusak, dll.

Masalahnya:

- Klien tidak paham cara tulis prompt yang proper
- Hasil testing prompt tidak terdokumentasi — hilang di chat
- Tidak ada tempat untuk compare mana prompt yang works vs tidak
- Tidak ada sistem validasi komunal untuk tahu prompt mana yang layak dipakai

Platform ini dibangun untuk menyelesaikan semua masalah itu.

---

## Untuk Siapa

**Admin (owner):** Justiee / Stefra

- Kelola dokumentasi prompt guidelines
- Upload trial prompt sendiri
- Vote trial dari klien
- Lihat semua trial

**Client (klien terpilih):** 2–5 orang max, undangan manual

- Membaca panduan prompt (docs)
- Belajar cara pakai system prompt di GPT/Claude/Gemini
- Upload hasil testing prompt mereka sendiri + video hasilnya
- Vote trial milik orang lain
- Lihat trial yang sudah approved sebagai referensi

---

## Konteks Produk

### Seedance 2.0

- AI video generator buatan ByteDance
- Support native audio (video + suara dalam 1 generate)
- Input: text prompt + referensi gambar/video (@Image1, @Audio1, dll)
- Output: video MP4, max 15 detik, resolusi 2K
- Platform akses: Dreamina, ImagineArt, fal.ai, dll

### Struktur Prompt Seedance

Urutan wajib: `Subject → Action → Camera → Style → Constraints`
Detail ada di `/content/docs/prompt-rules/struktur-prompt.md`

### Style Video yang Didokumentasikan

10 style: UGC, Product Showcase, Talking Head, Lifestyle, Before-After,
Demo/How-to, Unboxing, Skit/Storytelling, Reaction, Comparison

---

## Konteks Teknis

### Kenapa Next.js + Supabase

- Stack yang sudah familiar untuk builder (Stefra)
- Supabase handle auth + database tanpa backend tambahan
- Next.js App Router = Server Components = data fetching clean tanpa boilerplate

### Kenapa Cloudflare R2 untuk Video

- Sudah dipakai di proyek Stefra lainnya (Solekita)
- Free tier 10GB — cukup untuk ~2.900 video @3.5MB
- Murah kalau penuh: $0.015/GB/bulan
- Upload langsung dari browser via presigned URL — tidak lewat server

### Kenapa Docs Disimpan sebagai File .md

- Tidak perlu CMS — edit langsung di repo, push, Vercel auto-deploy
- Markdown familiar untuk semua developer
- Mudah di-version control
- Tidak ada dependency tambahan

### Voting System

- 2 user terdaftar saat ini (admin + 1 klien)
- Threshold auto-approve: `vote_count > total_users * 0.5`
- Dengan 2 user → butuh 2 votes (100%) untuk approved
- Logic di Supabase trigger, bukan di aplikasi

---

## Skala & Ekspektasi

Ini **bukan SaaS publik** — ini tools internal untuk research bersama.

- User: 2–5 orang max
- Video yang diupload: estimasi 10–50 video/bulan
- Tidak perlu optimasi performa ekstrem
- Tidak perlu fitur enterprise

Prioritas utama: **simpel, cepat dipakai, tidak perlu training untuk klien.**

---

## Koneksi ke Proyek Lain (Stefra)

| Proyek          | Relevansi                                                      |
| --------------- | -------------------------------------------------------------- |
| Solekita        | Stack reference — sama-sama pakai Cloudflare R2 + Go + Next.js |
| Zanetuno        | Klien potensial yang butuh konten video produk                 |
| KonekID         | Klien potensial yang butuh konten video produk                 |
| bantuancode.com | Cashflow source — tidak terkait langsung                       |

---

## Apa yang Sudah Ada

File-file berikut sudah disiapkan sebelum coding dimulai:

```
PRD-lean.md           ← spesifikasi fitur lengkap
CLAUDE.md             ← coding rules dan conventions
CONTEXT.md            ← file ini
docs/DATABASE.md      ← SQL schema + RLS + trigger lengkap
docs/R2.md            ← setup Cloudflare R2
seedance-playbook/    ← semua file .md konten dokumentasi
                         (prompt-rules, style-library, constraints-bank, dll)
```

Konten dari `seedance-playbook/` di-copy ke `content/docs/` di dalam project.
