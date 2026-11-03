import type { StoryPage } from './renderer';
import { feedbackFont, FEEDBACK_LINE_HEIGHT, FEEDBACK_WIDTH, messageHeight } from './renderer';
import { drawChatBackground } from './chat-background';

/** Cropped dark incoming message, matching the supplied WhatsApp references. */
export function drawFeedback(ctx: CanvasRenderingContext2D, page: StoryPage, _color: string, top: number, area = 760) {
  drawChatBackground(ctx, top, area);
  if (!page.messages) { drawMessage(ctx, page, top, area); return; }
  const total = page.messages.reduce((height, message) => height + messageHeight(message), 0) + (page.messages.length - 1) * 16;
  let offset = top + (area - total) / 2;
  for (const message of page.messages) {
    const height = messageHeight(message);
    drawMessage(ctx, message, offset, height);
    offset += height + 16;
  }
}

function drawMessage(ctx: CanvasRenderingContext2D, page: StoryPage, top: number, area: number) {
  ctx.save();
  ctx.font = feedbackFont(page.size, page.rtl);
  ctx.direction = page.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '0px';
  ctx.wordSpacing = '0px';
  const spacing = page.size * FEEDBACK_LINE_HEIGHT;
  const padding = 22;
  const footer = 36;
  const outgoing = !!page.outgoing;
  const reactionSpace = outgoing ? 0 : 46;
  const time = page.time ?? '12:30 PM';
  ctx.font = '24px Arial, sans-serif';
  const timeWidth = ctx.measureText(time).width;
  ctx.font = feedbackFont(page.size, page.rtl);
  const textWidth = Math.min(FEEDBACK_WIDTH, Math.max(120, timeWidth + (outgoing ? 44 : 0), ...page.lines.map(line => ctx.measureText(line).width)));
  const width = textWidth + padding * 2;
  const height = page.lines.length * spacing + padding * 2 + footer;
  const x = outgoing ? 946 - width : 134;
  const y = top + (area - height - reactionSpace) / 2;
  const bottom = y + height;
  const radius = 34;
  ctx.fillStyle = outgoing ? '#005c4b' : '#242626';
  ctx.shadowColor = '#00000030';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  // Mirror the bubble path for an outgoing tail on the lower-right corner.
  ctx.save();
  if (outgoing) { ctx.translate(2 * x + width, 0); ctx.scale(-1, 1); }
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, bottom - radius);
  ctx.quadraticCurveTo(x + width, bottom, x + width - radius, bottom);
  ctx.lineTo(x + radius, bottom);
  ctx.quadraticCurveTo(x + 15, bottom, x + 7, bottom - 8);
  ctx.quadraticCurveTo(x - 8, bottom + 1, x - 24, bottom - 1);
  ctx.quadraticCurveTo(x - 2, bottom - 12, x, bottom - 38);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#f5f5f5';
  page.lines.forEach((line, index) => {
    // Measured left anchors preserve Arabic shaping and emoji on WebKit.
    const left = page.rtl ? x + width - padding - ctx.measureText(line).width : x + padding;
    ctx.fillText(line, left, y + padding + spacing * (index + 0.5));
  });
  ctx.direction = 'ltr';
  ctx.font = '24px Arial, sans-serif';
  ctx.fillStyle = outgoing ? '#a8c5bd' : '#a6aaa9';
  ctx.fillText(time, x + width - padding - (outgoing ? 44 : 0) - ctx.measureText(time).width, bottom - 22);
  if (outgoing) {
    const checkX = x + width - padding - 31;
    const checkY = bottom - 22;
    ctx.strokeStyle = '#53bdeb';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(checkX, checkY); ctx.lineTo(checkX + 7, checkY + 6); ctx.lineTo(checkX + 22, checkY - 10);
    ctx.moveTo(checkX + 12, checkY + 2); ctx.lineTo(checkX + 17, checkY + 6); ctx.lineTo(checkX + 32, checkY - 10);
    ctx.stroke();
    ctx.restore();
    return;
  }
  // Heart reaction overlaps the lower edge, as in the supplied screenshots.
  const reactionX = x + 24;
  const reactionY = bottom - 4;
  ctx.fillStyle = '#171a1b';
  ctx.beginPath();
  ctx.roundRect(reactionX - 3, reactionY - 3, 70, 48, 25);
  ctx.fill();
  ctx.fillStyle = '#292c2d';
  ctx.beginPath();
  ctx.roundRect(reactionX, reactionY, 64, 42, 22);
  ctx.fill();
  ctx.font = '28px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
  const heart = '❤️';
  ctx.fillText(heart, reactionX + (64 - ctx.measureText(heart).width) / 2, reactionY + 22);
  ctx.restore();
}
