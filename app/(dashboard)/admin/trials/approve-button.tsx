"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AdminApproveButton({ trialId }: { trialId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleApprove() {
    setLoading(true);
    const supabase = createClient();
    await supabase
      .from("trials")
      .update({ status: "approved" })
      .eq("id", trialId);
    router.refresh();
    setLoading(false);
  }

  return (
    <button
      onClick={handleApprove}
      disabled={loading}
      className="text-xs text-violet-300 hover:text-violet-200 px-3 py-1.5 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 transition-colors disabled:opacity-50"
    >
      {loading ? "..." : "Approve"}
    </button>
  );
}
