export function StatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="panel relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-blue-400" />
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-slate-300">{label}</p>
      <div className="mt-4 text-3xl font-black tracking-tight text-white">{value}</div>
      {hint ? <p className="mt-2 text-sm text-slate-300">{hint}</p> : null}
    </div>
  )
}
