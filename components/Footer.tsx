import Link from "next/link"
import { Logo } from "./Logo"

const columns = [
  { title: "Company", links: [["About us", "/about"], ["Careers", "/careers"], ["Team", "/team"], ["Blog", "/blog"]] },
  { title: "Support", links: [["Help center", "/help"], ["Contact us", "/contact"], ["Partner with us", "/partner"], ["FAQ", "/faq"]] },
  { title: "Legal", links: [["Terms & conditions", "/terms"], ["Privacy policy", "/privacy"], ["Refund policy", "/refund"], ["Cookie policy", "/cookie"]] },
]

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <div className="mb-4 flex items-center gap-2 font-bold">
              <Logo /> FoodiezX
            </div>
            <p className="text-muted-foreground">Your favorite food delivered hot & fresh to your doorstep.</p>
          </div>
          {columns.map(({ title, links }) => (
            <div key={title}>
              <h2 className="mb-4 font-semibold">{title}</h2>
              <ul className="space-y-2">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} prefetch={false} className="text-muted-foreground transition-colors hover:text-primary">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-border pt-8 text-center text-muted-foreground">
          &copy; {new Date().getFullYear()} FoodiezX. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
