import { noticeRequestFailure } from './service-status';

/** 浏览器实际送出的请求体字节。load 表示请求体已发送完，响应仍可能失败。 */
export type UploadReading = { loaded: number; total?: number | undefined; sent: boolean };
export type UploadObserver = (reading: UploadReading) => void;

export function postWithProgress(path: string, body: Blob | string, headers: Record<string, string>,
  observe: UploadObserver, signal?: AbortSignal): Promise<Response> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const request = new XMLHttpRequest();
    const abort = () => request.abort();
    request.open('POST', path);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.upload.onprogress = event => observe({
      loaded: event.loaded, total: event.lengthComputable ? event.total : undefined, sent: false,
    });
    request.upload.onload = event => observe({ loaded: event.loaded, total: event.total, sent: true });
    request.onload = () => resolve(new Response(request.status === 204 || request.status === 205 ? null : request.responseText, {
      status: request.status, statusText: request.statusText,
    }));
    request.onerror = () => {
      const error = new TypeError('Failed to fetch');
      noticeRequestFailure(error);
      reject(error);
    };
    request.onabort = () => reject(signal?.reason ?? new DOMException('Aborted', 'AbortError'));
    request.onloadend = () => signal?.removeEventListener('abort', abort);
    signal?.addEventListener('abort', abort, { once: true });
    request.send(body);
  });
}
