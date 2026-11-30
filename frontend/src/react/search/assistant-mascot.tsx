import { useEffect, useId, useRef, type Ref } from 'react';
import { DEFAULT_ASSISTANT_AVATAR, type AssistantAvatarStyle } from './assistant-profile';
import './assistant-mascot.css';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const POINTER_TRACKING = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
const EASE_IN_OUT = 'cubic-bezier(.77, 0, .175, 1)';
const REST = 'translate(0, 0) rotate(0deg) scale(1)';

const GREETING = [
  { transform: REST, easing: EASE_OUT },
  { transform: 'translateY(-8px) scale(.96, 1.07)', offset: .42, easing: EASE_IN_OUT },
  { transform: 'translateY(2px) scale(1.07, .94)', offset: .76, easing: EASE_OUT },
  { transform: REST },
];
const IDLE_TILT = [
  { transform: REST, easing: EASE_OUT },
  { transform: 'translate(6px, -2px) rotate(27deg) scale(1.06, .96)', offset: .32 },
  { transform: 'translate(6px, -2px) rotate(27deg) scale(1.06, .96)', offset: .63, easing: EASE_IN_OUT },
  { transform: 'translateX(-2px) rotate(-6deg)', offset: .86, easing: EASE_OUT },
  { transform: REST },
];

const REACTIONS = [
  {
    id: 'peach-mascot-roll', duration: 640,
    frames: [
      { transform: REST, easing: EASE_OUT },
      { transform: 'translate(-8px, 3px) rotate(-18deg) scale(1.11, .86)', offset: .18, easing: EASE_IN_OUT },
      { transform: 'translate(14px, -8px) rotate(170deg) scale(.94, 1.04)', offset: .55, easing: EASE_IN_OUT },
      { transform: 'translate(0, 3px) rotate(360deg) scale(1.12, .86)', offset: .82, easing: EASE_OUT },
      { transform: 'translate(0, 0) rotate(360deg) scale(1)' },
    ],
  },
  {
    id: 'peach-mascot-hop', duration: 540,
    frames: [
      { transform: REST, easing: EASE_OUT },
      { transform: 'translateY(4px) scale(1.12, .84)', offset: .18, easing: EASE_OUT },
      { transform: 'translateY(-17px) scale(.9, 1.13)', offset: .43, easing: EASE_IN_OUT },
      { transform: 'translateY(3px) scale(1.12, .85)', offset: .71, easing: EASE_OUT },
      { transform: 'translateY(-3px) scale(.98, 1.04)', offset: .86, easing: EASE_OUT },
      { transform: REST },
    ],
  },
  {
    id: 'peach-mascot-wobble', duration: 570,
    frames: [
      { transform: REST, easing: EASE_OUT },
      { transform: 'translateX(-7px) rotate(-21deg)', offset: .24, easing: EASE_IN_OUT },
      { transform: 'translateX(6px) rotate(17deg)', offset: .51, easing: EASE_IN_OUT },
      { transform: 'translateX(-3px) rotate(-8deg)', offset: .74, easing: EASE_OUT },
      { transform: REST },
    ],
  },
  {
    id: 'peach-mascot-squish', duration: 450,
    frames: [
      { transform: REST, easing: EASE_OUT },
      { transform: 'translateY(7px) scale(1.23, .72)', offset: .28, easing: EASE_OUT },
      { transform: 'translateY(-4px) scale(.91, 1.13)', offset: .58, easing: EASE_OUT },
      { transform: 'translateY(1px) scale(1.04, .97)', offset: .8, easing: EASE_OUT },
      { transform: REST },
    ],
  },
];

const SHELLS: Record<AssistantAvatarStyle['shape'], string> = {
  orb: 'M32 6C47 6 58 17 58 32S47 58 32 58 6 47 6 32 17 6 32 6Z',
  peach: 'M32 17C23 8 9 12 7 25 4 38 15 49 27 56c4 2 6 2 10 0 12-7 23-18 20-31-2-13-16-17-25-8Z',
  shield: 'M29 9c2-2 4-2 6 0 7 5 14 7 19 8 3 1 4 3 4 7-1 13-3 21-14 28-10 7-13 8-17 5C12 49 7 40 6 26c0-4 1-7 4-8 8-2 13-5 19-9Z',
  square: 'M22 8c4 0 16-1 21 0 10 1 15 6 15 17v15c0 12-5 16-17 17l-17 1C12 58 7 52 7 41V24C7 14 12 9 22 8Z',
  cloud: 'M16 53C3 53 2 35 12 31c1-7 6-12 12-12 6-10 19-9 24 1 8 1 12 7 11 13 8 8 3 19-8 20Z',
  diamond: 'M25 10c4-5 9-6 14 0l15 15c5 5 6 9 0 15L39 55c-5 5-10 4-14 0L10 40c-5-5-5-10 0-15Z',
  leaf: 'M48 10c6-3 8 0 8 6 0 13-1 26-14 35-10 7-27 7-33-5-6-11 0-22 11-28 8-4 20-4 28-8Z',
  blob: 'M14 14C25 5 45 6 54 16c8 10 2 19 2 26 0 10-9 15-21 14C21 57 8 50 6 36 4 26 7 20 14 14Z',
  star: 'M28 10c2-6 6-6 9 0l5 10 11 2c7 1 8 5 3 10l-8 8 2 10c1 6-3 8-8 5l-10-5-11 5c-5 3-8 1-7-5l2-11-8-8c-5-5-3-9 3-10l11-2Z',
  hexagon: 'M25 9c5-3 9-3 14 0l13 8c5 3 7 7 7 13v7c0 6-2 9-7 12l-13 8c-5 3-9 3-14 0l-13-8c-5-3-7-6-7-12v-8c0-6 3-9 7-12Z',
  drop: 'M26 11c4-6 9-6 13 1 5 8 18 17 18 31 0 11-11 16-24 16C19 59 8 52 8 41 8 28 20 20 26 11Z',
  moon: 'M44 9c5 1 7 4 4 8-6 8-7 17-2 25 3 4 6 6 9 8 3 3 0 6-5 7-11 4-26 2-35-6C5 43 4 29 12 19 19 10 33 6 44 9Z',
};
const FACES: Record<AssistantAvatarStyle['expression'], string> = {
  calm: 'M24 29v6m16-6v6',
  happy: 'M21 34q3-6 6 0m10 0q3-6 6 0',
  curious: 'M24 29v6m16-5v3m-3-9 6-2',
  wink: 'M24 29v6m12-2 7-2',
  focused: 'M24 29v5m16-5v5m-19-9 6 2m10 0 6-2',
  sleepy: 'M21 34h6m10 0h6',
  surprised: 'M24 31v1m16-1v1m-10 8q2 3 4 0',
  cheerful: 'M21 33q3-5 6 0m10 0q3-5 6 0m-14 6q3 4 6 0',
  puzzled: 'M25 29v6m14-3v2m-4-11 6 1m-11 18h4',
  relieved: 'M20 31q4 4 8 0m8 0q4 4 8 0m-15 8q3 3 6 0',
  excited: 'M21 33q3-7 7 0m8 0q4-7 7 0m-13 6v2m4-2v2',
  worried: 'M24 31v4m16-4v4m-19-11 6-3m10 0 6 3m-14 16q3-3 6 0',
  relaxed: 'M21 32l6 1m10 0 6-1m-14 7q3 2 6 0',
  playful: 'M23 27v8m14-4q3-4 7 0m-15 7q4 5 8-1',
};

export function AssistantAvatar({ look, svgRef, eyes, lids, animated, showExpression = true }: {
  look: AssistantAvatarStyle; svgRef?: Ref<SVGSVGElement>; eyes?: Ref<SVGGElement>;
  lids?: Ref<SVGGElement>; animated?: boolean; showExpression?: boolean;
}) {
  const palette = useId();
  const rainbow = look.color === 'rainbow';
  return <svg ref={svgRef} data-ai-assistant-mascot-body="" data-ai-avatar-color={look.color}
    viewBox="0 0 64 64" aria-hidden="true">
    {rainbow ? <defs>
      <linearGradient id={palette} x2="1" y2="1">
        <stop stopColor="var(--color-chart-4)" />
        <stop stopColor="var(--color-chart-5)" offset=".5" />
        <stop stopColor="var(--color-chart-3)" offset="1" />
      </linearGradient>
    </defs> : null}
    <path data-ai-assistant-mascot-shell="" d={SHELLS[look.shape]}
      fill={rainbow ? `url(#${palette})` : 'var(--assistant-avatar-fill)'} />
    {showExpression ? <g ref={eyes} data-ai-assistant-mascot-gaze="">
      <g ref={lids} data-ai-assistant-mascot-lids="" data-ai-avatar-blink={animated || undefined}>
        <path d={FACES[look.expression]} fill="none" />
      </g>
    </g> : null}
  </svg>;
}

export function AssistantMascot({ label, look = DEFAULT_ASSISTANT_AVATAR, large = false }: {
  label: string; look?: AssistantAvatarStyle; large?: boolean;
}) {
  const surface = useRef<HTMLButtonElement>(null);
  const body = useRef<SVGSVGElement>(null);
  const eyes = useRef<SVGGElement>(null);
  const lids = useRef<SVGGElement>(null);
  const ripple = useRef<SVGCircleElement>(null);
  const reaction = useRef<Animation | null>(null);
  const idle = useRef<Animation | null>(null);
  const nextReaction = useRef(0);
  const lastInteraction = useRef(-Infinity);

  useEffect(() => {
    const button = surface.current;
    const orb = body.current;
    const gaze = eyes.current;
    const ring = ripple.current;
    if (!button || !orb || !gaze || !ring) return;

    const pointer = matchMedia(POINTER_TRACKING);
    const reducedMotion = matchMedia(REDUCED_MOTION);
    let frame = 0;
    let clientX = 0, clientY = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      gaze.style.translate = '';
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pointer.matches) return;
      lastInteraction.current = performance.now();
      clientX = event.clientX;
      clientY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const { left, top, width, height } = button.getBoundingClientRect();
        const x = clientX - left - width / 2;
        const y = clientY - top - height / 2;
        const distance = Math.max(110, Math.hypot(x, y));
        gaze.style.translate = `${4.8 * x / distance}px ${3.8 * y / distance}px`;
      });
    };
    const stopAnimations = () => {
      reaction.current?.cancel();
      idle.current?.cancel();
      ring.getAnimations().forEach(animation => animation.cancel());
    };
    const animateIdle = (frames: Keyframe[], id: string, duration: number) => {
      if (reducedMotion.matches || document.hidden || reaction.current?.playState === 'running') return;
      idle.current = orb.animate(frames, { id, duration, easing: EASE_IN_OUT });
    };
    const greeting = window.setTimeout(() => {
      if (nextReaction.current === 0) animateIdle(GREETING, 'peach-mascot-greeting', 850);
    }, 550);
    const nudge = window.setInterval(() => {
      if (performance.now() - lastInteraction.current >= 3500) animateIdle(IDLE_TILT, 'peach-mascot-idle', 1350);
    }, 11000);
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    pointer.addEventListener('change', reset);
    reducedMotion.addEventListener('change', stopAnimations);
    return () => {
      reset();
      stopAnimations();
      clearTimeout(greeting);
      clearInterval(nudge);
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      pointer.removeEventListener('change', reset);
      reducedMotion.removeEventListener('change', stopAnimations);
    };
  }, []);

  function play() {
    lastInteraction.current = performance.now();
    const orb = body.current;
    if (!orb || !lids.current || reaction.current?.playState === 'running') return;
    if (matchMedia(REDUCED_MOTION).matches) {
      reaction.current = lids.current.animate([{ opacity: 1 }, { opacity: .25 }, { opacity: 1 }], 140);
      return;
    }
    const { id, duration, frames } = REACTIONS[nextReaction.current]!;
    nextReaction.current = (nextReaction.current + 1) % REACTIONS.length;
    const current = getComputedStyle(orb).transform;
    idle.current?.cancel();
    reaction.current = orb.animate([{ ...frames[0], transform: current }, ...frames.slice(1)], { id, duration });
    if (id === 'peach-mascot-hop') ripple.current?.animate([
      { opacity: 0, transform: 'scale(.9)' },
      { opacity: .65, transform: 'scale(1)', offset: .26 },
      { opacity: 0, transform: 'scale(1.55)' },
    ], { delay: 130, duration: 390, easing: EASE_OUT });
  }

  return <button ref={surface} type="button" data-ai-assistant-mascot="" data-ai-avatar-large={large || undefined}
    aria-label={label} data-copy-interact="" onClick={play}>
    <svg data-ai-assistant-mascot-ripple="" viewBox="0 0 64 64" aria-hidden="true">
      <circle ref={ripple} cx="32" cy="34" r="25" />
    </svg>
    <AssistantAvatar look={look} svgRef={body} eyes={eyes} lids={lids} animated />
  </button>;
}
