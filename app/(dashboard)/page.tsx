import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { StyleBadge } from "@/components/style-badge";
import type { TrialStyle } from "@/lib/supabase/database.types";

export default async function DashboardPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: profile }, { data: trials }, { data: approvedTrials }] =
    await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", user!.id).single(),
      supabase.from("trials").select("status"),
      supabase
        .from("trials")
        .select("id, style, product_name, video_url, prompt_text, profiles(full_name, email)")
        .eq("status", "approved")
        .order("created_at", { ascending: false })
        .limit(12),
    ]);

  const total = trials?.length ?? 0;
  const pending = trials?.filter((t) => t.status === "pending").length ?? 0;
  const approved = trials?.filter((t) => t.status === "approved").length ?? 0;
  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Halo, {firstName}
        </h1>
        <p className="text-white/40 text-sm mt-1">Seedance Prompt Playbook</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-10 max-w-lg">
        <StatCard label="Total Trial" value={total} />
        <StatCard label="Needs Vote" value={pending} accent />
        <StatCard label="Approved" value={approved} />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2
          className="text-base font-semibold text-white"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Approved Trials
        </h2>
        <Link
          href="/trials?tab=approved"
          className="text-xs text-white/30 hover:text-violet-400 transition-colors"
        >
          Lihat semua
        </Link>
      </div>

      {approvedTrials && approvedTrials.length > 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {approvedTrials.map((trial) => {
            const uploader =
              (
                trial.profiles as
                  | { full_name: string | null; email: string }
                  | null
              )?.full_name ??
              (
                trial.profiles as
                  | { full_name: string | null; email: string }
                  | null
              )?.email ??
              "";

            return (
              <Link
                key={trial.id}
                href={`/trials/${trial.id}`}
                className="group rounded-xl overflow-hidden border transition-all hover:border-violet-500/30"
                style={{
                  background: "#13131a",
                  borderColor: "rgba(255,255,255,0.05)",
                }}
              >
                <div
                  className="aspect-[9/16] w-full overflow-hidden"
                  style={{ background: "#0d0d14" }}
                >
                  {trial.video_url ? (
                    <video
                      src={trial.video_url}
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-white/10 text-xs">No video</span>
                    </div>
                  )}
                </div>
                <div className="p-3 space-y-1.5">
                  <StyleBadge style={trial.style as TrialStyle} />
                  {trial.product_name && (
                    <p className="text-xs text-white/50 truncate">
                      {trial.product_name}
                    </p>
                  )}
                  {uploader && (
                    <p className="text-xs text-white/20">{uploader}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="py-16 text-center text-white/20 text-sm">
          Belum ada trial yang approved.
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: "#13131a", borderColor: "rgba(255,255,255,0.05)" }}
    >
      <p className="text-white/40 text-xs uppercase tracking-wider mb-2">
        {label}
      </p>
      <p
        className={`text-2xl font-bold ${accent ? "text-violet-400" : "text-white"}`}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {value}
      </p>
    </div>
  );
}
