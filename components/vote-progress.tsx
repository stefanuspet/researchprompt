export function VoteProgress({
  voteCount,
  totalUsers,
}: {
  voteCount: number;
  totalUsers: number;
}) {
  const pct = totalUsers > 0 ? Math.round((voteCount / totalUsers) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-white/40">
        <span>
          {voteCount}/{totalUsers} votes
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-violet-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
