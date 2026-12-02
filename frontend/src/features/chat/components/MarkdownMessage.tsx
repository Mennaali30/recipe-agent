import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * Styles for the model's markdown. Raw HTML is NOT rendered (react-markdown's default),
 * so an answer can never inject markup. dir="auto" lets a line that starts in English
 * (a recipe name) read left-to-right inside the Arabic answer.
 */
const components: Components = {
  h1: ({ children }) => (
    <h3 dir="auto" className="mt-4 mb-2 text-lg font-semibold first:mt-0">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 dir="auto" className="mt-4 mb-2 text-lg font-semibold first:mt-0">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 dir="auto" className="mt-3 mb-1.5 font-display text-base font-semibold first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p dir="auto" className="my-2 first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 ps-5 marker:text-primary-ink">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1.5 ps-5 marker:font-semibold marker:text-primary-ink">
      {children}
    </ol>
  ),
  li: ({ children }) => <li dir="auto">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="font-semibold text-primary-ink underline underline-offset-4"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-s-4 border-primary/40 ps-3 text-[13px] text-muted">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3 border-line" />,
  table: ({ children }) => (
    <div
      role="region"
      aria-label="جدول"
      tabIndex={0}
      className="my-2 overflow-x-auto rounded-xl border border-line"
    >
      <table className="w-full text-[13px] tabular">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="bg-surface-2 px-3 py-2 text-start font-semibold">{children}</th>
  ),
  td: ({ children }) => <td className="border-t border-line px-3 py-2">{children}</td>,
  code: ({ children }) => (
    <code className="rounded bg-surface-2 px-1.5 py-0.5 text-[13px]" dir="ltr">
      {children}
    </code>
  ),
}

/** Renders one assistant answer (markdown from the backend). */
export function MarkdownMessage({ text }: { text: string }) {
  return (
    <div className="text-[14.5px] leading-relaxed break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {text}
      </ReactMarkdown>
    </div>
  )
}
