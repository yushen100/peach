import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useMemo, type ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { CodeBlock } from '../components/code-block';

export function HelpQuote({ children, source, ruled = true }: { children: ReactNode; source?: string; ruled?: boolean }) {
  return <blockquote cite={source} data-ai-help-quote=""
    className={cx('m-0 flex min-w-0 flex-col gap-2', ruled && 'border-s-2 border-separator-border ps-3')}>
    {children}
  </blockquote>;
}

const components: Components = {
  a: ({ href, children }) => href ?
    <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> : <>{children}</>,
  blockquote: ({ children }) => <HelpQuote>{children}</HelpQuote>,
  pre: ({ node, children }) => {
    const code = node?.children[0];
    if (code?.type !== 'element' || code.tagName !== 'code') return <pre>{children}</pre>;
    const classes = code.properties.className;
    const language = Array.isArray(classes) ? classes.find(value => typeof value === 'string' && value.startsWith('language-')) : undefined;
    const text = code.children.map(child => child.type === 'text' ? child.value : '').join('');
    return <CodeBlock surface="embedded" code={text.replace(/\n$/, '')}
      language={typeof language === 'string' ? language.slice('language-'.length) : undefined} />;
  },
  table: ({ children }) => <div data-static-table="" data-ai-help-table="" className="min-w-0 overflow-x-auto">
    <table className="bui-table">{children}</table>
  </div>,
};

const disallowedElements = ['img'];

export function HelpExcerpt({ excerpt, source, paragraphEnd }: {
  excerpt: string; source?: string; paragraphEnd?: ((paragraph: string) => ReactNode) | undefined;
}) {
  const markdownComponents = useMemo<Components>(() => paragraphEnd ? {
    ...components,
    p: ({ node, children }) => <p>{children}{node?.position && paragraphEnd(
      excerpt.slice(node.position.start.offset, node.position.end.offset),
    )}</p>,
  } : components, [excerpt, paragraphEnd]);
  return <div data-ai-help-markdown="" className="flex min-w-0 flex-col gap-2 text-body-regular wrap-anywhere">
    <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={disallowedElements} components={markdownComponents} urlTransform={link => {
      if (!source) return undefined;
      try {
        const url = new URL(link, source);
        return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
      } catch {
        return undefined;
      }
    }}>{excerpt}</Markdown>
  </div>;
}
