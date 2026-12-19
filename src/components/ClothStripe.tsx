// A thin band of the Gofa cultural cloth's hem: green and red stripes on white.
// Decorative only, so it is hidden from screen readers.
export function ClothStripe({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex flex-col ${className}`}>
      <span className="block h-1 bg-gofa-emerald" />
      <span className="block h-px bg-gofa-paper" />
      <span className="block h-0.5 bg-gofa-stripe" />
    </div>
  )
}
