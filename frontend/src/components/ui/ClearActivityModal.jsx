import { useState } from "react";
import Button from "./Button";
import Modal from "./Modal";

const TIME_RANGES = [
  { value: "1h", label: "Last hour" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "4w", label: "Last 4 weeks" },
  { value: "all", label: "All time" },
];

export default function ClearActivityModal({
  open,
  onClose,
  onConfirm,
  busy = false,
  title = "Clear Activity History",
  subtitle = "Choose how much activity history to permanently delete.",
}) {
  const [range, setRange] = useState("24h");

  async function handleSubmit(e) {
    e.preventDefault();
    await onConfirm(range);
  }

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="clear-range" className="text-sm font-semibold text-slate-900">
            Time range
          </label>
          <select
            id="clear-range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-11 rounded-xl border border-slate-400 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {TIME_RANGES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" disabled={busy}>
            {busy ? "Clearing..." : "Clear History"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
