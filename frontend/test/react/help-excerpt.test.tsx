import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HelpExcerpt } from '../../src/react/search/help-excerpt';

const source = 'https://peach.video/en/help/';

function renderExcerpt(excerpt: string): Document {
  return new DOMParser().parseFromString(renderToStaticMarkup(<HelpExcerpt excerpt={excerpt} source={source} />), 'text/html');
}

describe('official help Markdown', () => {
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
