import { expect, it, vi } from 'vitest';
import { writeClipboardText } from '../src/ui-kit/clipboard';

it('局域网 HTTP 缺少 Clipboard API 时复制选中的文字，并恢复按钮焦点', async () => {
  vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue(undefined as unknown as Clipboard);
  const button = document.createElement('button');
  document.body.append(button);
  button.focus();
  const original = Object.getOwnPropertyDescriptor(document, 'execCommand');
  const execCommand = vi.fn(() => document.querySelector('textarea')?.value === 'sample-text');
  Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
  try {
    await writeClipboardText('sample-text');
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(document.activeElement).toBe(button);
    expect(document.querySelector('textarea')).toBeNull();
    execCommand.mockReturnValue(false);
    await expect(writeClipboardText('sample-text')).rejects.toThrow();
  } finally {
    button.remove();
    if (original) Object.defineProperty(document, 'execCommand', original);
    else Reflect.deleteProperty(document, 'execCommand');
  }
});
