import type { StoryPage } from './renderer';
import { drawFeedback } from './feedback';
import { drawTeacherSignature } from './signature';

export const STATIONERY_CHAT_HEIGHT = 1240;
let background: HTMLImageElement | undefined;

export function loadStationeryAssets(): Promise<void> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => { background = image; resolve(); };
    image.onerror = () => resolve();
    image.src = `${import.meta.env.BASE_URL}assets/sweet-messages-background.svg`;
  });
}

export function drawStationery(ctx: CanvasRenderingContext2D, page: StoryPage, index: number, count: number) {
  if (background) ctx.drawImage(background, 0, 0, 1080, 1920);
  else {
    ctx.fillStyle = '#fff0e5'; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = '#efb4c5'; ctx.fillRect(150, 100, 780, 270);
    ctx.fillStyle = '#161616'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.font = 'bold 70px Tahoma, sans-serif';
    ctx.fillText('من أحلى الرسائل', 540, 210); ctx.fillText('اللي بتوصلني', 540, 310);
  }
  drawFeedback(ctx, page, '#f5f5f5', 560, STATIONERY_CHAT_HEIGHT);
  drawTeacherSignature(ctx,540,1850,'#603b40','#ac7278',54);
  if (count > 1) {
    ctx.save(); ctx.font = '24px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.direction = 'ltr'; ctx.fillStyle = '#624b4c';
    ctx.fillText(`${index + 1} / ${count}`, 540, 1900); ctx.restore();
  }
}
