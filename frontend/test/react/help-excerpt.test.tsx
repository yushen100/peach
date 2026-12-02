import { renderToStaticMarkup } from 'react-dom/server';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { HelpExcerpt } from '../../src/react/search/help-excerpt';
import { HelpReply } from '../../src/react/search/assistant-help';
import { readAssistantProfile } from '../../src/react/search/assistant-profile';

const source = 'https://peach.video/en/help/';

function renderExcerpt(excerpt: string): Document {
  return new DOMParser().parseFromString(renderToStaticMarkup(<HelpExcerpt excerpt={excerpt} source={source} />), 'text/html');
}

describe('official help Markdown', () => {
  it('opens the cited source and returns keyboard focus to the same paragraph', async () => {
    const paragraph = 'Keep the **data volume**.';
    const result = {
      answer: 'Check the mount.\n\n' + paragraph,
      sources: [{ url: source, excerpt: 'Media files' }, { url: source + '#data', excerpt: 'Persistent data' }],
      citations: [{ paragraph, source: 2 }],
    };
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => root.render(<HelpReply result={result} profile={readAssistantProfile({})} />));
      const references = host.querySelectorAll<HTMLButtonElement>('[data-ai-help-markdown] p sup button');
      expect(references).toHaveLength(1);
      const reference = references[0]!;
      expect(reference.closest('p')?.textContent).toBe('Keep the data volume.[2]');
      const toggle = host.querySelector('[data-ai-help-sources] button[aria-expanded]')!;
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
      await act(async () => reference.click());
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      const sourceRow = document.getElementById(reference.getAttribute('aria-controls')!)!;
      expect(document.activeElement).toBe(sourceRow);
      expect(sourceRow.querySelector('a')?.href).toBe(source + '#data');
      await act(async () => sourceRow.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      expect(document.activeElement).toBe(reference);
      await act(async () => root.render(<HelpReply result={{ ...result, citations: [] }} profile={readAssistantProfile({})} />));
      expect(host.querySelector('p sup button')).toBeNull();
      expect(host.querySelectorAll('[data-ai-help-source]')).toHaveLength(2);
    } finally {
      await act(async () => root.unmount());
      host.remove();
    }
  });
  it('renders a heading, a list, code and a link relative to the official help page', () => {
    const doc = renderExcerpt('## Docker\n\n- Keep `/data`.\n- Open the [network guide](#network).');
    expect(doc.querySelector('h2')?.textContent).toBe('Docker');
    expect(doc.querySelectorAll('ul li')).toHaveLength(2);
    expect(doc.querySelector('code')?.textContent).toBe('/data');
    const link = doc.querySelector('a');
    expect(link?.href).toBe(source + '#network');
    expect(link?.target).toBe('_blank');
    expect(link?.rel).toBe('noopener noreferrer');
  });

  it('keeps link text without running HTML or loading remote images', () => {
    const doc = renderExcerpt([
      '[Unsafe](javascript:alert%281%29)',
      '![Remote image](https://example.org/pixel.png)',
      '<iframe src="https://example.org"></iframe>',
    ].join('\n\n'));
    expect(doc.body.textContent).toContain('Unsafe');
    expect(doc.querySelector('a, img, iframe')).toBeNull();
  });

  it('renders GFM table cells, a semantic quote, and a shared code block with preserved indentation', () => {
    const doc = renderExcerpt([
      '| State | Meaning |',
      '| --- | --- |',
      '| `included` | Exported |',
      '',
      '> Keep the original.',
      '',
      '```python',
      'def report():',
      '    return True',
      '```',
    ].join('\n'));
    expect(doc.querySelector('table th')?.textContent).toBe('State');
    expect(doc.querySelector('table td code')?.textContent).toBe('included');
    expect(doc.querySelector('blockquote')?.textContent).toContain('Keep the original.');
    expect(doc.querySelector('[data-code-block] pre code')?.textContent).toBe('def report():\n    return True');
  });
});
