import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkHtml from "remark-html";

const DOCS_DIR = path.join(process.cwd(), "content/docs");

export interface NavItem {
  label: string;
  slug: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export function getNavigation(): NavSection[] {
  const summaryPath = path.join(DOCS_DIR, "SUMMARY.md");
  const content = fs.readFileSync(summaryPath, "utf-8");

  const sections: NavSection[] = [];
  let current: NavSection | null = null;

  for (const line of content.split("\n")) {
    const sectionMatch = line.match(/^## (.+)/);
    if (sectionMatch) {
      if (current) sections.push(current);
      current = { title: sectionMatch[1].replace(/^[^\w]+/, "").trim(), items: [] };
      continue;
    }

    const itemMatch = line.match(/^\* \[(.+?)\]\((.+?)\)/);
    if (itemMatch && current) {
      const [, label, filePath] = itemMatch;
      const slug = filePath.replace(/\.md$/, "");
      current.items.push({ label, slug });
    }
  }

  if (current) sections.push(current);
  return sections;
}

export async function getDocContent(
  slugParts: string | string[],
): Promise<{ html: string; title: string } | null> {
  const slug = Array.isArray(slugParts) ? slugParts.join("/") : slugParts;
  const filePath = path.join(DOCS_DIR, `${slug}.md`);

  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const { content } = matter(raw);

    const processed = await remark()
      .use(remarkGfm)
      .use(remarkHtml, { sanitize: false })
      .process(content);

    const titleMatch = content.match(/^# (.+)/m);
    const title = titleMatch ? titleMatch[1] : slug.split("/").pop() ?? slug;

    return { html: processed.toString(), title };
  } catch {
    return null;
  }
}
