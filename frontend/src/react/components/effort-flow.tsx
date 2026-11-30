import { useEffect, useId, useState, type CSSProperties } from 'react';
import './effort-flow.css';

const processingBeam = {
  glow: 'M25 14C61 7 102 10 140 9S199 1 240 1V25C200 24 180 18 140 18S63 17 25 14Z',
  trail: 'M31 14C67 10 104 12 140 10S196 3 240 4V23C199 23 181 17 140 16S68 15 31 14Z',
  light: 'M62 14C96 12 114 14 145 12S197 5 240 6V21C202 21 174 16 145 15S96 15 62 14Z',
};
const modelBeam = {
  glow: 'M47 14C79 15 87 11 111 11C135 5 166 7 186 3C205 3 225 1 240 0V27C216 26 203 25 187 24C162 23 139 20 111 17C89 15 72 15 47 14Z',
  trail: 'M58 14C77 15 96 12 113 12C129 7 158 9 180 5C200 5 219 2 240 2V25C216 24 204 25 185 21C159 20 140 18 113 17C94 15 76 15 58 14Z',
  light: 'M88 14C115 14 125 10 146 10C175 8 200 6 240 4V23C195 22 171 18 146 17C125 16 112 15 88 14Z',
};

export function EffortFlow({ animate = true, variant = 'processing' }: {
  animate?: boolean; variant?: 'processing' | 'model';
}) {
  const id = useId();
  const beam = variant === 'model' ? modelBeam : processingBeam;
  const [hidden, setHidden] = useState(document.hidden);
  useEffect(() => {
    const changed = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', changed);
    return () => document.removeEventListener('visibilitychange', changed);
  }, []);
  return <div aria-hidden="true" data-effort-flow="" data-variant={variant} data-motion={animate && !hidden ? 'running' : 'paused'}>
    <svg viewBox="0 0 240 27" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}-trail`} gradientUnits="userSpaceOnUse" x1="27" x2="240">
          <stop offset="0" stopColor="var(--color-accent-700)" stopOpacity="0" />
          <stop offset=".27" stopColor="var(--color-accent-600)" stopOpacity=".6" />
          <stop offset=".68" stopColor="var(--color-accent-500)" />
          <stop offset="1" stopColor="var(--color-accent-400)" />
        </linearGradient>
        <linearGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" x1="65" x2="240">
          <stop offset="0" stopColor="var(--color-accent-500)" stopOpacity="0" />
          <stop offset=".54" stopColor="var(--color-accent-400)" stopOpacity=".7" />
          <stop offset=".79" stopColor="var(--color-accent-200)" />
          <stop offset="1" stopColor="var(--color-accent-50)" />
        </linearGradient>
        <filter id={`${id}-glow`} x="0" y="-8" width="255" height="43" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
        <filter id={`${id}-soft`} x="0" y="-8" width="255" height="43" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation=".85" />
        </filter>
      </defs>
      <path d={beam.glow}
        fill={`url(#${id}-trail)`} filter={`url(#${id}-glow)`} opacity=".68" />
      <path d={beam.trail}
        fill={`url(#${id}-trail)`} />
      <path d={beam.light}
        fill={`url(#${id}-light)`} filter={`url(#${id}-soft)`} />
    </svg>
    {Array.from({ length: 16 }, (_, at) => <i key={at} style={{
      '--particle-y': `${(at * 7 + 3) % 25}px`,
      '--particle-width': `${1.5 + (at % 4)}px`,
      '--particle-delay': `${-at * .11}s`,
    } as CSSProperties} />)}
  </div>;
}
