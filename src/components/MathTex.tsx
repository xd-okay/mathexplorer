import React from 'react';
import katex from 'katex';

interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = ({ tex, display = false, className = '' }) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Renders text that may contain inline LaTeX ($...$), display LaTeX ($$...$$),
 * bold (**...**), inline code (`...`), and fenced code blocks (```python ... ```).
 */
export const RichMathText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`space-y-2.5 leading-relaxed ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const lines = block.slice(3, -3).split('\n');
          const firstLine = lines[0]?.trim() || '';
          const hasLang = /^[a-zA-Z0-9_+-]+$/.test(firstLine);
          const code = (hasLang ? lines.slice(1) : lines).join('\n').trim();
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl bg-slate-950 text-sky-200 border border-slate-800 p-3.5 text-xs font-mono leading-relaxed"
            >
              <code>{code}</code>
            </pre>
          );
        }

        const paragraphs = block.split(/\n{2,}/).filter((p) => p.trim().length > 0);
        return paragraphs.map((para, pIdx) => (
          <p key={`${bIdx}-${pIdx}`} className="whitespace-pre-wrap">
            {renderInlineTokens(para)}
          </p>
        ));
      })}
    </div>
  );
};

function renderInlineTokens(input: string): React.ReactNode[] {
  // Split by $$...$$, $...$, **...**, `...`
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*|`[^`\n]+?`)/g;
  const parts = input.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
      return (
        <span key={idx} className="block my-2 overflow-x-auto">
          <MathTex tex={part.slice(2, -2).trim()} display />
        </span>
      );
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return <MathTex key={idx} tex={part.slice(1, -1).trim()} />;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-sky-500 dark:text-sky-300">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
