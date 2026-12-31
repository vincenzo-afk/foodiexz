import type { calculateBill } from "@/lib/pricing"

function Row({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex justify-between ${className}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className="tabular-nums">{children}</span>
    </div>
  )
}

export function BillDetails({ bill }: { bill: ReturnType<typeof calculateBill> }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 font-bold">Bill details</h2>
      <div className="space-y-2 text-sm">
        <Row label="Item total">₹{bill.subtotal}</Row>
        <Row label="Delivery fee">
          {bill.deliveryFee === 0 ? <span className="text-emerald-700">FREE</span> : `₹${bill.deliveryFee}`}
        </Row>
        {bill.multiFee > 0 && <Row label="Multi-restaurant fee">₹{bill.multiFee}</Row>}
        <Row label="Taxes & charges">₹{bill.taxes}</Row>
        {bill.discount > 0 && (
          <Row label="Coupon discount">
            <span className="text-emerald-700">-₹{bill.discount}</span>
          </Row>
        )}
        {bill.tip > 0 && <Row label="Tip">₹{bill.tip}</Row>}
        <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold">
          <span>To pay</span>
          <span className="tabular-nums">₹{bill.total}</span>
        </div>
      </div>
    </section>
  )
}
