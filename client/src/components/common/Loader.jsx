export default function Loader({ label = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
