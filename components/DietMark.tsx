/** Standard Indian veg / non-veg food marking. */
export function DietMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      role="img"
      aria-label={isVeg ? "Vegetarian" : "Non-vegetarian"}
      className={`flex size-4 shrink-0 items-center justify-center rounded-[3px] border-2 ${isVeg ? "border-green-600" : "border-red-600"}`}
    >
      <span className={`size-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-600"}`} />
    </span>
  )
}
