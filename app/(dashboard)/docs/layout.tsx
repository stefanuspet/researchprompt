import { getNavigation } from "@/lib/docs";
import { DocsNav } from "@/components/docs-nav";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sections = getNavigation();

  return (
    <div className="flex min-h-screen">
      <aside
        className="hidden md:block w-52 shrink-0 border-r sticky top-0 h-screen overflow-y-auto"
        style={{
          background: "#0d0d14",
          borderColor: "rgba(255,255,255,0.05)",
        }}
      >
        <DocsNav sections={sections} />
      </aside>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
