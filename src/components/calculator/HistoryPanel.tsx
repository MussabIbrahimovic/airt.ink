"use client";

import type { HistoryEntry } from "@/lib/history";

type HistoryPanelProps = {
  history: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
};

export function HistoryPanel({ history, onSelect, onClear }: HistoryPanelProps) {
  return (
    <aside className="glass rounded-3xl p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">History</h2>
        <button
          type="button"
          onClick={onClear}
          className="text-xs text-slate-500 transition hover:text-rose-500"
        >
          Clear
        </button>
      </div>
      <ul className="max-h-[320px] space-y-2 overflow-y-auto">
        {history.length === 0 && (
          <li className="text-xs text-slate-400 dark:text-slate-500">No calculations yet.</li>
        )}
        {history.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => onSelect(entry)}
              className="w-full rounded-xl bg-slate-100 p-2 text-left transition hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{entry.expression}</p>
              <p className="text-sm font-semibold">= {entry.result}</p>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
