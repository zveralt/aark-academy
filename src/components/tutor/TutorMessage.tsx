import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

function prepareMathematics(source: string) {
  return source
    .replace(/\\\[([\s\S]+?)\\\]/g, (_, expression: string) => `$$${expression}$$`)
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, expression: string) => `$${expression}$`);
}

export const TutorMessage = memo(function TutorMessage({ content }: { content: string }) {
  return (
    <div className="tutor-copy text-[0.975rem] leading-7 text-charcoal-800 dark:text-charcoal-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: true }]]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: 'ignore' }]]}
      >
        {prepareMathematics(content)}
      </ReactMarkdown>
    </div>
  );
});
