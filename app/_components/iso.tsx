// Everything is drawn on a floor seen from the corner: u runs down to the right, v down to the
// left, z straight up. Units are picture pixels, measured from the middle of a layer's top face.
export const COS = 0.866;
export const at = (u: number, v: number, z = 0): [number, number] => [(u - v) * COS, (u + v) / 2 - z];
export const points = (...corners: [number, number][]) =>
  corners.map((corner) => corner.map((n) => n.toFixed(1)).join()).join(" ");
export const flat = (size: number, z = 0) =>
  points(at(-size, -size, z), at(size, -size, z), at(size, size, z), at(-size, size, z));

// Transforms that lay a drawing on the floor, or stand it on a block's left or right side.
export const onFloor = (z = 0) => `matrix(${COS} .5 ${-COS} .5 0 ${-z})`;
export const onLeft = (half: number) => `matrix(${COS} .5 0 1 ${-half * 2 * COS} 0)`;
export const onRight = (half: number) => `matrix(${COS} -.5 0 1 0 ${half})`;

export const LINE = "var(--color-mark)";
type BoxProps = { u?: number; v?: number; w: number; d?: number; h: number; bright?: boolean };

/** A block standing on the floor. `bright` needs the gradients drawn by `BuildStack`. */
export function Box({ u = 0, v = 0, w, d = w, h, bright = false }: BoxProps) {
  const [u1, u2, v1, v2] = [u - w / 2, u + w / 2, v - d / 2, v + d / 2];
  return (
    <g stroke={LINE} strokeLinejoin="round">
      <polygon
        points={points(at(u1, v2, h), at(u2, v2, h), at(u2, v2), at(u1, v2))}
        fill={bright ? "url(#build-column-left)" : "var(--color-panel)"}
      />
      <polygon
        points={points(at(u2, v2, h), at(u2, v1, h), at(u2, v1), at(u2, v2))}
        fill={bright ? "url(#build-column-right)" : "var(--color-control)"}
      />
      <polygon
        points={points(at(u1, v1, h), at(u2, v1, h), at(u2, v2, h), at(u1, v2, h))}
        fill={bright ? "var(--color-ink)" : "var(--color-panel)"}
      />
    </g>
  );
}
