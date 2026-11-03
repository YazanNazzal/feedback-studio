// Locally drawn wallpaper keeps the chat background crisp in every PNG export.
let wallpaper: HTMLCanvasElement | undefined;

function createWallpaper() {
  const tile = document.createElement('canvas');
  tile.width = 480;
  tile.height = 480;
  const c = tile.getContext('2d')!;
  c.strokeStyle = '#293033';
  c.lineWidth = 2;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const paths = {
    heart: 'M0 19 C-9 9 -29 -1 -29 -17 C-29 -37 -7 -40 0 -25 C7 -40 29 -37 29 -17 C29 -1 9 9 0 19 Z',
    chat: 'M-27 -22 Q-33 -22 -33 -15 L-33 12 Q-33 20 -25 20 L-18 20 L-28 32 L-6 20 L25 20 Q33 20 33 12 L33 -15 Q33 -22 25 -22 Z M-19 -7 L18 -7 M-19 5 L8 5',
    plane: 'M-35 -5 L34 -30 L11 32 L-2 8 Z M-2 8 L34 -30 M-2 8 L-8 26 L4 18',
    star: 'M0 -31 L9 -10 L32 -8 L15 8 L19 30 L0 19 L-20 30 L-15 8 L-32 -8 L-9 -10 Z',
    camera: 'M-31 -20 L-15 -20 L-10 -29 L12 -29 L17 -20 L31 -20 Q37 -20 37 -13 L37 23 Q37 29 30 29 L-30 29 Q-37 29 -37 22 L-37 -13 Q-37 -20 -31 -20 Z M15 3 A15 15 0 1 1 -15 3 A15 15 0 1 1 15 3 M25 -11 L28 -11',
    book: 'M0 -22 Q-15 -32 -33 -24 L-33 26 Q-15 18 0 28 Q15 18 33 26 L33 -24 Q15 -32 0 -22 L0 28 M-25 -12 Q-15 -16 -8 -10 M8 -10 Q18 -16 25 -12 M-25 0 Q-15 -4 -8 2 M8 2 Q18 -4 25 0',
    smile: 'M29 0 A29 29 0 1 1 -29 0 A29 29 0 1 1 29 0 M-12 -9 L-12 -5 M12 -9 L12 -5 M-14 7 Q0 25 14 7',
    bulb: 'M-12 18 C-12 5 -27 2 -27 -15 A27 27 0 0 1 27 -15 C27 2 12 5 12 18 Z M-12 25 L12 25 M-8 32 L8 32 M0 -51 L0 -59 M-37 -39 L-43 -45 M37 -39 L43 -45 M-40 -14 L-48 -14 M40 -14 L48 -14',
    gift: 'M-31 -9 L31 -9 L31 30 L-31 30 Z M-36 -20 L36 -20 L36 -9 L-36 -9 Z M0 -20 L0 30 M0 -20 C-38 -20 -25 -48 -10 -35 Z M0 -20 C38 -20 25 -48 10 -35 Z',
    music: 'M-13 17 L-13 -24 L23 -33 L23 8 M-13 -15 L23 -24 M-13 17 C-13 33 -39 33 -39 21 C-39 9 -13 5 -13 17 Z M23 8 C23 24 -3 24 -3 12 C-3 0 23 -4 23 8 Z',
  };
  const motifs: [keyof typeof paths, number, number, number, number][] = [
    ['chat', 63, 61, -.28, .9], ['heart', 191, 49, .3, .75],
    ['plane', 317, 71, -.2, 1.12], ['star', 432, 48, .3, .6],
    ['camera', 118, 174, .27, 1.06], ['smile', 254, 155, -.35, .85],
    ['book', 410, 183, -.35, 1.15], ['music', 40, 288, .2, .86],
    ['gift', 201, 295, -.24, .94], ['heart', 325, 287, .28, .86],
    ['bulb', 421, 372, -.38, .8], ['plane', 100, 411, .35, .82],
    ['chat', 282, 422, .2, 1.05],
  ];
  for (const [kind, x, y, rotation, scale] of motifs) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.scale(scale, scale);
    c.stroke(new Path2D(paths[kind]));
    c.restore();
  }
  // Small hand-drawn sparkles fill the spaces between the larger doodles.
  for (const [x, y] of [[22, 139], [234, 92], [344, 196], [88, 323], [275, 350], [450, 274], [179, 456]]) {
    c.beginPath();
    c.moveTo(x - 6, y); c.quadraticCurveTo(x, y, x, y - 8);
    c.quadraticCurveTo(x, y, x + 6, y);
    c.quadraticCurveTo(x, y, x, y + 8);
    c.quadraticCurveTo(x, y, x - 6, y);
    c.stroke();
  }
  return tile;
}

export function drawChatBackground(ctx: CanvasRenderingContext2D, top: number, height: number) {
  wallpaper ??= createWallpaper();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(108, top, 864, height, 24);
  ctx.clip();
  ctx.fillStyle = '#0a0e10';
  ctx.fillRect(108, top, 864, height);
  ctx.translate(108, top);
  ctx.fillStyle = ctx.createPattern(wallpaper, 'repeat')!;
  ctx.fillRect(0, 0, 864, height);
  ctx.restore();
}
