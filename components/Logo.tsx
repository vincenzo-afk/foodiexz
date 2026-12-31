/** Fork-and-spoon brand mark. */
export function Logo() {
  return (
    <span className="flex size-10 items-center justify-center rounded-lg bg-linear-to-br from-primary to-accent">
      <svg viewBox="0 0 100 100" className="size-6" fill="white" aria-hidden>
        <path
          d="M25 30v40c0 5 3 8 6 8h2v10h4v-10h6v10h4v-10h2c3 0 6-3 6-8V30M33 30v6M39 30v6M45 30v6"
          stroke="white"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />
        <path d="M60 25c8 0 12 6 12 12s-4 12-12 12v20h4v10h-8v-10h4v-20c-8 0-12-6-12-12s4-12 12-12z" />
      </svg>
    </span>
  )
}
