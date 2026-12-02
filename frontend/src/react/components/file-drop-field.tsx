import { fileDropHandlers } from '../../core/file-drop';
import { t } from '../../i18n';
import { useRef, useState, type ReactNode } from 'react';
import { RiFileTextLine, RiUploadCloud2Line } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import type { UploadReading } from '../../api';
import { UploadProgress } from './upload-progress';

export const DROP_FRAME = 'rounded-xl border border-dashed border-border-button-default bg-background-primary-default data-[drop-target]:border-border-focus-ring data-[drop-target]:bg-background-primary-hover focus-within:border-border-focus-ring';

/** 选择文件按钮与业务操作保留在同一区域，可接收相同来源的拖入文件。 */
export function FileDropArea({ label, disabled = false, accept, onFile, children, className, compact = false, showHint = true }: {
  label: string; disabled?: boolean; accept?: string; onFile(file: File): void;
  children: ReactNode; className?: string; compact?: boolean; showHint?: boolean;
}) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState('');
  const drop = fileDropHandlers(disabled, setOver, files => {
    const file = files[0];
    const matches = !accept || accept.split(',').some(raw => {
      const type = raw.trim().toLowerCase();
      return type.startsWith('.') ? file.name.toLowerCase().endsWith(type) : file.type.toLowerCase() === type;
    });
    if (files.length !== 1 || !matches) {
      setError(files.length !== 1 ? 'oneFile' : 'unsupported');
      return;
    }
    onFile(file);
  });
  return <div role="group" aria-label={label} data-file-drop="" data-drop-target={over || undefined}
    {...drop} onDragOver={event => { if (error) setError(''); drop.onDragOver(event) }} onChangeCapture={() => setError('')}
    className={cx(DROP_FRAME, 'flex min-w-0 flex-wrap items-center gap-2', compact ? 'min-h-9 gap-y-1 py-px ps-px pe-2' : 'px-3 py-2', className)}>
    {children}
    {showHint && <span data-copy-key="shell.fileTransfer.dropHere" className="text-caption-1-regular text-text-secondary">{t('shell:fileTransfer.dropHere')}</span>}
    {error && <span role="alert" data-copy-key={`shell.fileTransfer.${error}`} className="basis-full text-caption-1-regular text-text-error-primary">{t(`shell:fileTransfer.${error}`)}</span>}
  </div>;
}

/** 保存前可重新选择文件。拖放和系统选择器经过同一条校验路径。 */
export function FileDropField({ label, choose, accept, name, hint, disabled, uploading, reading, onFile }: {
  label: string; choose: string; accept: string; name: string; hint: string; disabled: boolean;
  uploading: boolean; reading: UploadReading | null; onFile(file: File): void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return <FileDropArea label={label} disabled={disabled} onFile={onFile} showHint={false}
    className="flex-col flex-nowrap p-4 text-center">
    {name ? <RiFileTextLine aria-hidden className="size-6 text-foreground-icon-secondary" />
      : <RiUploadCloud2Line aria-hidden className="size-6 text-foreground-icon-secondary" />}
    <span className="max-w-full break-all text-body-2-medium text-text-primary">{name || label}</span>
    <span className="text-caption-1-regular text-text-secondary">{hint}</span>
    <Button type="button" variant="secondary" size="small" disabled={disabled} onClick={() => input.current?.click()}>{choose}</Button>
    <input ref={input} type="file" accept={accept} hidden onChange={event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (file) onFile(file);
    }} />
    {uploading && <UploadProgress reading={reading} />}
  </FileDropArea>;
}
