import { vi } from 'vitest';
import type { UploadObserver } from '../../src/core/upload';

/** 组件测试复用各自的 HTTP 夹具，并在响应前交付传输结束事件。 */
vi.mock('../../src/core/upload', () => ({
  postWithProgress: async (path: string, body: Blob | string, headers: Record<string, string>, observe: UploadObserver, signal?: AbortSignal) => {
    const total = typeof body === 'string' ? new Blob([body]).size : body.size;
    observe({ loaded: total, total, sent: true });
    return fetch(path, { method: 'POST', body, headers, ...(signal ? { signal } : {}) });
  },
}));
