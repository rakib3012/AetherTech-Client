import type { CmsPage, Faq } from "@/lib/types/cmsTypes";

interface CmsPageComponentProps {
  page: CmsPage | null;
  fallbackTitle: string;
  faqs?: Faq[];
}

export function CmsPageComponent({
  page,
  fallbackTitle,
  faqs,
}: CmsPageComponentProps) {
  const title = page?.title || fallbackTitle;
  const paragraphs = page?.content
    ? page.content
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)
    : [];

  return (
    <article className="mx-auto max-w-4xl space-y-8 py-8">
      <header className="space-y-2 border-b border-border pb-4">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      </header>

      {paragraphs.length > 0 ? (
        <div className="space-y-4 text-base leading-7 text-foreground/90">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          This page&apos;s content is currently being updated. Please check back
          soon.
        </p>
      )}

      {faqs ? (
        <section aria-label="Frequently Asked Questions" className="space-y-4">
          {faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No FAQs are available right now.
            </p>
          ) : (
            <div className="divide-y divide-border rounded-xl border border-border bg-card">
              {faqs.map((faq) => (
                <details key={faq.id} className="group p-5">
                  <summary className="cursor-pointer list-none font-medium text-foreground">
                    <div className="flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      {faq.category ? (
                        <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          {faq.category}
                        </span>
                      ) : null}
                    </div>
                  </summary>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </article>
  );
}
