import { isValidElement, memo, useEffect, useId, useState, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

function prepareMathematics(source: string) {
  return source
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, expression: string) => `$$${expression}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, expression: string) => `$${expression}$`);
}

const figureClass =
  'tutor-figure my-4 overflow-x-auto rounded-xl border border-charcoal-900/10 bg-white p-3 dark:border-white/10 dark:bg-charcoal-950 [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full';

/** Flowcharts and processes. Mermaid (large) is only downloaded when a diagram appears. */
function MermaidBlock({ code }: { code: string }) {
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        const dark = document.documentElement.classList.contains('dark');
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: dark ? 'dark' : 'neutral', fontFamily: 'inherit' });
        const out = await mermaid.render(id, code);
        if (live) setSvg(out.svg);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [code, id]);
  if (failed) return <pre className="tutor-code">{code}</pre>;
  if (!svg) return <div className={`${figureClass} h-24 animate-pulse motion-reduce:animate-none`} aria-label="Drawing diagram" />;
  return <div className={figureClass} role="img" aria-label="Diagram" dangerouslySetInnerHTML={{ __html: svg }} />;
}

/** Graphs and geometry drawn as SVG by the tutor: sanitised before it touches the page. */
function SvgBlock({ code }: { code: string }) {
  const [clean, setClean] = useState('');
  useEffect(() => {
    let live = true;
    import('dompurify').then(({ default: DOMPurify }) => {
      const out = DOMPurify.sanitize(code, { USE_PROFILES: { svg: true, svgFilters: true } });
      if (live) setClean(out.includes('<svg') ? out : '');
    });
    return () => {
      live = false;
    };
  }, [code]);
  if (!clean) return null;
  return <div className={figureClass} role="img" aria-label="Diagram" dangerouslySetInnerHTML={{ __html: clean }} />;
}

function fenced(children: ReactNode) {
  if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return null;
  const language = /language-(\w+)/.exec(children.props.className ?? '')?.[1];
  const code = String(children.props.children ?? '').replace(/\n$/, '');
  return language ? { language, code } : null;
}

const components: Components = {
  pre({ children }) {
    const block = fenced(children);
    if (block?.language === 'mermaid') return <MermaidBlock code={block.code} />;
    if (block?.language === 'svg') return <SvgBlock code={block.code} />;
    return <pre className="tutor-code">{children}</pre>;
  },
};

export const TutorMessage = memo(function TutorMessage({ content, live = false }: { content: string; live?: boolean }) {
  return (
    <div className={`tutor-copy text-[0.975rem] leading-7 text-charcoal-800 dark:text-charcoal-100 ${live ? 'tutor-live' : ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: true }]]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: 'ignore' }]]}
        components={components}
      >
        {prepareMathematics(content)}
      </ReactMarkdown>
    </div>
  );
});
