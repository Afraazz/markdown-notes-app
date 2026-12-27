
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";

// Allow only the underline HTML tag in addition to
// the default safe Markdown elements.
const markdownSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "u"],
};

interface MarkdownPreviewProps {
  content: string;
  dark?: boolean;
}

function MarkdownPreview({
  content,
  dark = false,
}: MarkdownPreviewProps) {
  return (
    <article
      className={`markdown-preview min-w-0 text-[15px] leading-8 ${
        dark ? "text-[#DCE2D7]" : "text-[#555B50]"
      }`}
    >
      {content.trim() ? (
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[
            rehypeRaw,
            [rehypeSanitize, markdownSchema],
          ]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-4 mt-7 text-3xl font-bold tracking-tight">
                {children}
              </h1>
            ),

            h2: ({ children }) => (
              <h2 className="mb-3 mt-6 text-2xl font-semibold tracking-tight">
                {children}
              </h2>
            ),

            h3: ({ children }) => (
              <h3 className="mb-3 mt-5 text-xl font-semibold">
                {children}
              </h3>
            ),

            p: ({ children }) => (
              <p className="mb-4 leading-8">{children}</p>
            ),

            strong: ({ children }) => (
              <strong className="font-bold">{children}</strong>
            ),

            em: ({ children }) => (
              <em className="italic">{children}</em>
            ),

            u: ({ children }) => (
              <u className="underline underline-offset-4">
                {children}
              </u>
            ),

            del: ({ children }) => (
              <del className="opacity-70">{children}</del>
            ),

            ul: ({ children }) => (
              <ul className="mb-5 ml-6 list-disc space-y-1">
                {children}
              </ul>
            ),

            ol: ({ children }) => (
              <ol className="mb-5 ml-6 list-decimal space-y-1">
                {children}
              </ol>
            ),

            li: ({ children }) => (
              <li className="pl-1 leading-7">{children}</li>
            ),

            blockquote: ({ children }) => (
              <blockquote
                className={`my-5 border-l-4 border-[#83A778] pl-4 italic ${
                  dark ? "text-gray-400" : "text-gray-500"
                }`}
              >
                {children}
              </blockquote>
            ),

            a: ({ children, href }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#83A778] underline underline-offset-4 hover:text-[#9BC28F]"
              >
                {children}
              </a>
            ),

            code: ({ children, className }) => (
              <code
                className={`rounded-md px-1.5 py-1 font-mono text-[0.9em] ${
                  dark
                    ? "bg-white/10 text-[#C5D9BA]"
                    : "bg-[#E9EEE6] text-[#354A35]"
                } ${className ?? ""}`}
              >
                {children}
              </code>
            ),

            pre: ({ children }) => (
              <pre
                className={`my-5 overflow-x-auto rounded-xl p-4 text-sm leading-6 ${
                  dark
                    ? "bg-[#10130F] text-[#DCE2D7]"
                    : "bg-[#F1F3EE] text-[#354A35]"
                }`}
              >
                {children}
              </pre>
            ),

            table: ({ children }) => (
              <div className="my-5 overflow-x-auto rounded-xl border border-gray-300/20">
                <table className="w-full border-collapse text-left text-sm">
                  {children}
                </table>
              </div>
            ),

            th: ({ children }) => (
              <th className="border-b border-gray-400/20 px-4 py-3 font-semibold">
                {children}
              </th>
            ),

            td: ({ children }) => (
              <td className="border-b border-gray-400/10 px-4 py-3">
                {children}
              </td>
            ),

            hr: () => (
              <hr className="my-7 border-gray-400/20" />
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      ) : (
        <p className="text-sm italic text-gray-400">
          Your formatted notes will appear here...
        </p>
      )}
    </article>
  );
}

export default MarkdownPreview;
