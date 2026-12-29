import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { onNumber: (value?: number) => void };

/** A number box that reports valid numbers, and nothing when it is cleared. */
export function NumberInput({ onNumber, ...props }: Props) {
  return (
    <input
      type="number"
      step="any"
      {...props}
      onChange={(e) => e.target.validity.valid && onNumber(e.target.value ? Number(e.target.value) : undefined)}
    />
  );
}
