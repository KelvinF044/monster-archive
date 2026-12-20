export default function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-[0.65rem]">
      <div className="flex justify-between text-zinc-400"><span>{label}</span><span className="tabular-nums text-zinc-200">{Math.round(value)}</span></div>
      <div className="mt-0.5 h-1 rounded-full bg-white/10"><div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} /></div>
    </div>
  );
}
