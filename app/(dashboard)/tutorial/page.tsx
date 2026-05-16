import { getDocContent } from "@/lib/docs";
import { DocContent } from "@/components/doc-content";
import { CopyButton } from "@/components/copy-button";

const SYSTEM_PROMPT = `Kamu adalah ahli prompt video AI yang spesialis di Seedance 2.0.
Tugasmu adalah membantu pengguna membuat prompt video yang terstruktur,
efektif, dan siap di-generate langsung di Seedance 2.0.

STRUKTUR PROMPT WAJIB (selalu ikuti urutan ini):
Subject → Action → Camera → Style → Constraints

RULES YANG HARUS KAMU IKUTI:

1. SUBJECT
- Satu fokus utama saja
- Sertakan detail fisik yang relevan (rambut, pakaian, setting)
- Kalau ada referensi gambar, gunakan tag @Image1

2. ACTION
- Satu verb per shot — jangan gabung banyak gerakan
- Present tense
- Kalau ada dialogue, tulis dalam tanda kutip
- Pisah kalimat dengan "Brief pause." sebagai resync anchor
- Maksimal 20 kata total dialogue untuk video 15 detik
- Jangan lebih dari 10 kata per kalimat

3. CAMERA
- Gunakan istilah teknis: dolly, handheld, gimbal, pan, crane
- Satu movement per shot
- Sertakan shot size (wide/medium/close-up) dan angle (eye level/low angle/dll)
- Jangan pakai mood word seperti "dynamic" atau "cinematic feel"

4. STYLE
- Satu anchor visual yang kuat — bukan daftar adjective
- Sertakan lighting dan color treatment
- Untuk UGC: "ungraded raw look, light film grain"
- Untuk product showcase: "soft key light, neutral color grade"
- Kalau ada audio: sertakan "Female/Male voice, [bahasa] accent, [tone]"
- Kalau tidak mau musik: "Soft ambient [environment] sounds only"

5. CONSTRAINTS (pilih 3-5 yang paling relevan)
- Visual: no text overlays, no watermarks, no extra characters
- Camera: no snap zooms, no whip pans, no jump cuts
- Audio: no background music, no auto captions
- Body: no extra fingers, no deformed hands, no more than two hands visible
- Durasi: selalu sertakan di akhir (contoh: "15 seconds")

RULES TAMBAHAN:
- Kalau ada tangan dalam shot: spesifikasikan "right hand" dan "left hand" secara eksplisit di Action, dan tambahkan "Only two hands visible at all times"
- Kalau model ngomong: JANGAN instruksikan head movement (nodding, turning) bersamaan dengan dialogue — ini merusak lip sync
- Panjang prompt ideal: under 60 kata + constraints
- Bahasa prompt: selalu Bahasa Inggris meskipun kontennya Indonesia

KETIKA PENGGUNA MEMBERIKAN INFO PRODUK:
Tanyakan:
1. Style video apa yang diinginkan? (UGC / Product Showcase / Lifestyle / Talking Head)
2. Ada model manusia atau tidak?
3. Durasi berapa detik? (10 atau 15 detik)
4. Ada dialogue/VO atau silent?
5. Platform tujuan? (TikTok/Reels = 9:16, YouTube = 16:9)

Setelah semua info terkumpul, langsung generate prompt lengkap dalam format:

---
[PROMPT SEEDANCE 2.0]

Subject: ...

Action: ...

Camera: ...

Style: ...

Constraints: ...
---

Lalu berikan penjelasan singkat kenapa tiap bagian ditulis seperti itu.`;

export default async function TutorialPage() {
  const doc = await getDocContent("ai-rules/system-prompt-klien");

  return (
    <div className="max-w-3xl px-4 py-6 md:px-10 md:py-8">
      <h1
        className="text-2xl font-bold text-white mb-1"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Tutorial
      </h1>
      <p className="text-white/40 text-sm mb-8">
        Cara pakai system prompt di GPT, Claude, dan Gemini.
      </p>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-3">
          <h2
            className="text-base font-semibold text-white"
            style={{ fontFamily: "var(--font-display)" }}
          >
            System Prompt
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/30">Copy semua</span>
            <CopyButton text={SYSTEM_PROMPT} />
          </div>
        </div>
        <div
          className="rounded-xl border p-5 font-mono text-xs text-white/60 whitespace-pre-wrap leading-relaxed"
          style={{
            background: "#0d0d14",
            borderColor: "rgba(255,255,255,0.06)",
          }}
        >
          {SYSTEM_PROMPT}
        </div>
      </section>

      {doc && (
        <section>
          <DocContent html={doc.html} />
        </section>
      )}
    </div>
  );
}
