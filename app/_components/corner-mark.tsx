/** The "+" where frame lines cross. */
export function CornerMark({ className }: { className: string }) {
  return (
    <span aria-hidden className={`absolute size-[17px] ${className}`}>
      <span className="absolute inset-x-0 top-2 h-px bg-mark" />
      <span className="absolute inset-y-0 left-2 w-px bg-mark" />
    </span>
  );
}
