// Pictures for the pixel wall, drawn as raised objects so light can move over them.
// The pictures are drawn in a 100 x 100 space; a lighter grey is both brighter and higher.
type Pen = CanvasRenderingContext2D;

const LOW = "#6c6c6c";
const MID = "#9c9c9c";
const HIGH = "#f2f2f2";

function fill(pen: Pen, colour: string, shape: () => void) {
  pen.fillStyle = colour;
  pen.beginPath();
  shape();
  pen.fill();
}

function stroke(pen: Pen, colour: string, width: number, path: string) {
  pen.strokeStyle = colour;
  pen.lineWidth = width;
  pen.stroke(new Path2D(path));
}

/** Cuts a hole through everything drawn so far. */
function cut(pen: Pen, shape: () => void) {
  pen.globalCompositeOperation = "destination-out";
  fill(pen, "#000", shape);
  pen.globalCompositeOperation = "source-over";
}

const DRAWINGS = {
  coin(pen: Pen) {
    fill(pen, MID, () => pen.arc(50, 50, 46, 0, 7));
    fill(pen, LOW, () => pen.arc(50, 50, 37, 0, 7));
    stroke(pen, HIGH, 7.5, "M63 39C62 28 37 27 37 40C37 53 63 47 63 60C63 73 38 72 37 61M50 22V30M50 70V78");
  },
  calendar(pen: Pen) {
    fill(pen, LOW, () => pen.roundRect(8, 16, 84, 76, 9));
    fill(pen, HIGH, () => pen.roundRect(8, 16, 84, 21, [9, 9, 0, 0]));
    for (const x of [30, 70]) {
      cut(pen, () => pen.roundRect(x - 6, 4, 12, 23, 6));
      fill(pen, HIGH, () => pen.roundRect(x - 3, 5, 6, 19, 3));
    }
    for (let day = 0; day < 12; day++) {
      const chosen = day === 6;
      const [x, y] = [18 + (day % 4) * 17.5, 45 + Math.floor(day / 4) * 15];
      fill(pen, chosen ? HIGH : MID, () => pen.roundRect(x, y, 11.5, 9.5, 2));
    }
  },
  shield(pen: Pen) {
    const edge = "M50 6C62 15 75 18 88 18V48C88 71 72 86 50 95C28 86 12 71 12 48V18C25 18 38 15 50 6Z";
    pen.fillStyle = LOW;
    pen.fill(new Path2D(edge));
    pen.save();
    pen.clip(new Path2D(edge));
    stroke(pen, MID, 14, edge);
    pen.restore();
    stroke(pen, HIGH, 10, "M33 50L45 62L68 37");
  },
  plug(pen: Pen) {
    stroke(pen, HIGH, 9, "M35 9V34M65 9V34");
    stroke(pen, MID, 7, "M50 74V80C50 88 55 92 63 92H92");
    pen.fillStyle = LOW;
    pen.fill(new Path2D("M20 34H80V44C80 60 70 68 58 70V78H42V70C30 68 20 60 20 44Z"));
    fill(pen, HIGH, () => pen.roundRect(14, 30, 72, 10, 4));
    stroke(pen, HIGH, 5, "M41 53H59");
  },
  lock(pen: Pen) {
    stroke(pen, HIGH, 10, "M29 48V30C29 3 71 3 71 30V48");
    fill(pen, LOW, () => pen.roundRect(13, 43, 74, 51, 10));
    fill(pen, MID, () => pen.roundRect(13, 43, 74, 10, [10, 10, 0, 0]));
    fill(pen, HIGH, () => pen.arc(50, 67, 8, 0, 7));
    fill(pen, HIGH, () => pen.roundRect(46.5, 68, 7, 17, 3));
  },
  chat(pen: Pen) {
    fill(pen, LOW, () => pen.roundRect(6, 14, 88, 60, 17));
    pen.fill(new Path2D("M24 66V94L50 70Z"));
    for (const x of [29, 50, 71]) fill(pen, HIGH, () => pen.arc(x, 44, 7, 0, 7));
  },
  scales(pen: Pen) {
    stroke(pen, MID, 3, "M20 24L7 58M20 24L33 58M80 24L67 58M80 24L93 58");
    stroke(pen, HIGH, 7, "M14 22H86M50 14V86");
    fill(pen, HIGH, () => pen.arc(50, 12, 7, 0, 7));
    fill(pen, HIGH, () => pen.roundRect(27, 85, 46, 9, 4));
    for (const x of [20, 80]) {
      fill(pen, MID, () => pen.arc(x, 57, 17, 0, Math.PI));
      fill(pen, HIGH, () => pen.roundRect(x - 18, 55, 36, 5, 2));
    }
  },
  question(pen: Pen) {
    stroke(pen, HIGH, 15, "M27 32C27 5 73 5 73 33C73 50 50 50 50 67");
    fill(pen, HIGH, () => pen.arc(50, 87, 9, 0, 7));
  },
};

export type ReliefName = keyof typeof DRAWINGS;

export type Relief = {
  /** How much of each pixel is covered, and how bright it is, from 0 to 1. */
  cover: Float32Array;
  tone: Float32Array;
  /** Which way the surface leans at each pixel. */
  leanX: Float32Array;
  leanY: Float32Array;
};

/** Turns a drawing into a raised surface of `width` x `height` pixels. */
function raise(width: number, height: number, draw: (pen: Pen) => void): Relief {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d", { willReadFrequently: true });
  const count = width * height;
  const relief: Relief = {
    cover: new Float32Array(count),
    tone: new Float32Array(count),
    leanX: new Float32Array(count),
    leanY: new Float32Array(count),
  };
  if (!pen) return relief;
  draw(pen);

  const { data } = pen.getImageData(0, 0, width, height);
  const raised = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    relief.cover[i] = data[i * 4 + 3] / 255;
    relief.tone[i] = data[i * 4] / 255;
    raised[i] = relief.cover[i] * (0.45 + relief.tone[i]);
  }
  // Compare each pixel with its neighbours to find the slopes at the edges.
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : raised[y * width + x];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let [across, down] = [0, 0];
      for (const [near, weight] of [[-1, 1], [0, 2], [1, 1]]) {
        across += weight * (at(x - 1, y + near) - at(x + 1, y + near));
        down += weight * (at(x + near, y - 1) - at(x + near, y + 1));
      }
      relief.leanX[y * width + x] = across / 4;
      relief.leanY[y * width + x] = down / 4;
    }
  }
  return relief;
}

const made = new Map<string, Relief>();

/** The named picture as a square of `size` x `size` pixels. */
export function getRelief(name: ReliefName, size: number): Relief {
  const key = `${name} ${size}`;
  const known = made.get(key);
  if (known) return known;

  const relief = raise(size, size, (pen) => {
    pen.scale(size / 100, size / 100);
    pen.lineCap = "round";
    pen.lineJoin = "round";
    DRAWINGS[name](pen);
  });
  made.set(key, relief);
  return relief;
}

/** One word, as wide as the surface allows, in the middle of it. */
export function raiseWord(word: string, fontFamily: string, width: number, height: number) {
  return raise(width, height, (pen) => {
    const setSize = (size: number) => {
      pen.font = `600 ${size}px ${fontFamily}`;
      pen.letterSpacing = `${-0.045 * size}px`;
    };
    setSize(100);
    const size = Math.min((width * 0.95 * 100) / pen.measureText(word).width, height * 1.1);
    setSize(size);
    const { width: length, actualBoundingBoxAscent: tall } = pen.measureText(word);
    pen.fillStyle = MID;
    pen.fillText(word, (width - length) / 2, (height + tall) / 2);
  });
}

/**
 * How bright one pixel of a surface is under a lamp `toX`, `toY` and `toZ` away from it.
 * `band` adds a passing streak of light.
 */
export function shine(relief: Relief, i: number, toX: number, toY: number, toZ: number, band: number) {
  const cover = relief.cover[i];
  if (!cover) return 0;
  // How directly this bit of surface faces the lamp, and mirrors it to the viewer.
  const [leanX, leanY] = [relief.leanX[i] * 1.2, relief.leanY[i] * 1.2];
  const reach = Math.sqrt(toX * toX + toY * toY + toZ * toZ);
  const lean = Math.sqrt(leanX * leanX + leanY * leanY + 1);
  const slope = leanX * toX + leanY * toY + toZ;
  const half = Math.sqrt(toX * toX + toY * toY + (toZ + reach) ** 2);
  const facing = Math.max(0, slope / (reach * lean));
  const mirror = Math.max(0, (slope + reach) / (half * lean));
  const tone = relief.tone[i];
  return (
    cover *
    (tone * (0.42 + facing * 0.72) + mirror ** 22 * (0.3 + tone * 0.5) + band * (0.3 + tone * 0.4))
  );
}
