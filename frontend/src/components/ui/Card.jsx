export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-lg border border-slate-300 bg-white p-5 shadow-xs ${className}`}
    >
      {children}
    </div>
  );
}
