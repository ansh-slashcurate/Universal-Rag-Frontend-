import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
// import { extractImageUrls } from "../lib/extract-image";

// ── Markdown component map ────────────────────────────────────────────────────

const markdownComponents = {
  h1: ({ children }) => (
    <h1 className="text-base font-bold text-gray-900 mt-4 mb-2 first:mt-0 pb-1.5 border-b border-gray-200">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-sm font-bold text-gray-900 mt-4 mb-1.5 first:mt-0 pb-1 border-b border-gray-100">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-sm font-semibold text-gray-800 mt-3 mb-1 first:mt-0">
      {children}
    </h3>
  ),

  p: ({ children }) => (
    <p className="text-sm text-gray-800 leading-relaxed mb-2 last:mb-0">
      {children}
    </p>
  ),

  strong: ({ children }) => (
    <strong className="font-semibold text-gray-900">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-gray-700">{children}</em>
  ),

  ul: ({ children }) => (
    <ul className="my-2 ml-5 space-y-1 list-disc text-sm text-gray-800">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 ml-5 space-y-1 list-decimal text-sm text-gray-800">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-sm text-gray-800 leading-relaxed pl-0.5">{children}</li>
  ),

  // ── Blockquote: warnings / cautions / notes from your system prompt ─────────
  blockquote: ({ children }) => (
    <blockquote className="my-2.5 pl-3.5 pr-3 py-2 border-l-4 border-amber-400 bg-amber-50 rounded-r-lg text-amber-900 text-sm not-italic">
      {children}
    </blockquote>
  ),

  // ── Code: inline vs block ───────────────────────────────────────────────────
  // react-markdown v7+ — check className for "language-" prefix to detect blocks.
  // The old `inline` boolean prop is removed in v7.
  code: ({ className, children, ...props }) => {
    const isBlock = !!className;
    if (isBlock) {
      return (
        <pre className="my-3 bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto leading-relaxed">
          <code className={className}>{children}</code>
        </pre>
      );
    }
    return (
      <code
        className="bg-slate-100 text-rose-600 text-xs font-mono px-1.5 py-0.5 rounded border border-slate-200"
        {...props}
      >
        {children}
      </code>
    );
  },

  // Suppress default <pre> wrapper — our code component renders it
  pre: ({ children }) => <>{children}</>,

  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-600 underline underline-offset-2 hover:text-blue-800 text-sm transition-colors"
    >
      {children}
    </a>
  ),

  hr: () => <hr className="my-3 border-gray-200" />,

  // ── Tables (requires remark-gfm) ────────────────────────────────────────────
  table: ({ children }) => (
    <div className="overflow-x-auto my-3 rounded-lg border border-gray-200 shadow-sm">
      <table className="text-xs min-w-full border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-gray-100 border-b border-gray-200">{children}</thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-gray-100">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="hover:bg-gray-50 transition-colors">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 whitespace-nowrap min-w-[120px]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 text-xs text-gray-700 align-top leading-relaxed min-w-[120px]">
      {children}
    </td>
  ),

  // ── Images from markdown ![alt](url) ────────────────────────────────────────
  img: ({ src, alt }) => (
    <a href={src} target="_blank" rel="noopener noreferrer" className="block my-3">
      <img
        src={src}
        alt={alt || ""}
        className="max-w-full rounded-xl border border-gray-200 object-contain hover:opacity-90 transition-opacity cursor-zoom-in shadow-sm"
        style={{ maxHeight: 320 }}
      />
      {alt && (
        <p className="mt-1 text-[11px] text-gray-400 text-center">{alt}</p>
      )}
    </a>
  ),
};

// ── Message component ─────────────────────────────────────────────────────────

function Message({ msg }) {
  const isUser = msg.role === "user";
  // const imageUrls = isUser ? [] : extractImageUrls(msg.content);

  return (
    <div className={`flex gap-2.5 items-start ${isUser ? "flex-row-reverse" : "flex-row"}`}>

      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold border
        ${isUser
          ? "bg-blue-800 text-white border-blue-800"
          : "bg-slate-100 text-slate-500 border-slate-200"
        }`}>
        {isUser ? "U" : "AI"}
      </div>

      <div className={`flex flex-col gap-2 max-w-[78%] ${isUser ? "items-end" : "items-start"}`}>

        {/* Bubble */}
        <div className={`px-4 py-3 text-sm leading-relaxed w-full
          ${isUser
            ? "bg-blue-800 text-white rounded-[16px_4px_16px_16px]"
            : "bg-white text-gray-900 border border-gray-200 rounded-[4px_16px_16px_16px] shadow-sm"
          }`}>

          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap m-0">{msg.content}</p>
          ) : (
            <div className="min-w-0">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={markdownComponents}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Source chunks — collapsible */}
        {msg.context?.length > 0 && (
          <details className="w-full group">
            <summary className="text-xs text-slate-400 cursor-pointer select-none hover:text-slate-600 transition-colors list-none flex items-center gap-1.5">
              <svg
                className="w-3 h-3 transition-transform group-open:rotate-90"
                viewBox="0 0 12 12"
                fill="none"
              >
                <path
                  d="M4 2l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {msg.context.length} source chunk{msg.context.length !== 1 ? "s" : ""}
            </summary>
            <div className="mt-2 flex flex-col gap-2">
              {msg.context.map((chunk, i) => (
                <div key={i} className="rounded-lg bg-slate-50 border border-slate-200 overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      Chunk {i + 1}
                    </span>
                  </div>
                  <p className="px-3 py-2 text-xs text-slate-600 font-mono leading-relaxed whitespace-pre-wrap m-0">
                    {chunk}
                  </p>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Images extracted from content (uncomment when ready)
        {imageUrls.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-1">
            {imageUrls.map((url, i) => (
              <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                <img
                  src={url}
                  alt={`Image ${i + 1}`}
                  className="rounded-xl border border-gray-200 object-cover hover:opacity-90 transition-opacity cursor-zoom-in"
                  style={{ maxWidth: 420, maxHeight: 300, width: "100%", display: "block" }}
                />
              </a>
            ))}
          </div>
        )} */}

      </div>
    </div>
  );
}

export default Message;