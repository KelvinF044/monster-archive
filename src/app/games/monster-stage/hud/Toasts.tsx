/** Short notices in the corner (job finished, bills paid...). */
export default function Toasts({ toasts }: { toasts: { id: number; text: string }[] }) {
  return (
    <div data-testid="toasts" className="pointer-events-none fixed bottom-16 right-3 z-30 flex flex-col items-end gap-2 lg:bottom-14" aria-live="polite">
      {toasts.map((t) => (
        <p key={t.id} data-testid="toast" className="max-w-sm rounded-xl border border-white/10 bg-black/85 px-4 py-2 text-xs text-zinc-100 shadow-lg">{t.text}</p>
      ))}
    </div>
  );
}
