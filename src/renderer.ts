export const WIDTH = 1080;
export const HEIGHT = 1920;
export const sample = 'شكراً من القلب مس تيماء على تعبك واهتمامك. أسلوبك في الشرح رائع وبسيط، وقدرتِ تخلي الرياضيات مادة ممتعة ومفهومة. بنتي صارت تحب الدرس وتنتظره، وثقتها بنفسها تحسّنت كثير. ممتنين لوجود معلمة مثلك، الله يعطيكِ ألف عافية 🤍';
export const templates = [
  { id: 'ivory', name: 'Ivory & Ink', mood: 'Quiet, timeless elegance', bg: '#f3eee4', ink: '#282d28', accent: '#9b8051' },
  { id: 'emerald', name: 'Emerald Atelier', mood: 'Rich green, golden details', bg: '#143e35', ink: '#f7efdc', accent: '#c9af77' },
  { id: 'rose', name: 'Rose Reverie', mood: 'Soft blush, graceful curves', bg: '#f2dedc', ink: '#603b40', accent: '#ac7278' },
  { id: 'midnight', name: 'Midnight Muse', mood: 'Celestial blue, luminous gold', bg: '#172438', ink: '#fff2db', accent: '#c7a978' },
  { id: 'editorial', name: 'The Editorial', mood: 'Bold type, gallery simplicity', bg: '#f5f3ed', ink: '#212824', accent: '#71816d' },
  { id: 'terracotta', name: 'Terra Notes', mood: 'Warm earth, sculptural shapes', bg: '#ae5744', ink: '#fff4e2', accent: '#e6b38b' },
  { id: 'lilac', name: 'Lilac Letter', mood: 'A delicate personal keepsake', bg: '#e9e4f0', ink: '#4e4561', accent: '#9383ac' },
  { id: 'noir', name: 'Noir Signature', mood: 'Black velvet, champagne gold', bg: '#22211f', ink: '#f1e4cb', accent: '#b69b6b' },
  { id: 'golden-study', name: 'Golden Study', mood: 'Cinematic portrait, ivory & gold', bg: '#101b20', ink: '#efcea0', accent: '#d4ae73' },
  { id: 'golden-editorial', name: 'Golden Editorial', mood: 'Portrait-led, polished brass', bg: '#121b20', ink: '#efcea0', accent: '#d4ae73' },
  { id: 'golden-legacy', name: 'Golden Legacy', mood: 'A luminous signature keepsake', bg: '#17201f', ink: '#efcea0', accent: '#d4ae73' },
  { id: 'premium-obsidian', name: 'Obsidian Gold', mood: 'Natural marble, luminous gold', bg: '#141a19', ink: '#f4e5c6', accent: '#c9a26b' },
  { id: 'premium-maison', name: 'Maison Bordeaux', mood: 'Burgundy velvet, rose gold', bg: '#401f2a', ink: '#f0d9ce', accent: '#c89c8c' },
  { id: 'premium-champagne', name: 'Champagne Atelier', mood: 'Warm silk, sculpted bronze', bg: '#bc9a76', ink: '#f8e8d0', accent: '#594433' },
  { id: 'premium-royal', name: 'Royal Geometry', mood: 'Art deco, sapphire & brass', bg: '#10283c', ink: '#f2dfb5', accent: '#c3a065' },
  { id: 'premium-gallery', name: 'The Private Gallery', mood: 'Architectural, quietly refined', bg: '#26312c', ink: '#f0e5d2', accent: '#baaa86' },
  { id: 'premium-mathematics', name: 'Mathematics Atelier', mood: 'Golden equations, geometric elegance', bg: '#0b292a', ink: '#f4e7c9', accent: '#d2ae70' },
  { id: 'premium-math-signature', name: 'Mathematics Privé', mood: 'Sculptural brass, cinematic luxury', bg: '#111615', ink: '#f3d8ab', accent: '#d0a66b' },
  { id: 'premium-left-orbit', name: 'The Golden Orbit', mood: 'Brass geometry, charcoal velvet', bg: '#131a1c', ink: '#f1ddbb', accent: '#d0aa70' },
  { id: 'premium-left-opera', name: 'Opera Rouge', mood: 'Wine silk, an antique golden fan', bg: '#3e1726', ink: '#f6ded0', accent: '#cf9e83' },
  { id: 'premium-left-blueprint', name: 'Sapphire Blueprint', mood: 'Fine geometry, midnight sapphire', bg: '#102b41', ink: '#e7e8de', accent: '#cfb17b' },
  { id: 'premium-left-parchment', name: 'The Scholar’s Letter', mood: 'Espresso, parchment & copper', bg: '#33261f', ink: '#f2dfc6', accent: '#c3a17c' },
  { id: 'premium-left-laurel', name: 'Laurel Signature', mood: 'Forest green, an engraved wreath', bg: '#102f27', ink: '#f1e5cc', accent: '#c1ad73' },
  { id: 'pink-whatsapp', name: 'Sweet Messages', mood: 'من أحلى الرسائل اللي بتوصلني', bg: '#fff0e5', ink: '#161616', accent: '#e69bb0' },
] as const;
export type Template = typeof templates[number];
export type MessageInput = { text: string; outgoing?: boolean };
export type StoryMessage = { lines: string[]; size: number; rtl: boolean; time?: string; outgoing?: boolean };
export type StoryPage = StoryMessage & { messages?: StoryMessage[] };
export const FEEDBACK_WIDTH = 770;
export const FEEDBACK_HEIGHT = 600;
export const FEEDBACK_LINE_HEIGHT = 1.42;
export const FEEDBACK_MIN_SIZE = 36;
export const formatMessageTime = (date = new Date()) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).format(date);
export const messageHeight = (message: StoryMessage) => message.lines.length * message.size * FEEDBACK_LINE_HEIGHT + (message.outgoing ? 80 : 126);
export const feedbackFont = (size: number, rtl: boolean) => `400 ${size}px ${rtl ? 'Tahoma, Arial, sans-serif' : 'Arial, sans-serif'}`;
// Segments remain in logical order. The browser performs shaping and bidi.
export function wrapText(ctx: CanvasRenderingContext2D, text: string, size: number, width: number): string[] {
  ctx.font = feedbackFont(size, /[\u0600-\u06ff]/u.test(text));
  const result: string[] = [];
  for (const paragraph of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (!paragraph) { result.push(''); continue; }
    const words = paragraph.match(/\s+|\S+/gu) ?? [];
    let line = '';
    for (const word of words) {
      if (ctx.measureText(line + word).width <= width) { line += word; continue; }
      if (line.trim()) { result.push(line.trim()); line = ''; }
      if (ctx.measureText(word).width <= width) { line = word.trimStart(); continue; }
      // A long unbroken token wraps only at complete grapheme boundaries.
      for (const { segment } of new Intl.Segmenter('ar', { granularity: 'grapheme' }).segment(word)) {
        if (line && ctx.measureText(line + segment).width > width) { result.push(line); line = ''; }
        line += segment;
      }
    }
    if (line.trim()) result.push(line.trim());
  }
  return result.length ? result : [''];
}
export function paginate(text: string, _portrait = false, area = 760): StoryPage[] {
  const ctx = document.createElement('canvas').getContext('2d')!;
  const rtl = /[\u0600-\u06ff]/u.test(text);
  // Reserve space for the message padding and timestamp on every template.
  const available = area - 160;
  const time = formatMessageTime();
  for (let size = 42; size >= FEEDBACK_MIN_SIZE; size -= 2) {
    const lines = wrapText(ctx, text, size, FEEDBACK_WIDTH);
    if (lines.length * size * FEEDBACK_LINE_HEIGHT <= available) return [{ lines, size, rtl, time }];
  }
  const lines = wrapText(ctx, text, FEEDBACK_MIN_SIZE, FEEDBACK_WIDTH);
  const capacity = Math.floor(available / (FEEDBACK_MIN_SIZE * FEEDBACK_LINE_HEIGHT));
  const pages: StoryPage[] = [];
  for (let i = 0; i < lines.length; i += capacity) pages.push({ lines: lines.slice(i, i + capacity), size: FEEDBACK_MIN_SIZE, rtl, time });
  return pages;
}
/** Pack separate messages into the same safe area, splitting only when necessary. */
export function paginateMessages(values: (string | MessageInput)[], area = 760): StoryPage[] {
  const texts = values.map(value => typeof value === 'string' ? { text: value.trim(), outgoing: false } : { ...value, text: value.text.trim() }).filter(value => value.text);
  if (texts.length <= 1) return paginate(texts[0]?.text || sample, false, area).map(page => ({ ...page, outgoing: texts[0]?.outgoing ?? false }));
  const ctx = document.createElement('canvas').getContext('2d')!;
  const time = formatMessageTime();
  const gap = 16;
  const makeMessage = ({ text, outgoing }: MessageInput, size: number): StoryMessage => ({
    lines: wrapText(ctx, text, size, FEEDBACK_WIDTH), size, rtl: /[\u0600-\u06ff]/u.test(text), time, outgoing,
  });
  for (let size = 42; size >= FEEDBACK_MIN_SIZE; size -= 2) {
    const messages = texts.map(text => makeMessage(text, size));
    if (messages.reduce((height, message) => height + messageHeight(message), 0) + gap * (messages.length - 1) <= area) {
      return [{ ...messages[0], messages }];
    }
  }
  const pages: StoryPage[] = [];
  let messages: StoryMessage[] = [];
  let used = 0;
  const flush = () => {
    if (messages.length) pages.push({ ...messages[0], messages });
    messages = []; used = 0;
  };
  const capacity = Math.floor((area - 160) / (FEEDBACK_MIN_SIZE * FEEDBACK_LINE_HEIGHT));
  for (const text of texts) {
    const message = makeMessage(text, FEEDBACK_MIN_SIZE);
    for (let i = 0; i < message.lines.length; i += capacity) {
      const part = { ...message, lines: message.lines.slice(i, i + capacity) };
      const height = messageHeight(part);
      if (messages.length && used + gap + height > area) flush();
      used += (messages.length ? gap : 0) + height;
      messages.push(part);
    }
  }
  flush();
  return pages;
}

export async function loadFonts() {
  await Promise.all([document.fonts.load('64px Amiri', 'شكراً تيماء الرياضيات'), document.fonts.load('64px Amiri', 'Mathematics 2026'), document.fonts.load('500 90px "Cormorant Garamond"', 'Timaa Al Ghoul'), document.fonts.load('500 23px "DM Sans"'), document.fonts.load('64px "DM Sans"')]);
  await document.fonts.load('400 68px Allura', 'Timaa Al Ghoul');
  await document.fonts.ready;
}

