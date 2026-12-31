/** Remounts on navigation, giving each page a quick fade without blocking input. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}
