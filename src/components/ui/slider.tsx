"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

function Slider({
  className,
  value,
  defaultValue,
  min,
  max,
  step,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  min: number;
  max: number;
  step: number;
}) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, min, max],
  );

  const ticks = React.useMemo(() => {
    const tickCount = Math.floor((max - min) / step) + 1;
    return Array.from({ length: tickCount }, (_, i) => min + i * step);
  }, [min, max, step]);

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      min={min}
      max={max}
      step={step}
      className={cn(
        "relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="bg-muted relative grow overflow-hidden rounded-4xl data-horizontal:h-3 data-horizontal:w-full data-vertical:h-full data-vertical:w-3"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="bg-primary absolute select-none data-horizontal:h-full data-vertical:w-full"
        />
        {ticks.map((tick) => (
          <div
            key={tick}
            style={{
              position: "absolute",
              left: `${((tick - min) / (max - min)) * 100}%`,
              transform: "translateX(-50%)",
            }}
          />
        ))}
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="border-primary ring-ring/50 block size-4 shrink-0 rounded-4xl border bg-white shadow-sm transition-colors select-none hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
      <div className="mt-2 flex justify-between text-sm text-gray-500">
        {ticks.map((tick) => (
          <span
            key={tick}
            style={{
              position: "absolute",
              left: `${((tick - min) / (max - min)) * 100}%`,
              transform: "translateX(-50%)",
            }}
          >
            {tick}
          </span>
        ))}
      </div>
    </SliderPrimitive.Root>
  );
}

export { Slider };
