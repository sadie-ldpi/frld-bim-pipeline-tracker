// The tracker's chart "house style":
// - neutral, descriptive titles, with a subtitle saying what is measured;
// - all bars in LDPI orange; values written on the bars; no axis lines, gridlines or axis scale;
// - square bar ends; short category labels;
// - explanations in the footnote, followed by a source line;
// - up to four bars are drawn vertically, more than four horizontally.
import type { ReactNode } from "react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BAR_COLOR, TOOLTIP_PROPS } from "./colors";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";
import { useNarrowScreen } from "../../hooks/useNarrowScreen";

const SOURCE = "Source: FRLD/B.10/10/Rev.1 (status as at 30 November 2026). Analysis: LDPI.";
const LABEL_FILL = "#24383a";
const SHARE_FILL = "#7a8a8b";
const MAX_VERTICAL_BARS = 4;

export interface HouseDatum {
  name: string; // label shown on the axis
  value: number;
  fullName?: string; // shown in the tooltip when the axis label is shortened
  color?: string; // overrides the bar colour for this bar
}

export function HouseCard({
  title,
  subtitle,
  note,
  source = SOURCE,
  wide = false,
  children,
}: {
  title: string;
  subtitle: ReactNode;
  note?: ReactNode;
  source?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`rounded-md border border-rule bg-white p-4 ${wide ? "lg:col-span-2" : ""}`}>
      <h3 className="font-serif text-lg font-bold leading-snug text-ink">{title}</h3>
      <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
      <div className="mt-3">{children}</div>
      <div className="mt-3 space-y-1 border-t border-rule/70 pt-2 text-[11px] leading-snug text-muted">
        {note && <div>{note}</div>}
        <p>{source}</p>
      </div>
    </div>
  );
}

function wrapLabel(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  let i = 0;
  for (; i < words.length; i += 1) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (candidate.length > maxCharsPerLine && current) {
      if (lines.length === maxLines - 1) break;
      lines.push(current);
      current = words[i];
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  if (i < words.length) lines[lines.length - 1] += "…";
  return lines;
}

const LINE_HEIGHT = 13;

function CategoryTick(props: {
  x?: number | string;
  y?: number | string;
  payload?: { value: string };
  maxChars: number;
  horizontal: boolean;
  fontSize?: number;
}) {
  const lines = wrapLabel(props.payload?.value ?? "", props.maxChars, 3);
  const startDy = props.horizontal ? 4 - ((lines.length - 1) * LINE_HEIGHT) / 2 : 14;
  return (
    <g transform={`translate(${props.x},${props.y})`}>
      {lines.map((line, i) => (
        <text
          key={i}
          x={props.horizontal ? -6 : 0}
          y={0}
          dy={startDy + i * LINE_HEIGHT}
          textAnchor={props.horizontal ? "end" : "middle"}
          fontSize={props.fontSize ?? 12}
          fill={LABEL_FILL}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

type LabelProps = { x?: number | string; y?: number | string; width?: number | string; height?: number | string; value?: unknown };

export function HouseBarChart({
  data,
  measure,
  showShare = true,
  total,
  categoryWidth = 150,
}: {
  data: HouseDatum[];
  measure: "count" | "budget";
  showShare?: boolean;
  total?: number; // denominator for shares; defaults to the sum of the bars
  categoryWidth?: number; // label column width for horizontal bars (desktop)
}) {
  const narrow = useNarrowScreen();
  const horizontal = data.length > MAX_VERTICAL_BARS;
  const color = BAR_COLOR;
  const denominator = total ?? data.reduce((acc, d) => acc + d.value, 0);
  const fmt = measure === "budget" ? formatUsd : formatNumber;
  const share = (v: number) => (denominator ? ` (${Math.round((v / denominator) * 100)}%)` : "");

  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">No requests match the current filters.</p>;
  }

  const valueText = (v: number) => (
    <>
      <tspan fontWeight={600}>{fmt(v)}</tspan>
      {showShare && <tspan fill={SHARE_FILL}>{share(v)}</tspan>}
    </>
  );
  const EndLabel = (p: LabelProps) => (
    <text
      x={Number(p.x ?? 0) + Number(p.width ?? 0) + 8}
      y={Number(p.y ?? 0) + Number(p.height ?? 0) / 2}
      dy={4}
      fontSize={12}
      fill={LABEL_FILL}
    >
      {valueText(Number(p.value ?? 0))}
    </text>
  );
  const TopLabel = (p: LabelProps) => (
    <text x={Number(p.x ?? 0) + Number(p.width ?? 0) / 2} y={Number(p.y ?? 0) - 8} textAnchor="middle" fontSize={12} fill={LABEL_FILL}>
      {valueText(Number(p.value ?? 0))}
    </text>
  );

  const tooltip = (
    <Tooltip
      {...TOOLTIP_PROPS}
      formatter={(v) => (measure === "budget" ? formatUsdFull(Number(v)) : formatNumber(Number(v)))}
      labelFormatter={(label, p) => p?.[0]?.payload?.fullName ?? label}
    />
  );
  const bar = (
    <Bar dataKey="value" name={measure === "budget" ? "Requested budget" : "Requests"} fill={color} isAnimationActive={false}>
      {data.map((d) => (
        <Cell key={d.name} fill={d.color ?? color} />
      ))}
      <LabelList dataKey="value" content={horizontal ? EndLabel : TopLabel} />
    </Bar>
  );

  if (horizontal) {
    const labelWidth = narrow ? Math.min(categoryWidth, 120) : categoryWidth;
    const rightMargin = (measure === "budget" ? 64 : 24) + (showShare ? 40 : 0);
    return (
      <div className="overflow-hidden" style={{ height: Math.max(120, data.length * 36) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: rightMargin, left: 0, bottom: 0 }} barCategoryGap={7}>
            <XAxis type="number" domain={[0, "dataMax"]} axisLine={false} tick={false} tickLine={false} height={1} />
            <YAxis
              type="category"
              dataKey="name"
              width={labelWidth}
              axisLine={false}
              tickLine={false}
              interval={0}
              tick={(p) => <CategoryTick {...p} maxChars={Math.floor(labelWidth / 6.8)} horizontal />}
            />
            {tooltip}
            {bar}
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="overflow-hidden" style={{ height: 250 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }} barCategoryGap="28%">
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            interval={0}
            height={narrow ? 52 : 38}
            tick={(p) => <CategoryTick {...p} maxChars={narrow ? 13 : 18} fontSize={narrow ? 11 : 12} horizontal={false} />}
          />
          <YAxis type="number" domain={[0, "dataMax"]} axisLine={false} tick={false} tickLine={false} width={1} />
          {tooltip}
          {bar}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
