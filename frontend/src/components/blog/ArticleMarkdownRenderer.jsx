import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import {
  oneDark,
  oneLight,
} from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { toSlug } from "@/utils/slugify";

const CodeBlock = ({ className, children, isDark }) => {
  const [copied, setCopied] = useState(false);
  const language = className?.replace(/^language-/, "") || "text";
  const code = String(children || "").replace(/\n$/, "");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-black/[0.08] bg-[#f8fafc] dark:border-white/[0.08] dark:bg-[#0c0e14]">
      <div className="flex items-center justify-between border-b border-black/[0.06] bg-slate-100/80 px-4 py-2 text-xs font-mono text-slate-600 dark:border-white/[0.08] dark:bg-[#151923] dark:text-[#a3a9b8]">
        <span>{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${language} code`}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-sans font-medium text-slate-600 transition-colors hover:bg-black/[0.05] hover:text-slate-900 dark:text-[#a3a9b8] dark:hover:bg-white/[0.08] dark:hover:text-[#eef0f5]"
        >
          {copied ? (
            <>
              <Check size={13} strokeWidth={1.5} className="text-emerald-600 dark:text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy size={13} strokeWidth={1.5} />
              Copy
            </>
          )}
        </button>
      </div>

      <SyntaxHighlighter
        language={language}
        style={isDark ? oneDark : oneLight}
        PreTag="div"
        customStyle={{
          margin: 0,
          borderRadius: 0,
          fontSize: "0.84rem",
          lineHeight: "1.65",
          background: "transparent",
          padding: "1rem 1.25rem",
        }}
        codeTagProps={{
          style: { fontFamily: "'JetBrains Mono', 'Fira Code', monospace" },
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
};

const getNodeText = (children) => {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    return children.map(getNodeText).join("");
  }
  if (children?.props?.children !== undefined) {
    return getNodeText(children.props.children);
  }
  return "";
};

/**
 * Render technical blog articles formatted in Markdown with GFM support,
 * XSS sanitization, syntax-highlighted code fences, and TOC heading anchors.
 */
const ArticleMarkdownRenderer = ({ content = "" }) => {
  const { isDark } = useTheme();
  const seenIds = new Map();

  const nextHeadingId = (children, prefix) => {
    const raw = getNodeText(children);
    const base = toSlug(raw) || prefix;
    const count = seenIds.get(base) || 0;
    seenIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };

  return (
    <div className="space-y-4 text-sm leading-7 text-slate-700 sm:text-base sm:leading-8 dark:text-[#d1d5df]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          pre({ children }) {
            return <>{children}</>;
          },
          code({ className, children, ...props }) {
            const isBlock = Boolean(className?.startsWith("language-")) ||
              String(children || "").includes("\n");
            if (isBlock) {
              return (
                <CodeBlock className={className} isDark={isDark}>
                  {children}
                </CodeBlock>
              );
            }
            return (
              <code
                className="rounded-md border border-black/[0.08] bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800 dark:border-white/[0.08] dark:bg-[#1a1e28] dark:text-[#e2e8f0]"
                {...props}
              >
                {children}
              </code>
            );
          },
          h1({ children }) {
            return (
              <h2
                className="scroll-mt-24 pt-4 font-display text-xl font-semibold tracking-[-0.015em] text-slate-900 sm:text-2xl dark:text-[#eef0f5]"
              >
                {children}
              </h2>
            );
          },
          h2({ children }) {
            return (
              <h2
                id={nextHeadingId(children, "section")}
                className="scroll-mt-24 border-t border-black/[0.06] pt-6 font-display text-xl font-semibold tracking-[-0.015em] text-slate-900 sm:text-2xl dark:border-white/[0.08] dark:text-[#eef0f5]"
              >
                {children}
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3
                id={nextHeadingId(children, "subsection")}
                className="scroll-mt-24 pt-3 font-display text-lg font-semibold tracking-[-0.01em] text-slate-900 dark:text-[#eef0f5]"
              >
                {children}
              </h3>
            );
          },
          p({ children }) {
            return <p className="leading-7 sm:leading-8">{children}</p>;
          },
          ul({ children }) {
            return (
              <ul className="list-disc space-y-2 pl-6 marker:text-emerald-600 dark:marker:text-emerald-400">
                {children}
              </ul>
            );
          },
          ol({ children }) {
            return (
              <ol className="list-decimal space-y-2 pl-6 marker:font-mono marker:text-xs marker:text-emerald-700 dark:marker:text-emerald-400">
                {children}
              </ol>
            );
          },
          li({ children }) {
            return <li className="pl-1">{children}</li>;
          },
          blockquote({ children }) {
            return (
              <blockquote className="my-4 rounded-r-xl border-l-2 border-emerald-600 bg-slate-50 px-4 py-3 text-slate-700 dark:border-emerald-400 dark:bg-[#161a24] dark:text-[#cbd5e1]">
                {children}
              </blockquote>
            );
          },
          a({ href, children }) {
            const isExternal = /^https?:\/\//i.test(href || "");
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noreferrer noopener" : undefined}
                className="font-medium text-emerald-700 underline decoration-emerald-600/40 underline-offset-4 transition-colors hover:text-emerald-800 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
              >
                {children}
              </a>
            );
          },
          hr() {
            return <hr className="my-6 border-black/[0.08] dark:border-white/[0.08]" />;
          },
          table({ children }) {
            return (
              <div className="my-5 overflow-x-auto rounded-xl border border-black/[0.08] dark:border-white/[0.08]">
                <table className="w-full border-collapse text-left text-sm">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="border-b border-black/[0.08] bg-slate-50 text-xs font-semibold text-slate-800 dark:border-white/[0.08] dark:bg-[#161a24] dark:text-[#eef0f5]">
                {children}
              </thead>
            );
          },
          tbody({ children }) {
            return (
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {children}
              </tbody>
            );
          },
          th({ children }) {
            return <th className="px-4 py-2.5">{children}</th>;
          },
          td({ children }) {
            return <td className="px-4 py-2.5">{children}</td>;
          },
          img({ src, alt }) {
            return (
              <img
                src={src}
                alt={alt || "Article diagram"}
                loading="lazy"
                decoding="async"
                className="my-5 max-h-[480px] w-full rounded-xl border border-black/[0.08] bg-slate-50 object-contain dark:border-white/[0.08] dark:bg-[#0c0e14]"
              />
            );
          },
        }}
      >
        {String(content || "")}
      </ReactMarkdown>
    </div>
  );
};

export default ArticleMarkdownRenderer;
