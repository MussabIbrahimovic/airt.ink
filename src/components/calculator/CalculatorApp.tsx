"use client";

import { useEffect, useMemo, useState } from "react";
import { CalculatorButton } from "@/components/calculator/CalculatorButton";
import { DisplayPanel } from "@/components/calculator/DisplayPanel";
import { HistoryPanel } from "@/components/calculator/HistoryPanel";
import {
  formatResult,
  mapErrorMessage,
  parseAndEvaluate,
  percentOfCurrent
} from "@/lib/calculator-engine";
import { HistoryEntry, readHistory, writeHistory } from "@/lib/history";

type Mode = "standard" | "scientific";

const standardRows = [
  ["7", "8", "9", "/"],
  ["4", "5", "6", "*"],
  ["1", "2", "3", "-"],
  ["0", ".", "%", "+"]
];

const scientificRow = ["sin(", "cos(", "tan(", "log(", "sqrt(", "^", "(", ")"];

export function CalculatorApp() {
  const [mode, setMode] = useState<Mode>("standard");
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");
  const [error, setError] = useState("");
  const [isDark, setIsDark] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(readHistory());
    const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(dark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const allowed = "0123456789+-*/().^%";
      if (allowed.includes(event.key)) {
        event.preventDefault();
        append(event.key);
      }

      if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        evaluateCurrent();
      }

      if (event.key === "Backspace") {
        event.preventDefault();
        undo();
      }

      if (event.key === "Escape") {
        event.preventDefault();
        clearAll();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const preview = useMemo(() => {
    if (!expression) return "";
    const parsed = parseAndEvaluate(expression);
    if (parsed.error || parsed.result === undefined) return "Preview unavailable";
    return `Preview: ${formatResult(parsed.result)}`;
  }, [expression]);

  function append(token: string) {
    setError("");
    if (token === "%") {
      const parsed = parseAndEvaluate(expression || "0");
      if (parsed.result !== undefined) {
        setExpression(formatResult(percentOfCurrent(parsed.result)));
      }
      return;
    }

    setExpression((prev) => prev + token);
    if (navigator.vibrate) navigator.vibrate(10);
  }

  function undo() {
    setError("");
    setExpression((prev) => prev.slice(0, -1));
  }

  function clearAll() {
    setExpression("");
    setResult("0");
    setError("");
  }

  function evaluateCurrent() {
    const parsed = parseAndEvaluate(expression);
    if (parsed.error || parsed.result === undefined) {
      setError(mapErrorMessage(parsed.error));
      return;
    }

    const formatted = formatResult(parsed.result);
    setResult(formatted);
    setError("");

    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      expression,
      result: formatted,
      createdAt: Date.now()
    };

    const next = [entry, ...history].slice(0, 100);
    setHistory(next);
    writeHistory(next);
    setExpression(formatted);
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result);
    } catch {
      setError("Clipboard permission denied.");
    }
  }

  function clearHistory() {
    setHistory([]);
    writeHistory([]);
  }

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-6xl gap-4 p-4 md:grid-cols-[1fr_320px] md:p-8">
      <section className="space-y-4">
        <header className="glass flex items-center justify-between rounded-3xl px-4 py-3 shadow-card">
          <div>
            <h1 className="text-lg font-semibold">Airt Ink Calculator Platform</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Standard + Scientific calculator engine (MVP)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode((prev) => (prev === "standard" ? "scientific" : "standard"))}
              className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium dark:bg-slate-800"
            >
              {mode === "standard" ? "Scientific" : "Standard"}
            </button>
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium dark:bg-slate-800"
            >
              {isDark ? "Light" : "Dark"}
            </button>
          </div>
        </header>

        <DisplayPanel expression={expression} preview={preview} result={result} error={error} />

        {mode === "scientific" && (
          <div className="glass grid grid-cols-4 gap-2 rounded-3xl p-3 shadow-card sm:grid-cols-8">
            {scientificRow.map((token) => (
              <CalculatorButton
                key={token}
                label={token.replace("(", "")}
                ariaLabel={`Insert ${token}`}
                className="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                onPress={() => append(token)}
              />
            ))}
          </div>
        )}

        <div className="glass grid grid-cols-4 gap-2 rounded-3xl p-3 shadow-card">
          <CalculatorButton label="AC" className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-200" onPress={clearAll} />
          <CalculatorButton label="Undo" className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-200" onPress={undo} />
          <CalculatorButton label="Copy" className="bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-200" onPress={copyResult} />
          <CalculatorButton label="=" className="bg-emerald-200 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100" onPress={evaluateCurrent} />

          {standardRows.flat().map((token) => (
            <CalculatorButton
              key={token}
              label={token}
              className={
                /[+\-*/]/.test(token)
                  ? "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-200"
                  : "bg-slate-100 dark:bg-slate-800"
              }
              onPress={() => append(token)}
            />
          ))}
        </div>

        <section className="glass rounded-3xl p-4 text-xs text-slate-600 shadow-card dark:text-slate-300">
          <h2 className="mb-2 text-sm font-semibold">Future-ready roadmap</h2>
          <ul className="list-disc space-y-1 pl-4">
            <li>Unit converters (length, weight, temperature)</li>
            <li>Finance calculators (loan, EMI, tax, ROI)</li>
            <li>Account-based saved calculations and sync</li>
            <li>PWA offline support + installability</li>
          </ul>
        </section>
      </section>

      <HistoryPanel
        history={history}
        onSelect={(entry) => {
          setExpression(entry.expression);
          setResult(entry.result);
          setError("");
        }}
        onClear={clearHistory}
      />
    </main>
  );
}
