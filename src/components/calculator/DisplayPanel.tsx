"use client";

type DisplayPanelProps = {
  expression: string;
  preview: string;
  result: string;
  error: string;
};

export function DisplayPanel({ expression, preview, result, error }: DisplayPanelProps) {
  return (
    <div className="glass rounded-3xl p-4 shadow-card">
      <p className="min-h-6 text-right text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
        {expression || "0"}
      </p>
      <p className="min-h-6 text-right text-xs text-slate-400 dark:text-slate-500">{preview}</p>
      <p className="mt-2 min-h-10 text-right text-3xl font-bold tracking-tight" aria-live="assertive">
        {result}
      </p>
      {error && (
        <p className="mt-1 text-right text-xs font-medium text-rose-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
