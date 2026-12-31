const COLORS = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#F7DC6F", "#BB8FCE"]

// Fixed pseudo-random spread: no per-render randomness and no JavaScript animation loop.
const PIECES = Array.from({ length: 40 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  backgroundColor: COLORS[i % COLORS.length],
  animation: `confetti ${2 + ((i * 7) % 10) / 6}s ${((i * 13) % 10) / 16}s cubic-bezier(0.3, 0.2, 0.7, 1) both`,
  "--drift": `${((i * 29) % 160) - 80}px`,
  "--spin": `${360 + ((i * 53) % 540)}deg`,
}))

export function Confetti() {
  return (
    <div aria-hidden className="fixed inset-0 z-50 overflow-hidden pointer-events-none motion-reduce:hidden">
      {PIECES.map((style, i) => (
        <span key={i} className="absolute top-0 h-3 w-2 rounded-xs" style={style as React.CSSProperties} />
      ))}
    </div>
  )
}
