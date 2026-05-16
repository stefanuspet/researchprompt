import { createServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { StyleBadge } from "@/components/style-badge";
import { VoteProgress } from "@/components/vote-progress";
import { AdminApproveButton } from "./approve-button";
import type { TrialStyle } from "@/lib/supabase/database.types";

type TrialWithProfile = {
  id: string;
  prompt_text: string;
  style: TrialStyle;
  product_name: string | null;
  status: "pending" | "approved";
  vote_count: number;
  created_at: string;
  profiles: { full_name: string | null; email: string } | null;
};

export default async function AdminTrialsPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  const [{ data: trialsRaw }, { count: totalUsers }] = await Promise.all([
    supabase
      .from("trials")
      .select("*, profiles(full_name, email)")
      .order("created_at", { ascending: false }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  const trials = (trialsRaw ?? []) as TrialWithProfile[];

  return (
    <div className="p-4 md:p-8">
      <h1
        className="text-2xl font-bold text-white mb-6"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Admin — Semua Trial
      </h1>

      <div className="space-y-2">
        {trials.map((trial) => {
          const uploader =
            trial.profiles?.full_name ?? trial.profiles?.email ?? "Unknown";
          const approved = trial.status === "approved";

          return (
            <div
              key={trial.id}
              className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
              style={{
                background: "#13131a",
                borderColor: "rgba(255,255,255,0.05)",
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <StyleBadge style={trial.style} />
                  {trial.product_name && (
                    <span className="text-xs text-white/30">
                      {trial.product_name}
                    </span>
                  )}
                  <span className="text-xs text-white/20">{uploader}</span>
                </div>
                <p className="text-sm text-white/60 line-clamp-1">
                  {trial.prompt_text}
                </p>
              </div>

              <div className="sm:shrink-0 sm:w-32">
                <VoteProgress
                  voteCount={trial.vote_count}
                  totalUsers={totalUsers ?? 0}
                />
              </div>

              <div className="shrink-0 flex items-center gap-2">
                <Link
                  href={`/trials/${trial.id}`}
                  className="text-xs text-white/30 hover:text-white px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
                >
                  Lihat
                </Link>
                {!approved && <AdminApproveButton trialId={trial.id} />}
                {approved && (
                  <span className="text-xs text-green-400 px-3 py-1.5">
                    Approved
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {trials.length === 0 && (
          <div className="py-16 text-center text-white/30 text-sm">
            Belum ada trial.
          </div>
        )}
      </div>
    </div>
  );
}
