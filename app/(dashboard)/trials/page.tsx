import Link from "next/link";
import { Plus } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StyleBadge } from "@/components/style-badge";
import { VoteProgress } from "@/components/vote-progress";
import type { TrialStyle } from "@/lib/supabase/database.types";

type TrialWithProfile = {
  id: string;
  prompt_text: string;
  style: TrialStyle;
  product_name: string | null;
  video_url: string | null;
  status: "pending" | "approved";
  vote_count: number;
  created_at: string;
  profiles: { full_name: string | null; email: string } | null;
};

export default async function TrialsPage() {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: trialsRaw }, { count: totalUsers }] = await Promise.all([
    supabase
      .from("trials")
      .select("*, profiles(full_name, email)")
      .order("vote_count", { ascending: false }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  const trials = (trialsRaw ?? []) as TrialWithProfile[];

  const { data: userVotes } = await supabase
    .from("votes")
    .select("trial_id")
    .eq("user_id", user!.id);

  const votedIds = new Set(userVotes?.map((v) => v.trial_id) ?? []);

  const pending = trials.filter((t) => t.status === "pending");
  const approved = trials
    .filter((t) => t.status === "approved")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-bold text-white"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Trials
        </h1>
        <Link
          href="/trials/new"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
        >
          <Plus size={15} />
          Upload Trial
        </Link>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="bg-white/5 border border-white/5 mb-6">
          <TabsTrigger
            value="pending"
            className="data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-300"
          >
            Needs Vote
            {pending.length > 0 && (
              <span className="ml-2 bg-violet-500/20 text-violet-300 text-xs px-1.5 py-0.5 rounded-full">
                {pending.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="approved"
            className="data-[state=active]:bg-violet-500/20 data-[state=active]:text-violet-300"
          >
            Approved
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pending.length === 0 ? (
            <EmptyState message="Belum ada trial yang menunggu vote." />
          ) : (
            <TrialGrid
              trials={pending}
              totalUsers={totalUsers ?? 0}
              votedIds={votedIds}
              showVote
            />
          )}
        </TabsContent>

        <TabsContent value="approved">
          {approved.length === 0 ? (
            <EmptyState message="Belum ada trial yang approved." />
          ) : (
            <TrialGrid
              trials={approved}
              totalUsers={totalUsers ?? 0}
              votedIds={votedIds}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function TrialGrid({
  trials,
  totalUsers,
  votedIds,
  showVote,
}: {
  trials: TrialWithProfile[];
  totalUsers: number;
  votedIds: Set<string>;
  showVote?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
      {trials.map((trial) => (
        <TrialCard
          key={trial.id}
          trial={trial}
          totalUsers={totalUsers}
          hasVoted={votedIds.has(trial.id)}
          showVote={showVote}
        />
      ))}
    </div>
  );
}

function TrialCard({
  trial,
  totalUsers,
  hasVoted,
  showVote,
}: {
  trial: TrialWithProfile;
  totalUsers: number;
  hasVoted: boolean;
  showVote?: boolean;
}) {
  const uploader =
    trial.profiles?.full_name ?? trial.profiles?.email ?? "Unknown";

  return (
    <Link
      href={`/trials/${trial.id}`}
      className="group rounded-xl overflow-hidden border transition-all hover:border-violet-500/30 flex flex-col"
      style={{
        background: "#13131a",
        borderColor: "rgba(255,255,255,0.05)",
      }}
    >
      <div
        className="aspect-[9/16] w-full overflow-hidden shrink-0"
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

      <div className="p-3 space-y-2 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <StyleBadge style={trial.style} />
          {trial.product_name && (
            <span className="text-xs text-white/30 truncate">
              {trial.product_name}
            </span>
          )}
        </div>

        <p className="text-xs text-white/50 line-clamp-2 leading-relaxed">
          {trial.prompt_text}
        </p>

        {showVote && (
          <div className="pt-1">
            <VoteProgress
              voteCount={trial.vote_count}
              totalUsers={totalUsers}
            />
            <div
              className={`mt-2 text-center text-xs py-1 rounded-lg font-medium ${
                hasVoted
                  ? "bg-white/5 text-white/25"
                  : "bg-violet-500/15 text-violet-300 group-hover:bg-violet-500/25"
              }`}
            >
              {hasVoted ? "Voted" : "Vote"}
            </div>
          </div>
        )}

        <p className="text-xs text-white/20">{uploader}</p>
      </div>
    </Link>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-16 text-center text-white/30 text-sm">{message}</div>
  );
}
