export default function StatCard({ icon, label, value, onClick }) {
  const Component = onClick ? "button" : "div";

  return (
    <Component
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex w-full items-center gap-4 rounded-md border border-slate-300 bg-white px-5 py-4 text-left shadow-xs transition ${
        onClick ? "cursor-pointer hover:border-brand-500 hover:bg-slate-50/70" : ""
      }`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center text-navy-900">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-800">{label}</p>
        <p className="mt-0.5 text-2xl font-bold leading-tight text-slate-900">
          {value}
        </p>
      </div>
    </Component>
  );
}
