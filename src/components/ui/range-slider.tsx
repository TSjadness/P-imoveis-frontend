"use client";

import { Slider } from "primereact/slider";

import { cn } from "@/lib/utils";

interface RangeSliderProps {
  value: [number, number];
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  labelledBy: string;
  className?: string;
  onChange: (value: [number, number]) => void;
  /** Disparado ao soltar a alça. */
  onCommit?: (value: [number, number]) => void;
  tone?: "light" | "dark";
}

function asRange(value: unknown, fallback: [number, number]): [number, number] {
  return Array.isArray(value) && value.length === 2 ? [Number(value[0]), Number(value[1])] : fallback;
}

/** Slider de duas pontas da PrimeReact 10 (`range`). A área extra ao redor facilita o toque. */
export function RangeSlider({ value, min, max, step, disabled, labelledBy, className, onChange, onCommit, tone = "light" }: RangeSliderProps) {
  return (
    <div className={cn("px-2.5 py-3", className)}>
      <Slider
        range
        pt={
          tone === "dark"
            ? {
                root: { className: "bg-paper/30" },
                range: { className: "bg-accent" },
                handle: { className: "border-accent bg-ink hover:scale-125" },
              }
            : undefined
        }
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        // Na v10 o `ariaLabelledBy` não chega às alças (role="slider"); o atributo cru, sim.
        aria-labelledby={labelledBy}
        onChange={(e) => onChange(asRange(e.value, value))}
        onSlideEnd={(e) => onCommit?.(asRange(e.value, value))}
      />
    </div>
  );
}
