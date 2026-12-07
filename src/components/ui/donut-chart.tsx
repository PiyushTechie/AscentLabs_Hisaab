import { useState } from 'react';

export interface DonutChartSegment {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  color: string;
}

interface DonutChartProps {
  segments: DonutChartSegment[];
  totalValue: number;
  totalFormatted: string;
  selectedId: string | null;
  onSelectSegment?: (id: string | null) => void;
  size?: number;
  strokeWidth?: number;
}

export function DonutChart({
  segments,
  totalValue,
  totalFormatted,
  selectedId,
  onSelectSegment,
  size = 156,
  strokeWidth = 22,
}: DonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const hoverGrow = 3;
  const radius = (size - strokeWidth - hoverGrow * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const activeId = hoveredId ?? selectedId;
  const activeSegment = activeId
    ? segments.find((s) => s.id === activeId) ?? null
    : null;

  const activePct =
    activeSegment && totalValue > 0
      ? Math.round((activeSegment.value * 100) / totalValue)
      : 100;

  let cumulativeOffset = 0;
  const gapPx = segments.length > 1 ? 3 : 0;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 overflow-visible"
        role="img"
        aria-label="Spend distribution donut chart"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="transparent"
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
        />

        {totalValue > 0 &&
          segments.map((seg) => {
            const fraction = seg.value / totalValue;
            const rawLength = fraction * circumference;
            const dashLength = Math.max(0, rawLength - gapPx);
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += rawLength;

            const isDimmed = activeId !== null && activeId !== seg.id;
            const isHighlighted = activeId === seg.id;

            return (
              <circle
                key={seg.id}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={seg.color}
                strokeWidth={isHighlighted ? strokeWidth + 3 : strokeWidth}
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() =>
                  onSelectSegment?.(selectedId === seg.id ? null : seg.id)
                }
                className="cursor-pointer transition-all duration-200 ease-out"
                style={{ opacity: isDimmed ? 0.3 : 1 }}
              >
                <title>
                  {seg.label}: {seg.formattedValue} (
                  {Math.round(fraction * 100)}%)
                </title>
              </circle>
            );
          })}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        {activeSegment ? (
          <>
            <span className="max-w-[92px] truncate text-[11px] font-medium text-slate-500">
              {activeSegment.label}
            </span>
            <span className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">
              {activeSegment.formattedValue}
            </span>
            <span className="text-[11px] font-medium tabular-nums text-emerald-700">
              {activePct}%
            </span>
          </>
        ) : (
          <>
            <span className="text-[11px] font-medium text-slate-400">
              Total
            </span>
            <span className="mt-0.5 text-sm font-bold tabular-nums text-slate-900">
              {totalFormatted}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
