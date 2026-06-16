export function LoadingScreen({ label = 'Loading LMS...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 text-slate-100">
      <div className="panel max-w-md text-center">
        <div className="mx-auto mb-4 h-14 w-14 animate-spin rounded-full border-4 border-blue-500/25 border-t-blue-300" />
        <h1 className="text-2xl font-extrabold tracking-tight text-white">{label}</h1>
        <p className="mt-2 text-sm text-slate-300">Preparing your learning workspace.</p>
      </div>
    </div>
  )
}
