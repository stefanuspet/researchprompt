# Struktur Prompt

> Aturan dasar yang harus diikuti di setiap prompt Seedance 2.0.

---

## Urutan 5 Part (Wajib)

```
Subject → Action → Camera → Style → Constraints
```

Urutan ini **tidak boleh diacak**. Model honor instruksi paling awal paling kuat — kalau Subject salah, semua bagian lain tidak bisa menyelamatkan output.

---

## Penjelasan Tiap Part

### 1. Subject
Siapa atau apa yang ada di scene. Satu fokus utama — jangan sebut dua subjek sekaligus di awal.

```
✅ A young Southeast Asian woman with long brown wavy hair, black cardigan
❌ A woman and her friend sitting in a bedroom
```

### 2. Action
Apa yang dilakukan subjek. **Satu verb per shot** — kalau butuh dua gerakan, pisah jadi beats.

```
✅ She holds up the product toward the camera and smiles softly
❌ She holds the product, turns, walks, and applies it while talking
```

### 3. Camera
Framing dan gerakan kamera. Spesifik — jangan pakai mood word sebagai pengganti camera term.

```
✅ Medium close-up, subtle handheld sway, eye level, normal lens
❌ Dynamic, cinematic, immersive feel
```

### 4. Style
Tampilan visual. Satu anchor reference yang kuat — bukan daftar adjective panjang.

```
✅ Natural warm indoor light, completely ungraded raw look, light film grain
❌ Cozy, warm, cinematic, beautiful, aesthetic, vibrant, moody
```

### 5. Constraints
Guardrail — apa yang harus dijaga dan apa yang harus di-ban. Pilih **3–5 yang paling relevan** — jangan terlalu banyak karena bisa dullin output.

```
✅ No captions, no snap zooms, no extra characters, 15 seconds
❌ [20 baris negative prompt sekaligus]
```

---

## Panjang Prompt Ideal

> Shorter wins. Under 60 words + constraints = hasil terbaik.

Prompt panjang dan puitis justru kalah dari prompt pendek yang terstruktur. Kalau butuh detail banyak (multi-shot, audio, gesture spesifik), boleh lebih panjang — tapi tetap pakai struktur 5 part di atas.

---

## Template Copy-Paste

```
Subject: [satu orang/objek, usia atau material kalau relevan]

Action: [satu verb phrase, present tense]

Camera: [shot size] + [movement] + [angle], [wide/normal/telephoto]

Style: [satu visual anchor], [lighting], [color treatment]

Constraints: [ban list], [durasi], [consistency notes]
```
