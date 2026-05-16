"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileUpload } from "@/components/file-upload";
import type { TrialStyle } from "@/lib/supabase/database.types";

const STYLES: { value: TrialStyle; label: string }[] = [
  { value: "ugc", label: "UGC" },
  { value: "product-showcase", label: "Product Showcase" },
  { value: "talking-head", label: "Talking Head" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "before-after", label: "Before-After" },
  { value: "demo", label: "Demo / How-to" },
  { value: "unboxing", label: "Unboxing" },
  { value: "skit", label: "Skit / Storytelling" },
  { value: "reaction", label: "Reaction" },
  { value: "comparison", label: "Comparison" },
];

export default function NewTrialPage() {
  const router = useRouter();
  const [promptText, setPromptText] = useState("");
  const [style, setStyle] = useState<TrialStyle | "">("");
  const [productName, setProductName] = useState("");
  const [notes, setNotes] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!style) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/trials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt_text: promptText,
          style,
          product_name: productName || undefined,
          video_url: videoUrl || undefined,
          notes: notes || undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Gagal submit trial.");
      }

      const trial = await res.json();
      router.push(`/trials/${trial.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal submit.");
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl px-4 py-6 md:px-8 md:py-8">
      <h1
        className="text-2xl font-bold text-white mb-6"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Upload Trial
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Prompt Text *">
          <Textarea
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Subject: ... Action: ... Camera: ... Style: ... Constraints: ..."
            rows={6}
            required
            className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus-visible:ring-violet-500 resize-none"
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Style *">
            <Select
              value={style}
              onValueChange={(v) => setStyle(v as TrialStyle)}
              required
            >
              <SelectTrigger className="bg-white/5 border-white/10 text-white focus:ring-violet-500">
                <SelectValue placeholder="Pilih style..." />
              </SelectTrigger>
              <SelectContent
                style={{ background: "#13131a", borderColor: "rgba(255,255,255,0.08)" }}
              >
                {STYLES.map((s) => (
                  <SelectItem
                    key={s.value}
                    value={s.value}
                    className="text-white focus:bg-violet-500/20 focus:text-violet-300"
                  >
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Nama Produk">
            <Input
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Misal: Originote Ceramella..."
              className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus-visible:ring-violet-500"
            />
          </Field>
        </div>

        <Field label="Upload Video">
          <FileUpload onUploadComplete={setVideoUrl} />
        </Field>

        <Field label="Catatan">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observasi, apa yang dicoba, kenapa prompt ini menarik..."
            rows={3}
            className="bg-white/5 border-white/10 text-white placeholder:text-white/20 focus-visible:ring-violet-500 resize-none"
          />
        </Field>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={submitting || !style || !promptText}
            className="bg-violet-600 hover:bg-violet-500 text-white"
          >
            {submitting ? "Menyimpan..." : "Submit Trial"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="text-white/40 hover:text-white"
          >
            Batal
          </Button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm text-white/50">{label}</label>
      {children}
    </div>
  );
}
