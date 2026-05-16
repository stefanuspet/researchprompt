"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavSection } from "@/lib/docs";

export function DocsNav({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();

  return (
    <div className="py-4 px-3 space-y-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="px-3 mb-1.5 text-xs text-white/20 uppercase tracking-widest font-medium">
            {section.title}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const href = `/docs/${item.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={item.slug}
                  href={href}
                  className={`block px-3 py-1.5 rounded-lg text-xs leading-snug transition-colors ${
                    active
                      ? "bg-violet-500/15 text-violet-300"
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
