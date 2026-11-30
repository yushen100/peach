import { allowedSetting } from '../../appearance/settings';
import { INTERFACE_LANGUAGE_CHOICES, interfaceLanguage, type InterfaceLanguageChoice } from '../../i18n';

export const AVATAR_SHAPES = ['moon', 'cloud', 'leaf', 'blob', 'diamond', 'orb', 'peach', 'shield', 'square', 'star', 'hexagon', 'drop'] as const;
export const AVATAR_EXPRESSIONS = [
  'calm', 'happy', 'puzzled', 'curious', 'wink', 'relieved', 'focused',
  'sleepy', 'worried', 'surprised', 'excited', 'cheerful', 'relaxed', 'playful',
] as const;
export const AVATAR_COLORS = ['neutral', 'blue', 'teal', 'purple', 'pink', 'red', 'orange', 'cyan', 'lime', 'green', 'rainbow'] as const;

export interface AssistantAvatarStyle {
  shape: typeof AVATAR_SHAPES[number];
  expression: typeof AVATAR_EXPRESSIONS[number];
  color: typeof AVATAR_COLORS[number];
}

export interface AssistantProfile extends AssistantAvatarStyle {
  name: string;
  tag: string;
  description: string;
  language: InterfaceLanguageChoice;
  notify: boolean;
}

export const DEFAULT_ASSISTANT_AVATAR: AssistantAvatarStyle = { shape: 'orb', expression: 'calm', color: 'neutral' };

export function isDefaultAssistantAvatar(look: AssistantAvatarStyle): boolean {
  return look.shape === DEFAULT_ASSISTANT_AVATAR.shape
    && look.expression === DEFAULT_ASSISTANT_AVATAR.expression
    && look.color === DEFAULT_ASSISTANT_AVATAR.color;
}

export function readAssistantProfile(value: unknown): AssistantProfile {
  const profile = (value && typeof value === 'object' ? value : {}) as Partial<AssistantProfile>;
  const text = (input: unknown, length: number) => typeof input === 'string' ? input.slice(0, length) : '';
  return {
    name: text(profile.name, 40), tag: text(profile.tag, 40), description: text(profile.description, 240),
    shape: allowedSetting(profile.shape, AVATAR_SHAPES, DEFAULT_ASSISTANT_AVATAR.shape),
    expression: allowedSetting(profile.expression, AVATAR_EXPRESSIONS, DEFAULT_ASSISTANT_AVATAR.expression),
    color: allowedSetting(profile.color, AVATAR_COLORS, DEFAULT_ASSISTANT_AVATAR.color),
    language: allowedSetting(profile.language, INTERFACE_LANGUAGE_CHOICES, 'auto'),
    notify: profile.notify === true,
  };
}

export const assistantLanguage = (profile: AssistantProfile) => profile.language === 'auto' ? interfaceLanguage : profile.language;
