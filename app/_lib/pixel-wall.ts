const FRAME_MS = 1000 / 20;

type Wall = {
  running: boolean;
  /** Paints one frame. `passed` is the time in seconds since the last one. */
  draw: (picture: ImageData, passed: number) => void;
};

/**
 * Keeps a canvas filled with pixels while it is in view. The canvas has one dot per pixel of the
 * wall and is enlarged by CSS, which keeps it cheap. The distance between pixels is `--step`, set by
 * `.pixel-wall` in globals.css. Returns a function that stops it.
 */
export function startPixelWall(canvas: HTMLCanvasElement, { running, draw }: Wall) {
  const wall = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  if (!wall || !ctx) return;

  let picture: ImageData | undefined;
  const paint = (passed: number) => {
    if (!picture) return;
    draw(picture, passed);
    ctx.putImageData(picture, 0, 0);
  };

  const resize = new ResizeObserver(() => {
    const step = parseFloat(getComputedStyle(canvas).getPropertyValue("--step"));
    canvas.width = Math.max(1, Math.ceil(wall.clientWidth / step));
    canvas.height = Math.max(1, Math.ceil(wall.clientHeight / step));
    canvas.style.width = `${canvas.width * step}px`;
    canvas.style.height = `${canvas.height * step}px`;
    picture = ctx.createImageData(canvas.width, canvas.height);
    picture.data.fill(255);
    paint(0);
  });
  resize.observe(wall);
  if (!running) return () => resize.disconnect();

  let frame = 0;
  let last = performance.now();
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS - 2) return;
    const passed = Math.min((now - last) / 1000, 0.1);
    last = now;
    paint(passed);
  };
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  });
  visibility.observe(wall);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    visibility.disconnect();
  };
}
