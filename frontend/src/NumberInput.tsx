import type { InputHTMLAttributes } from "react";

/** A number box that reports only valid values, so clearing it to type a new number is safe. */
export function NumberInput({ onNumber, ...props }: InputHTMLAttributes<HTMLInputElement> & { onNumber: (value: number) => void }) {
  return (
    <input
      type="number"
      step="any"
      {...props}
      onChange={(e) => e.target.value && e.target.validity.valid && onNumber(Number(e.target.value))}
    />
  );
}
