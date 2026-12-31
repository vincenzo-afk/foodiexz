import Link from "next/link"
import { ArrowLeft } from "lucide-react"

/** Page heading with an optional back link. */
export function PageTitle({ children, back }: { children: React.ReactNode; back?: string }) {
  return (
    <h1 className="flex items-center gap-2 text-2xl font-bold">
      {back && (
        <Link href={back} aria-label="Back" className="press rounded-full p-1 hover:bg-muted">
          <ArrowLeft className="size-5" />
        </Link>
      )}
      {children}
    </h1>
  )
}

/** Shared shell for static info and legal pages. */
export function InfoPage({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageTitle back="/">{title}</PageTitle>
      {subtitle && <p className="mt-1 ml-9 text-muted-foreground">{subtitle}</p>}
      <div className="mt-6 space-y-5 rounded-xl border border-border bg-card p-6 text-sm leading-relaxed sm:p-8 [&_a:not([data-slot])]:text-primary [&_a:not([data-slot])]:underline [&_h2]:mb-1 [&_h2]:pt-3 [&_h2]:text-lg [&_h2]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </div>
  )
}
