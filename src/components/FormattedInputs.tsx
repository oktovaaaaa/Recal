"use client";

import React, { useState } from "react";
import {
  formatDecimalDraft,
  formatThousands,
  parseDecimalValue,
  parseRupiahDigits,
} from "@/lib/calculations";

interface RupiahInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
}

export function RupiahInput({
  value,
  onChange,
  placeholder = "0",
  id,
  ariaLabel,
  className = "",
}: RupiahInputProps) {
  const formatted = formatThousands(value);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextValue = parseRupiahDigits(e.target.value);
    onChange(nextValue);
  };

  return (
    <div
      className={`flex items-center rounded-xl border border-stone-200 bg-stone-50/70 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition-all ${className}`}
    >
      <span className="pl-3 pr-1.5 text-xs font-semibold text-stone-400 select-none">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        aria-label={ariaLabel}
        value={formatted}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent py-2.5 pr-3 text-sm font-semibold text-stone-900 tabular-nums placeholder:font-normal placeholder:text-stone-300 focus:outline-none"
      />
    </div>
  );
}

interface DecimalInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  suffix?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
}

function numberToDraft(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return "";
  return num.toLocaleString("id-ID", { maximumFractionDigits: 4 });
}

export function DecimalInput({
  value,
  onChange,
  placeholder = "0",
  suffix,
  id,
  ariaLabel,
  className = "",
}: DecimalInputProps) {
  const [draft, setDraft] = useState<string>("");
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused ? draft : numberToDraft(value);

  const handleFocus = () => {
    setDraft(numberToDraft(value));
    setIsFocused(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDecimalDraft(e.target.value);
    setDraft(formatted);
    onChange(parseDecimalValue(formatted));
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div
      className={`flex items-center rounded-xl border border-stone-200 bg-stone-50/70 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition-all ${className}`}
    >
      <input
        id={id}
        type="text"
        inputMode="decimal"
        aria-label={ariaLabel}
        value={displayValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent py-2.5 pl-3 pr-2 text-sm font-semibold text-stone-900 tabular-nums placeholder:font-normal placeholder:text-stone-300 focus:outline-none"
      />
      {suffix ? (
        <span className="pr-3 text-xs font-medium text-stone-400 select-none shrink-0">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
