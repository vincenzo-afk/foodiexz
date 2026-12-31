"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Lock, Mail, Phone, User, type LucideIcon } from "lucide-react"
import { errorMessage } from "@/lib/api"
import { useStore } from "@/store/useStore"
import { Logo } from "../Logo"
import { Button } from "../ui/button"

function Field({ icon: Icon, label, ...props }: { icon: LucideIcon; label: string } & React.ComponentProps<"input">) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <Icon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        placeholder={label}
        className="w-full rounded-lg border border-border bg-background py-2.5 pr-3 pl-10 text-sm transition-colors focus:border-primary focus:outline-none"
        {...props}
      />
    </label>
  )
}

/** Only follow same-site paths, so a crafted link can't redirect to another website after sign-in. */
function nextPath() {
  const next = new URL(new URLSearchParams(location.search).get("next") || "/", location.origin)
  return next.origin === location.origin ? next.pathname + next.search : "/"
}

export function Auth() {
  const router = useRouter()
  const signedIn = useStore((s) => s.user !== null)
  const login = useStore((s) => s.login)
  const signup = useStore((s) => s.signup)
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const isSignup = mode === "signup"

  useEffect(() => {
    if (signedIn) router.replace(nextPath())
  }, [signedIn, router])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const value = (key: string) => String(form.get(key) ?? "")
    setPending(true)
    setError("")
    try {
      if (isSignup) await signup(value("name"), value("email"), value("password"), value("phone"))
      else await login(value("email"), value("password"))
    } catch (err) {
      setError(errorMessage(err, "Could not sign you in"))
      setPending(false)
    }
  }

  return (
    <div className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-rise rounded-2xl border border-border bg-card p-8 shadow-sm">
        <div className="mb-3 flex justify-center">
          <Logo />
        </div>
        <h1 className="mb-1 text-center text-2xl font-bold">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="mb-6 text-center text-sm text-muted-foreground">
          {isSignup ? "Join FoodiezX and get a ₹500 welcome bonus" : "Sign in to continue ordering delicious food"}
        </p>

        <div className="relative mb-6 grid grid-cols-2 rounded-full bg-muted p-1 text-sm font-medium">
          <span
            aria-hidden
            className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card shadow-sm transition-transform duration-300 ease-out-soft ${isSignup ? "translate-x-full" : ""}`}
          />
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => {
                setMode(m)
                setError("")
              }}
              className={`relative py-2 ${mode === m ? "" : "text-muted-foreground"}`}
            >
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isSignup && <Field icon={User} label="Full name" name="name" autoComplete="name" required minLength={2} />}
          <Field icon={Mail} label="Email" name="email" type="email" autoComplete="email" required />
          {isSignup && <Field icon={Phone} label="Phone number (optional)" name="phone" type="tel" autoComplete="tel" />}
          <Field
            icon={Lock}
            label={isSignup ? "Password (min 8 characters)" : "Password"}
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={isSignup ? 8 : 1}
          />
          {error && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full rounded-full" disabled={pending}>
            {pending ? "Please wait..." : isSignup ? "Create account" : "Log in"}
          </Button>
        </form>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing, you agree to our <Link href="/terms" className="underline">Terms</Link> and{" "}
          <Link href="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  )
}
