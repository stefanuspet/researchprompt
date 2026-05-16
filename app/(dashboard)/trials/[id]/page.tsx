import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { StyleBadge } from "@/components/style-badge";
import { VoteProgress } from "@/components/vote-progress";
import { VoteButton } from "@/components/vote-button";
import { CopyButton } from "@/components/copy-button";
import type { TrialStyle } from "@/lib/supabase/database.types";

export default async function TrialDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: trial }, { count: totalUsers }] = await Promise.all([
    supabase
      .from("trials")
      .select("*, profiles(full_name, email)")
      .eq("id", id)
      .single(),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  if (!trial) notFound();

  const { data: userVote } = await supabase
    .from("votes")
    .select("id")
    .eq("trial_id", id)
    .eq("user_id", user!.id)
    .maybeSingle();

  const hasVoted = !!userVote;
  const uploader =
    (trial.profiles as { full_name: string | null; email: string } | null)
      ?.full_name ??
    (trial.profiles as { full_name: string | null; email: string } | null)
      ?.email ??
    "Unknown";

  const approved = trial.status === "approved";

  return (
    <div className="max-w-3xl px-4 py-6 md:px-8 md:py-8">
      <Link
        href="/trials"
        className="flex items-center gap-2 text-sm text-white/40 hover:text-white mb-6 w-fit transition-colors"
      >
        <ArrowLeft size={14} />
        Kembali ke Trials
      </Link>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <StyleBadge style={trial.style as TrialStyle} />
              {trial.product_name && (
                <span className="text-sm text-white/40">{trial.product_name}</span>
              )}
              <span
                className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                  approved
                    ? "bg-green-500/10 text-green-400"
                    : "bg-white/5 text-white/30"
                }`}
              >
                {approved ? (
                  <CheckCircle size={11} />
                ) : (
                  <Clock size={11} />
                )}
                {approved ? "Approved" : "Pending"}
              </span>
            </div>
            <p className="text-xs text-white/25">Diupload oleh {uploader}</p>
          </div>

          {!approved && (
            <VoteButton trialId={trial.id} hasVoted={hasVoted} />
          )}
        </div>

        {/* Vote progress */}
        {!approved && (
          <div
            className="rounded-xl border p-4"
            style={{
              background: "#13131a",
              borderColor: "rgba(255,255,255,0.05)",
            }}
          >
            <p className="text-xs text-white/40 mb-2">Progress Vote</p>
            <VoteProgress
              voteCount={trial.vote_count}
              totalUsers={totalUsers ?? 0}
            />
          </div>
        )}

        {/* Video */}
        {trial.video_url && (
          <div>
            <p className="text-xs text-white/40 mb-2">Video</p>
            <video
              src={trial.video_url}
              controls
              playsInline
              preload="metadata"
              className="w-full rounded-xl"
              style={{ background: "#000", maxHeight: "480px" }}
            />
          </div>
        )}

        {/* Prompt */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-white/40">Prompt</p>
            <CopyButton text={trial.prompt_text} />
          </div>
          <div
            className="rounded-xl border p-4 font-mono text-sm text-white/70 whitespace-pre-wrap leading-relaxed"
            style={{
              background: "#0d0d14",
              borderColor: "rgba(255,255,255,0.06)",
            }}
          >
            {trial.prompt_text}
          </div>
        </div>

        {/* Notes */}
        {trial.notes && (
          <div>
            <p className="text-xs text-white/40 mb-2">Catatan</p>
            <div
              className="rounded-xl border p-4 text-sm text-white/60 leading-relaxed"
              style={{
                background: "#13131a",
                borderColor: "rgba(255,255,255,0.05)",
              }}
            >
              {trial.notes}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
