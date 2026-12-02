import { t } from '../i18n';

/** 供统一按 Promise 成败展示回执的操作使用。 */
export async function writeClipboardText(text: string): Promise<void> {
  if (!await copyTextToClipboard(text)) throw new Error(t('shell:codeBlock.copyFailed'));
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focus = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.readOnly = true;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    const container = focus?.closest('dialog[open]') ?? document.body;
    container.append(area);
    try {
      area.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      area.remove();
      if (focus instanceof HTMLElement) focus.focus({ preventScroll: true });
    }
  }
}
