const styles = {
  success: "border-green-300 bg-green-50 text-green-900",
  error: "border-red-300 bg-red-50 text-red-900",
  info: "border-slate-300 bg-white text-slate-900",
};

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-auto sm:w-96 sm:p-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.type === "error" ? "alert" : "status"}
          className={`pointer-events-auto flex animate-toast-in items-center justify-between gap-3 rounded-xl border p-4 text-sm shadow-lg motion-reduce:animate-none ${styles[toast.type] || styles.info}`}
        >
          <p>{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="min-h-11 shrink-0 cursor-pointer rounded-lg px-3 text-xs font-semibold underline hover:bg-black/5"
          >
            Close
          </button>
        </div>
      ))}
    </div>
  );
}
