"use client";

type CalculatorButtonProps = {
  label: string;
  onPress: () => void;
  className?: string;
  ariaLabel?: string;
};

export function CalculatorButton({
  label,
  onPress,
  className = "",
  ariaLabel
}: CalculatorButtonProps) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={ariaLabel ?? label}
      className={`pressable rounded-2xl px-3 py-3 text-sm font-semibold shadow-sm ring-1 ring-slate-200 transition hover:brightness-105 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:ring-slate-700 ${className}`}
    >
      {label}
    </button>
  );
}
