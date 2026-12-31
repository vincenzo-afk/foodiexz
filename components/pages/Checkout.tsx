"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Banknote, CreditCard, MapPin, Plus, ShoppingBag, Wallet } from "lucide-react"
import { toast } from "sonner"
import { api, errorMessage } from "@/lib/api"
import type { DbOffer } from "@/lib/db"
import { DEMO_DELIVERY } from "@/lib/demo"
import { selectSubtotal, useBill, useStore } from "@/store/useStore"
import { AddressForm } from "../AddressForm"
import { BillDetails } from "../BillDetails"
import { PageTitle } from "../InfoPage"
import { EmptyState, RequireAuth } from "../States"
import { Button } from "../ui/button"
import { Chip } from "../ui/chip"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"

type Offer = DbOffer & { canApply: boolean; discountAmount: number }

const payments = [
  { id: "cod", label: "Cash on delivery", icon: Banknote },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "card", label: "Card / UPI", icon: CreditCard },
]

const option = (active: boolean) =>
  `flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-ring ${
    active ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/50"
  }`

function CheckoutForm() {
  const router = useRouter()
  const cart = useStore((s) => s.cart)
  const clearCart = useStore((s) => s.clearCart)
  const user = useStore((s) => s.user)!
  const updateProfile = useStore((s) => s.updateProfile)
  const subtotal = useStore(selectSubtotal)

  const [addressId, setAddressId] = useState<string | null>(null)
  const [addingAddress, setAddingAddress] = useState(false)
  const [payment, setPayment] = useState("cod")
  const [note, setNote] = useState("")
  const [tip, setTip] = useState(0)
  const [offers, setOffers] = useState<Offer[]>([])
  const [coupon, setCoupon] = useState<string | null>(null)
  const [codeInput, setCodeInput] = useState("")
  const [couponError, setCouponError] = useState("")
  const [placing, setPlacing] = useState(false)
  const [placed, setPlaced] = useState(false)
  // One key per checkout, so a retry after a dropped connection can never create a second order.
  const idempotencyKey = useRef("")
  const addressSection = useRef<HTMLElement>(null)

  useEffect(() => {
    if (subtotal > 0) api.getOffers(subtotal).then(setOffers).catch(() => undefined)
  }, [subtotal])

  // Derived from the live offers, so the discount always matches the current cart.
  const discount = offers.find((o) => o.code === coupon && o.canApply)?.discountAmount ?? 0
  const bill = useBill({ discount, tip })
  const address = user.addresses.find((a) => a.id === addressId) ?? user.addresses.find((a) => a.isDefault) ?? user.addresses[0]
  const walletShort = payment === "wallet" && user.wallet < bill.total

  if (cart.length === 0 && !placed) {
    return <EmptyState icon={ShoppingBag} title="Your cart is empty" action={{ href: "/", label: "Explore restaurants" }} />
  }

  const applyCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setCouponError("")
    try {
      const result = await api.validateCoupon(codeInput, subtotal)
      if (result.valid) {
        setCoupon(result.code)
        toast.success(result.message)
      } else setCouponError(result.message)
    } catch (error) {
      setCouponError(errorMessage(error, "Could not check this coupon"))
    }
  }

  const placeOrder = async () => {
    if (!address) {
      toast.error("Please add a delivery address")
      setAddingAddress(true)
      addressSection.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    setPlacing(true)
    idempotencyKey.current ||= crypto.randomUUID()
    try {
      const { orderId, wallet } = await api.placeOrder({
        restaurantId: cart[0].restaurantId,
        restaurantName: cart[0].restaurantName,
        items: cart.map(({ dishId, name, price, quantity }) => ({ dishId, name, price, quantity })),
        total: bill.total,
        paymentMethod: payment,
        deliveryAddress: {
          type: address.type,
          address: address.address,
          landmark: address.landmark,
          lat: address.lat ?? DEMO_DELIVERY.lat,
          lng: address.lng ?? DEMO_DELIVERY.lng,
        },
        tip,
        deliveryNote: note.trim() || undefined,
        couponCode: discount > 0 ? coupon : undefined,
        idempotencyKey: idempotencyKey.current,
      })
      setPlaced(true)
      if (typeof wallet === "number") updateProfile({ wallet })
      api.trackEvent({ name: "order_confirmed", restaurantId: cart[0].restaurantId, properties: { paymentMethod: payment, total: bill.total } })
      router.replace(`/order/${orderId}?placed=1`)
      clearCart()
    } catch (error) {
      toast.error(errorMessage(error, "Failed to place order"))
      setPlacing(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <PageTitle back="/cart">Checkout</PageTitle>

      <section ref={addressSection} className="scroll-mt-24">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold">
            <MapPin className="size-4" aria-hidden /> Delivery address
          </h2>
          <button type="button" onClick={() => setAddingAddress(true)} className="flex items-center gap-1 text-sm text-primary hover:underline">
            <Plus className="size-3.5" aria-hidden /> Add new
          </button>
        </div>
        <div className="space-y-2">
          {addingAddress && <AddressForm onDone={() => setAddingAddress(false)} />}
          {user.addresses.length === 0 && !addingAddress && <p className="text-sm text-muted-foreground">No address saved yet.</p>}
          {user.addresses.map((a) => (
            <label key={a.id} className={option(a.id === address?.id)}>
              <input type="radio" name="address" checked={a.id === address?.id} onChange={() => setAddressId(a.id)} className="size-4 accent-primary" />
              <span className="min-w-0">
                <span className="block font-medium">{a.type}</span>
                <span className="block text-muted-foreground">{a.address}</span>
                {a.landmark && <span className="block text-xs text-muted-foreground">Near {a.landmark}</span>}
              </span>
            </label>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-bold">Payment method</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {payments.map(({ id, label, icon: Icon }) => (
            <label key={id} className={option(payment === id)}>
              <input type="radio" name="payment" checked={payment === id} onChange={() => setPayment(id)} className="sr-only" />
              <Icon className="size-4 text-primary" aria-hidden /> {label}
            </label>
          ))}
        </div>
        {payment === "wallet" && (
          <p className={`mt-2 text-sm ${walletShort ? "text-destructive" : "text-muted-foreground"}`}>
            Wallet balance: ₹{user.wallet}
            {walletShort && ". Top up in Settings or choose another method."}
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-bold">Delivery instructions</h2>
        <Textarea
          aria-label="Delivery instructions"
          placeholder="E.g. ring the doorbell twice, leave at the door"
          rows={2}
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </section>

      <section>
        <h2 className="mb-3 font-bold">Tip your delivery partner</h2>
        <div className="flex gap-2">
          {[0, 20, 30, 50].map((amount) => (
            <Chip key={amount} active={tip === amount} onClick={() => setTip(amount)}>
              {amount === 0 ? "None" : `₹${amount}`}
            </Chip>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-bold">Coupons</h2>
        <div className="mb-3 space-y-2">
          {offers
            .filter((o) => o.canApply)
            .map((o) => (
              <button
                key={o.code}
                type="button"
                aria-pressed={coupon === o.code}
                onClick={() => setCoupon(coupon === o.code ? null : o.code)}
                className={`press w-full text-left ${option(coupon === o.code)}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{o.code}</span>
                  <span className="block truncate text-xs text-muted-foreground">{o.description}</span>
                </span>
                <span className="font-semibold text-emerald-700">-₹{o.discountAmount}</span>
              </button>
            ))}
        </div>
        <form onSubmit={applyCode} className="flex gap-2">
          <Input
            aria-label="Coupon code"
            placeholder="Enter a coupon code"
            required
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
          />
          <Button type="submit" variant="outline">
            Apply
          </Button>
        </form>
        {couponError && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {couponError}
          </p>
        )}
      </section>

      <BillDetails bill={bill} />
      <Button size="lg" className="w-full rounded-full" onClick={() => void placeOrder()} disabled={placing || walletShort}>
        {placing ? "Placing order..." : `Place order · ₹${bill.total}`}
      </Button>
    </div>
  )
}

export function Checkout() {
  return (
    <RequireAuth icon={ShoppingBag} text="Sign in to complete your order.">
      <CheckoutForm />
    </RequireAuth>
  )
}
