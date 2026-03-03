"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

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
    [value, min, max]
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
        "data-vertical:min-h-40 relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:w-auto data-vertical:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="bg-muted rounded-4xl data-horizontal:h-3 data-vertical:w-3 relative grow overflow-hidden data-horizontal:w-full data-vertical:h-full"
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
            className="h-2 w-2 bg-gray-400 rounded-full"
          />
        ))}
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className="border-primary ring-ring/50 size-4 rounded-4xl border bg-white shadow-sm transition-colors hover:ring-4 focus-visible:ring-4 focus-visible:outline-hidden block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50"
        />
      ))}
      <div className="flex justify-between mt-2 text-sm text-gray-500">
        {ticks.map((tick) => (
          <span key={tick} style={{
            position: "absolute",
            left: `${((tick - min) / (max - min)) * 100}%`,
            transform: "translateX(-50%)",
          }}>
            {tick}
          </span>
        ))}
      </div>
    </SliderPrimitive.Root>
  );
}

export { Slider }
