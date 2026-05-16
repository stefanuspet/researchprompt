"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { SidebarNav } from "@/components/sidebar-nav";
import type { Profile } from "@/lib/supabase/database.types";

export function MobileNav({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between w-full">
        <div>
          <p
            className="text-white font-bold text-sm leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Seedance
          </p>
          <p className="text-violet-400 text-xs">Prompt Playbook</p>
        </div>
        <button
          onClick={() => setOpen(true)}
          className="p-2 text-white/50 hover:text-white transition-colors"
          aria-label="Buka menu"
        >
          <Menu size={20} />
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="p-0 w-56 border-r"
          style={{
            background: "#0d0d14",
            borderColor: "rgba(255,255,255,0.05)",
          }}
        >
          <SidebarNav profile={profile} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
