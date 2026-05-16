"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function VoteButton({
  trialId,
  hasVoted,
}: {
  trialId: string;
  hasVoted: boolean;
}) {
  const [voted, setVoted] = useState(hasVoted);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleVote() {
    if (voted || loading) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/trials/${trialId}/vote`, {
        method: "POST",
      });

      if (res.ok) {
        setVoted(true);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  if (voted) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 text-white/30 text-sm">
        <ThumbsUp size={15} />
        Voted
      </div>
    );
  }

  return (
    <Button
      onClick={handleVote}
      disabled={loading}
      className="bg-violet-600 hover:bg-violet-500 text-white gap-2"
    >
      <ThumbsUp size={15} />
      {loading ? "Voting..." : "Vote"}
    </Button>
  );
}
