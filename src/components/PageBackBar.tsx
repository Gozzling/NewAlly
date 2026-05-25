interface PageBackBarProps {
  label: string
  onBack: () => void
}

export function PageBackBar({ label, onBack }: PageBackBarProps) {
  return (
    <div className="sticky top-0 z-20 flex shrink-0 items-center border-b border-ally-border bg-ally-bg/95 px-4 py-2 backdrop-blur-sm">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-ally-muted hover:bg-ally-hover hover:text-ally-accent ally-transition-filter focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ally-accent"
      >
        <span aria-hidden>←</span>
        Back to {label}
      </button>
    </div>
  )
}
