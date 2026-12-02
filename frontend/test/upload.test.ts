import { afterEach, expect, it, vi } from 'vitest';
import { postWithProgress } from '../src/core/upload';

class TestRequest {
  static current: TestRequest;
  upload = { onprogress: (_event: ProgressEvent) => {}, onload: (_event: ProgressEvent) => {} };
  status = 422;
  statusText = 'Unprocessable Content';
  responseText = '{"error":"format"}';
  open = vi.fn();
  setRequestHeader = vi.fn();
  send = vi.fn();
  onload = () => {};
  onloadend = () => {};
  onabort = () => {};
  abort() { this.onabort(); this.onloadend() }
  constructor() { TestRequest.current = this }
}
afterEach(() => vi.unstubAllGlobals());

it('按请求体字节报告进度，传完后仍等待服务端校验', async () => {
  vi.stubGlobal('XMLHttpRequest', TestRequest);
  const observe = vi.fn();
  const result = postWithProgress('/api/taste/import', new Blob(['test']), {}, observe);
  const request = TestRequest.current;
  request.upload.onprogress(new ProgressEvent('progress', { loaded: 1, total: 4, lengthComputable: true }));
  expect(observe).toHaveBeenLastCalledWith({ loaded: 1, total: 4, sent: false });
  request.upload.onload(new ProgressEvent('load', { loaded: 4, total: 4, lengthComputable: true }));
  expect(observe).toHaveBeenLastCalledWith({ loaded: 4, total: 4, sent: true });
  request.onload();
  request.onloadend();
  const response = await result;
  expect(response.status).toBe(422);
  expect(await response.json()).toEqual({ error: 'format' });
});

it('取消带附件的请求时中止网络传输', async () => {
  vi.stubGlobal('XMLHttpRequest', TestRequest);
  const controller = new AbortController();
  const result = postWithProgress('/api/ai-library/search-plan', '{}', {}, vi.fn(), controller.signal);
  controller.abort();
  await expect(result).rejects.toMatchObject({ name: 'AbortError' });
});
