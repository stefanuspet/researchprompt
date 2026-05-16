import { notFound } from "next/navigation";
import { getDocContent } from "@/lib/docs";
import { DocContent } from "@/components/doc-content";

export default async function DocNestedPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const doc = await getDocContent(slug);

  return (
    <article className="max-w-3xl px-4 py-6 md:px-10 md:py-8">
      {doc ? (
        <DocContent html={doc.html} />
      ) : (
        <div className="py-16 text-center">
          <p className="text-white/20 text-sm">Konten belum tersedia.</p>
        </div>
      )}
    </article>
  );
}
