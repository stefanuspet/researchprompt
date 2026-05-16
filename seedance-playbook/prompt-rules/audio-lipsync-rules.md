# Audio & Lip Sync Rules

> Seedance 2.0 support native audio — video + suara di-generate dalam satu pass. Ini rules-nya biar hasilnya clean.

---

## Cara Kerja Native Audio Seedance 2.0

Seedance 2.0 generate 3 layer audio sekaligus:
1. **Dialogue** — suara karakter ngomong, lip sync otomatis
2. **Ambient** — suara lingkungan (ruangan, outdoor, dll)
3. **BGM** — musik background (default ON, harus di-suppress kalau tidak mau)

---

## Dialogue Rules

### Batas Kata per Durasi
| Durasi | Max Kata | Catatan |
|---|---|---|
| 10 detik | ~12 kata | Aman |
| 15 detik | ~20 kata | Batas maksimal |
| 15 detik | 22+ kata | Lip sync mulai drift di akhir |

### Format Dialogue yang Benar
Tulis dialog dalam tanda kutip, pisah per kalimat, tambah beat jeda:

```
She says: "Ini sunscreen favoritku tiap pagi." 
Brief pause. 
Continues: "Ringan banget, ga ninggalin white cast." 
Brief pause. 
Smiles: "Highly recommend!"
```

Beat jeda = **resync anchor** — model pakai ini untuk re-align lip sync antar kalimat.

### Sweet Spot per Kalimat
- **5–10 kata per kalimat** = lip sync paling clean
- Lebih dari 10 kata dalam satu kalimat = mulai mushy di bagian tengah

---

## Lip Sync Rules

| Rule | Alasan |
|---|---|
| Jangan instruksikan `nodding` saat dialogue | Kompetisi dengan lip sync engine → weird half-motion |
| Jangan instruksikan `turning head` saat dialogue | Sama — head movement rusak sync |
| Pastikan wajah karakter clearly visible | Model butuh referensi facial structure untuk map phoneme |
| Specify bahasa secara eksplisit | `Indonesian accent, conversational tone` |
| Kalau pakai @Image1 — crop wajah jelas | Background bersih = model fokus ke facial structure |

---

## Ambient Audio

Model otomatis baca visual environment dan generate ambient yang sesuai:
- Indoor bedroom → room tone, soft ambience
- Outdoor → angin, traffic, dll
- Kitchen → refrigerator hum, dll

Ini yang bikin UGC Seedance terasa organic.

---

## Suppress BGM

Default Seedance sering tambah musik background. Kalau tidak mau:

```
Constraints: no background music, soft ambient [environment] sounds only
```

---

## Spesifikasi Suara di Prompt

```
Style: ... Female voice, Indonesian accent, warm conversational tone. 
Soft ambient bedroom sounds only.
```

---

## Workflow Kalau Native Audio Kurang Memuaskan

```
Generate Seedance (native audio)
      ↓
Kurang bagus lip sync-nya?
      ↓
Mute AI dialogue di CapCut
Tambah VO rekam sendiri / ElevenLabs
Fix lip sync via Hedra / Sync.so
      ↓
Keep native ambient + BGM dari Seedance
```
