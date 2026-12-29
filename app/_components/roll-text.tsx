import type { CSSProperties } from "react";

/**
 * A button label whose letters roll up one by one, each replaced by a copy from below.
 * It rolls when the button or link around it is hovered or focused; see `.roll` in globals.css.
 */
export function RollText({ children }: { children: string }) {
  const letters = [...children];
  // Long labels get a shorter gap between letters, so none feels slow.
  const step = Math.min(0.0225, 0.4 / letters.length);

  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="roll">
        {letters.map((letter, index) => (
          <span
            key={index}
            data-letter={letter}
            style={{ "--roll-delay": `${(index * step).toFixed(3)}s` } as CSSProperties}
          >
            {letter}
          </span>
        ))}
      </span>
    </>
  );
}
