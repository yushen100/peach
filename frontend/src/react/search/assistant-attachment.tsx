import { useEffect, useRef, useState, type ClipboardEventHandler, type DragEvent } from 'react';
import { RiCloseLine, RiFileTextLine, RiVideoLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { encodeFile, IMAGE_BYTES } from '../feedback/capture';
import { ErrorText } from '../settings/section';
import { assistantCopy } from './assistant-workspace';

const copy = (key: string) => assistantCopy('attachment.' + key);
const imageTypes = ['image/png', 'image/jpeg', 'image/webp'];
const textExtensions = ['.log', '.txt', '.json', '.jsonl', '.md', '.csv'];
const videoTypes: Record<string, string> = {
  '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/mov', '.webm': 'video/webm',
  '.mpeg': 'video/mpeg', '.mpg': 'video/mpeg',
};
const accept = [...imageTypes, ...textExtensions, ...Object.keys(videoTypes)].join(',');
const logBytes = 64 * 1024;
const videoBytes = 50 * 1024 * 1024;

export type AssistantAttachment =
  | { kind: 'image'; name: string; preview: string; data: string }
  | { kind: 'video'; name: string; mime_type: string; data: string }
  | { kind: 'text'; name: string; text: string };

export type AttachmentPreview = { kind: 'image'; name: string; preview: string }
  | { kind: 'video' | 'text'; name: string };

export function attachmentPreview(file: AssistantAttachment): AttachmentPreview {
  return file.kind === 'image' ? { kind: 'image', name: file.name, preview: file.preview }
    : { kind: file.kind, name: file.name };
}

export function attachmentPayload(file: AssistantAttachment | null) {
  if (!file) return {};
  if (file.kind === 'text') return { attachment_text: file.text };
  if (file.kind === 'video') return { video: { mime_type: file.mime_type, data: file.data } };
  return { image: file.data };
}

export function acceptsVideoInput(connection?: { id: string; base_url?: string; protocol?: string }) {
  return Boolean(connection?.base_url && (connection.protocol ?? connection.id) === 'openai');
}

async function readAttachment(file: File, onProgress: (value: number) => void): Promise<AssistantAttachment> {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (imageTypes.includes(file.type)) {
    if (!file.size || file.size > IMAGE_BYTES) throw new Error('imageLimit');
    const data = await encodeFile(file, onProgress);
    return { kind: 'image', name: file.name, data, preview: `data:${file.type};base64,${data}` };
  }
  if (textExtensions.includes(extension)) {
    if (file.size > logBytes) throw new Error('textLimit');
    const bytes = await file.arrayBuffer();
    onProgress(1);
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    if (!text.trim() || text.includes('\0')) throw new Error('textUnreadable');
    return { kind: 'text', name: file.name, text };
  }
  const videoType = videoTypes[extension];
  if (videoType) {
    if (!file.size || file.size > videoBytes) throw new Error('videoLimit');
    const data = await encodeFile(file, onProgress);
    return { kind: 'video', name: file.name, mime_type: videoType, data };
  }
  throw new Error('unsupported');
}

export function AttachmentDisplay({ file }: { file: AttachmentPreview }) {
  if (file.kind === 'image') return <img src={file.preview} alt={copy('imagePreview')}
    className="max-h-56 max-w-full self-end rounded-xl object-contain" />;
  const Icon = file.kind === 'video' ? RiVideoLine : RiFileTextLine;
  return <span className="flex min-w-0 items-center gap-1 text-caption-1-medium text-text-primary">
    <Icon size={16} className="shrink-0" aria-hidden />
    <span className="truncate" title={file.name}>{file.name}</span>
  </span>;
}

export function useAssistantAttachment(disabled: boolean) {
  const [file, setFile] = useState<AssistantAttachment | null>(null);
  const [readingFile, setReadingFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [fastCompletion, setFastCompletion] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [selection, setSelection] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const active = useRef<AbortController | null>(null);
  const dragDepth = useRef(0);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (!file) return;
    const timeout = window.setTimeout(() => setShowCompletion(false), 520);
    return () => window.clearTimeout(timeout);
  }, [file]);
  useEffect(() => {
    if (disabled) {
      dragDepth.current = 0;
      setDragging(false);
    }
  }, [disabled]);
  const clear = () => {
    active.current?.abort();
    active.current = null;
    setFile(null);
    setError('');
    setReadingFile(null);
    setProgress(null);
    setFastCompletion(false);
    setShowCompletion(false);
  };
  const attach = async (selected: File) => {
    active.current?.abort();
    setError('');
    setProgress(null);
    setFastCompletion(false);
    setShowCompletion(false);
    const controller = new AbortController();
    active.current = controller;
    setSelection(previous => previous + 1);
    setReadingFile(selected);
    const started = performance.now();
    try {
      const prepared = await readAttachment(selected, value => {
        if (!controller.signal.aborted) setProgress(value);
      });
      if (!controller.signal.aborted) {
        setFastCompletion(performance.now() - started < 180);
        setShowCompletion(true);
        setFile(prepared);
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const reason = cause instanceof Error ? cause.message : '';
        setError(copy(['imageLimit', 'videoLimit', 'textLimit', 'unsupported', 'textUnreadable'].includes(reason)
          ? reason : 'unreadable'));
      }
    } finally {
      if (!controller.signal.aborted) setReadingFile(null);
    }
  };
  const onPaste: ClipboardEventHandler<HTMLFormElement> = event => {
    const data = event.clipboardData;
    const files = data.files.length ? Array.from(data.files) : Array.from(data.items)
      .map(item => item.kind === 'file' ? item.getAsFile() : null)
      .filter(file => file !== null);
    if (disabled || !files.length) return;
    event.preventDefault();
    if (files.length > 1) setError(copy('oneFile'));
    else void attach(files[0]);
  };
  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');
  const dropTarget = {
    onDragEnter(event: DragEvent<HTMLDivElement>) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (!disabled && ++dragDepth.current === 1) setDragging(true);
    },
    onDragOver(event: DragEvent<HTMLDivElement>) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
    },
    onDragLeave() {
      if (dragDepth.current && --dragDepth.current === 0) setDragging(false);
    },
    onDrop(event: DragEvent<HTMLDivElement>) {
      const files = event.dataTransfer.files;
      if (!files.length && !hasFiles(event)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      if (disabled) return;
      if (files.length > 1) setError(copy('oneFile'));
      else if (files.length) void attach(files[0]);
    },
  };
  const fileInput = <input ref={input} type="file" accept={accept} hidden aria-label={copy('add')}
    onChange={event => {
      const [selected] = event.currentTarget.files ?? [];
      event.currentTarget.value = '';
      if (selected && !disabled) void attach(selected);
    }} />;
  const readyFile = readingFile ? null : file;
  const name = readingFile?.name ?? readyFile?.name;
  const percent = progress === null ? undefined : Math.round(progress * 100);
  const video = readyFile?.kind === 'video' || (readingFile
    && Object.hasOwn(videoTypes, readingFile.name.slice(readingFile.name.lastIndexOf('.')).toLowerCase()));
  const FileIcon = video ? RiVideoLine : RiFileTextLine;
  const preview = name ? <div key={selection} className="flex min-w-0 items-center gap-2.5">
    <div data-ai-attachment-card="" data-ready={Boolean(readyFile) || undefined} data-show-completion={showCompletion || undefined} title={name}
      className="relative flex size-14 shrink-0 flex-col justify-end overflow-hidden rounded-xl border border-border-button-default bg-background-secondary-default p-1.5">
      {readyFile?.kind === 'image'
        ? <img data-ai-attachment-ready="" src={readyFile.preview} alt={copy('imagePreview')} className="absolute inset-0 size-full object-cover" />
        : <>
          <FileIcon size={18} className="absolute start-1.5 top-1.5 text-foreground-icon-secondary" aria-hidden />
          <span data-ai-attachment-name="" className="truncate text-caption-1-regular text-text-secondary">{name}</span>
        </>}
      <svg data-ai-attachment-progress="" data-phase={readingFile ? percent === undefined ? 'indeterminate' : 'reading' : 'ready'}
        data-fast={fastCompletion || undefined} viewBox="0 0 56 56"
        className="pointer-events-none absolute inset-0 size-full text-accent-600" aria-hidden>
        <rect x="1" y="1" width="54" height="54" rx="11" fill="none" pathLength={100}
          stroke="currentColor" strokeWidth="1.5"
          strokeDasharray={readingFile ? percent === undefined ? '24 76' : `${percent} 100` : '100 100'} />
      </svg>
      <span data-ai-attachment-percent="" aria-hidden
        className="pointer-events-none absolute end-0.5 top-0.5 rounded-full bg-background-primary-default/90 px-1 text-caption-1-medium text-badge-new-text tabular-nums">
        {readyFile ? '100%' : percent === undefined ? '…' : `${percent}%`}
      </span>
      <Button type="button" size="xs" iconOnly variant="ghost" leadingIcon={RiCloseLine}
        data-ai-attachment-remove=""
        className="absolute end-0.5 top-0.5 size-5"
        aria-label={copy('remove')} title={copy('remove')} onClick={clear} />
    </div>
    {readingFile ? <span role="progressbar" aria-label={copy('reading')} aria-valuenow={percent}
      className="min-w-0 text-caption-1-regular text-text-secondary">
      <span data-copy-key="catalog.libraryAssistant.attachment.reading">{copy('reading')}</span>
    </span> : null}
  </div> : null;
  return {
    file: readyFile, reading: Boolean(readingFile), clear, fileInput, choose: () => input.current?.click(),
    onPaste, dropTarget, dragging: dragging && !disabled, preview, status: error ? <ErrorText>{error}</ErrorText> : null,
  };
}
