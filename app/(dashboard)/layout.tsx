import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { SidebarNav } from "@/components/sidebar-nav";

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
      <aside
        className="w-56 shrink-0 fixed inset-y-0 left-0 border-r"
        style={{
          background: "#0d0d14",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <SidebarNav profile={profile} />
      </aside>
      <main className="flex-1 ml-56 min-h-screen">{children}</main>
    </div>
  );
}
