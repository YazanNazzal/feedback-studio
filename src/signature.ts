/** Shared English signature, drawn into the exported canvas as well as the preview. */
export function drawTeacherSignature(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseline: number,
  ink: string,
  accent: string,
  size = 68,
) {
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '0px';
  const name = 'Timaa Al Ghoul';
  const maxWidth = size < 60 ? 210 : 420;
  ctx.font = `400 ${size}px Allura, cursive`;
  const fittedSize = size * Math.min(1, maxWidth / ctx.measureText(name).width);
  ctx.font = `400 ${fittedSize}px Allura, cursive`;
  ctx.fillStyle = ink;
  ctx.fillText(name, x, baseline);

  // A restrained pen-like flourish stays clear of the lettering and footer details.
  const width = ctx.measureText(name).width;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - width * .55, baseline + 17);
  ctx.bezierCurveTo(x - width * .18, baseline + 26, x + width * .2, baseline + 9, x + width * .55, baseline + 15);
  ctx.stroke();
  ctx.restore();
}
