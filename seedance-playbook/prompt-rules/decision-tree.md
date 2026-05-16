# Decision Tree

> Kalau hasil generate miss, pakai panduan ini — jangan flail atau tambah random constraint.

---

## Decision Tree Utama

```
Hasil tidak sesuai
        │
        ▼
Framing/komposisi salah, action benar?
→ RE-PROMPT: Fix Camera line (shot size + satu movement)
   Keep Subject dan Action identik

        │
        ▼
Motion terlalu wobbly atau terlalu cepat?
→ RE-PROMPT: Swap handheld ↔ gimbal
   Set speed eksplisit
   Jangan ubah Style dulu

        │
        ▼
Style/warna drift, motion & framing oke?
→ RE-PROMPT: Ganti Style line dengan satu anchor yang lebih kuat
   Kurangi adjective, bukan tambah

        │
        ▼
Subject berubah (extra orang, props beda) setelah 2x re-prompt?
→ CHANGE REFERENCE: Simplify Subject
   Fewer descriptors, satu noun utama

        │
        ▼
Artifacts repeat (tangan, label, flare) setelah 3x?
→ CHANGE SHOT PLAN: Bukan tambah ban
   Step back ke shot yang lebih wide
   Kurangi prominence objek yang artifact-prone
```

---

## Time Rule

> 2x re-prompt cepat (< 5 menit total) → kalau masih salah, **change reference atau shot plan**. Jangan buang 1 jam nge-sand satu prompt yang fundamentally salah.

---

## Khusus Hand Artifact (3 Tangan / Jari Lebih)

```
Langkah 1: Tambah di Action
→ Spesifikasi "right hand" dan "left hand" eksplisit
→ Tambah "Only two hands visible at all times"

Langkah 2: Tambah di Constraints
→ "no extra fingers, no deformed hands, 
   no more than two hands visible, 
   natural hand anatomy throughout"

Langkah 3 (kalau masih repeat):
→ Ubah Camera — crop lebih tight ke wajah
→ "Tight medium close-up on face, 
   hands partially visible at bottom frame only"
```

---

## Khusus Lip Sync Drift

```
Gejala: Mulut sync di awal tapi drift di akhir
→ Kurangi total kata — max 20 kata per 15 detik
→ Pecah kalimat panjang jadi kalimat pendek 5-10 kata
→ Tambah "Brief pause" antar kalimat sebagai resync anchor
→ Hapus head movement instruction (nodding, turning)
```

---

## Khusus Style Drift

```
Gejala: Style berubah di shot ke-2 atau ke-3
→ Pakai satu anchor reference yang kuat, bukan 6 adjective
→ Pindah Style line lebih ke depan kalau perlu
→ Tambah warna spesifik di Constraints: "maintain warm indoor lighting throughout"
```
