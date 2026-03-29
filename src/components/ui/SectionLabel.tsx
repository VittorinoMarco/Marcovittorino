export function SectionLabel({ index }: { index: string }) {
  return (
    <span
      className="mb-6 block text-[0.75rem] font-medium uppercase tracking-[0.2em] text-muted"
      aria-hidden
    >
      {index}
    </span>
  )
}
