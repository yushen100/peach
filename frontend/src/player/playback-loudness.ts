import { api } from '@peach/legacy/core';
import { clientPlatform } from './external-schemes';
import { appSettingsStore } from '../appearance/settings';

let context: AudioContext | undefined;

function loudnessEndpoint(src: string): string | null {
  if (!URL.canParse(src, location.href)) return null;
  const url = new URL(src, location.href);
  if (url.origin !== location.origin) return null;
  if (url.pathname === '/follow-stream') {
    const query = new URLSearchParams({ source: 'follow', id: url.searchParams.get('id') ?? '' });
    for (const key of ['media', 'quality']) {
      const value = url.searchParams.get(key);
      if (value !== null) query.set(key, value);
    }
    return `/api/playback-loudness?${query}`;
  }
  // 无会话的 /stream 是卡片预览。整片和 HLS 回退共用同一个作品增益。
  const id = url.pathname === '/stream' && url.searchParams.has('session')
    ? url.searchParams.get('id') : /^\/stream\/hls\/(\d+)\/index\.m3u8$/.exec(url.pathname)?.[1];
  return id ? `/api/playback-loudness?id=${encodeURIComponent(id)}` : null;
}

type LoudnessStatus = 'unavailable' | 'unmeasured' | 'busy' | 'measuring' | 'ready';
interface LoudnessResult { gain_db: number | null; status: LoudnessStatus }
const RESULT_POLL_MS = 1000;
const GAIN_SMOOTHING_SECONDS = 0.075;

export function mountPlaybackLoudness(video: HTMLVideoElement, signal: AbortSignal): (src: string) => void {
  // WebKit 的原生 HLS 可能不给 Web Audio 输出样本，同一个 video 在回退时也可能切到 HLS。
  if (typeof AudioContext === 'undefined' || clientPlatform() === 'ios' || navigator.vendor === 'Apple Computer, Inc.') {
    return () => {};
  }
  const settings = appSettingsStore();
  let factor = 1;
  let source: MediaElementAudioSourceNode | undefined;
  let gain: GainNode | undefined;
  let endpoint: string | null = null;
  let lookup: AbortController | undefined;
  let started = false;
  let attempted = false;
  let inFlight = false;
  let status: LoudnessStatus | undefined;
  let checkTimer: number | undefined;
  const enabled = () => settings.value.playbackLoudness;
  const connect = (audio: AudioContext) => {
    if (signal.aborted || gain || audio.state !== 'running' || !enabled() || factor === 1) return;
    try {
      const node = audio.createGain();
      node.gain.value = started ? 1 : factor;
      source = audio.createMediaElementSource(video);
      source.connect(node).connect(audio.destination);
      gain = node;
      if (started) gain.gain.setTargetAtTime(factor, audio.currentTime, GAIN_SMOOTHING_SECONDS);
    } catch {
      // 浏览器无法接管时保留原生输出。
    }
  };
  const unlock = (userGesture = false) => {
    if (!enabled() || gain || (factor === 1 && (!userGesture || !endpoint))) return;
    try {
      const audio = context ??= new AudioContext();
      if (audio.state === 'running') connect(audio);
      else void audio.resume().then(() => connect(audio)).catch(() => {});
    } catch { /* 浏览器无法建立 Web Audio 上下文。 */ }
  };
  const updateOutput = () => {
    if (gain && context) gain.gain.setTargetAtTime(enabled() ? factor : 1, context.currentTime, GAIN_SMOOTHING_SECONDS);
    else unlock();
  };
  const read = (prepare = false) => {
    if (!endpoint || inFlight || !enabled() || signal.aborted) return;
    const request = lookup ??= new AbortController();
    inFlight = true;
    if (prepare) attempted = true;
    void (api(endpoint, { method: prepare ? 'POST' : 'GET', cache: 'no-store', signal: request.signal }) as Promise<LoudnessResult>).then(result => {
      if (request.signal.aborted) return;
      const db = result.gain_db;
      factor = typeof db === 'number' && Number.isFinite(db) ? 10 ** (db / 20) : 1;
      status = result.status;
      if (status === 'busy') attempted = false;
      updateOutput();
    }).catch(() => {
      if (!request.signal.aborted) status = 'unavailable';
    }).finally(() => {
      if (request.signal.aborted) return;
      inFlight = false;
      advance();
    });
  };
  const advance = () => {
    if (!started || !enabled() || inFlight) return;
    if (status === 'unmeasured' && !attempted) read(true);
    if ((status === 'measuring' || status === 'busy') && checkTimer === undefined) {
      checkTimer = window.setTimeout(() => {
        checkTimer = undefined;
        read();
      }, RESULT_POLL_MS);
    }
  };
  const resetRequest = () => {
    lookup?.abort();
    lookup = undefined;
    inFlight = false;
    window.clearTimeout(checkTimer);
    checkTimer = undefined;
  };
  const unsubscribe = settings.subscribe(() => {
    updateOutput();
    if (!lookup) read();
    advance();
  });
  video.addEventListener('playing', () => { started = true; advance() }, { signal });
  signal.addEventListener('abort', () => {
    resetRequest();
    unsubscribe();
    source?.disconnect();
    gain?.disconnect();
  }, { once: true });
  // 手动播放时提前启动 AudioContext，增益就绪前保留原生输出。
  for (const event of ['click', 'keydown'] as const) {
    document.addEventListener(event, () => unlock(true), { capture: true, signal });
  }
  return src => {
    const next = loudnessEndpoint(src);
    if (next === endpoint) return;
    resetRequest();
    endpoint = next;
    factor = 1;
    attempted = false;
    started = false;
    status = undefined;
    updateOutput();
    read();
  };
}
