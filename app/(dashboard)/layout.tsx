import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { SidebarNav } from "@/components/sidebar-nav";
import { MobileNav } from "@/components/mobile-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select()
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  return (
    <div className="flex min-h-screen" style={{ background: "#0a0a0f" }}>
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex w-56 shrink-0 fixed inset-y-0 left-0 flex-col border-r"
        style={{
          background: "#0d0d14",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <SidebarNav profile={profile} />
      </aside>

      {/* Mobile top bar */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center px-4 border-b"
        style={{
          background: "#0d0d14",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <MobileNav profile={profile} />
      </header>

      <main className="flex-1 lg:ml-56 pt-14 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
