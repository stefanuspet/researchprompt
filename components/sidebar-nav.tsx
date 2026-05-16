"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Clapperboard,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/database.types";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/trials", label: "Trials", icon: Clapperboard },
  { href: "/docs", label: "Dokumentasi", icon: BookOpen },
  { href: "/tutorial", label: "Tutorial", icon: GraduationCap },
];

const ADMIN_ITEMS = [
  { href: "/admin/trials", label: "Semua Trial", icon: ShieldCheck },
];

export function SidebarNav({
  profile,
  onNavigate,
}: {
  profile: Profile;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  function isActive(href: string, exact = false) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    onNavigate?.();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col h-full">
      <div
        className="px-5 py-4 border-b"
        style={{ borderColor: "rgba(255,255,255,0.05)" }}
      >
        <p
          className="text-white font-bold text-base leading-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Seedance
        </p>
        <p className="text-violet-400 text-xs mt-0.5">Prompt Playbook</p>
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-violet-500/15 text-violet-300"
                  : "text-white/50 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={15} className="shrink-0" />
              {label}
            </Link>
          );
        })}

        {profile.role === "admin" && (
          <>
            <div className="pt-4 pb-1 px-3">
              <p className="text-xs text-white/20 uppercase tracking-widest">
                Admin
              </p>
            </div>
            {ADMIN_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? "bg-violet-500/15 text-violet-300"
                      : "text-white/50 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon size={15} className="shrink-0" />
                  {label}
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div
        className="px-2 py-3 border-t space-y-0.5"
        style={{ borderColor: "rgba(255,255,255,0.05)" }}
      >
        <div className="px-3 py-2">
          <p className="text-sm text-white truncate">
            {profile.full_name ?? profile.email}
          </p>
          <p className="text-xs text-white/30 capitalize mt-0.5">
            {profile.role}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-white/40 hover:text-red-400 hover:bg-white/5 transition-colors"
        >
          <LogOut size={15} className="shrink-0" />
          Keluar
        </button>
      </div>
    </div>
  );
}
