import { memo, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { geoCentroid, geoEqualEarth, geoPath } from "d3-geo";
import { select } from "d3-selection";
import "d3-transition";
import { zoom, zoomIdentity, zoomTransform, type D3ZoomEvent, type ZoomBehavior } from "d3-zoom";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { CountryLongRow, Project } from "../../types";
import { formatNumber, formatUsd, formatUsdFull } from "../../lib/format";
import { ApprovedProgrammeCard } from "./ApprovedProgrammeCard";
import { BAR_COLOR } from "./colors";

// Country outlines: Natural Earth 1:50m (public domain), from world-atlas 2.0.2.
const WORLD_URL = import.meta.env.BASE_URL + "data/world-countries-50m.json";

// Source (UN) country names -> Natural Earth names, where they differ.
const NE_NAME: Record<string, string> = {
  "Antigua and Barbuda": "Antigua and Barb.",
  "Bolivia (Plurinational State of)": "Bolivia",
  "Central African Republic": "Central African Rep.",
  "Democratic Republic of the Congo": "Dem. Rep. Congo",
  "Dominican Republic": "Dominican Rep.",
  "Iran (Islamic Republic of)": "Iran",
  "Lao People's Democratic Republic": "Laos",
  "Marshall Islands": "Marshall Is.",
  "Micronesia (Federated States of)": "Micronesia",
  "Saint Kitts and Nevis": "St. Kitts and Nevis",
  "Saint Vincent and the Grenadines": "St. Vin. and Gren.",
  "Solomon Islands": "Solomon Is.",
  "South Sudan": "S. Sudan",
  "State of Palestine": "Palestine",
  "Syrian Arab Republic": "Syria",
  "São Tomé and Príncipe": "São Tomé and Principe",
  "United Republic of Tanzania": "Tanzania",
  "Viet Nam": "Vietnam",
};
// Natural Earth areas shown as part of a UN member state.
const NE_PART_OF: Record<string, string> = { Somaliland: "Somalia" };
// Countries missing from Natural Earth 1:50m, drawn as a dot only.
const MISSING_COORDS: Record<string, [number, number]> = { Tuvalu: [179.2, -8.5] };
// Dot positions where the spherical centroid falls badly (islands spread across the date line).
const DOT_COORDS: Record<string, [number, number]> = { Kiribati: [173, 1.4] };
// Labels shown to the left of the dot when zoomed in, to avoid neighbours.
const LABEL_LEFT = new Set(["Saint Kitts and Nevis", "Saint Vincent and the Grenadines"]);

// The same for the approved view, where labels always show. Avoids overlap on phone screens.
const APPROVED_LABEL_LEFT = new Set(["Côte d'Ivoire", "Vanuatu"]);

// Five steps, with breaks set by the distribution of country totals. Each request is $5m–$20m,
// so the steps roughly follow how many requests a country is part of. The top three colours are
// the LDPI sage, teal and ink; the lower two are lighter shades of the sage. Steps are spaced
// evenly in perceived lightness (L 85, 73, 60, 40, 21) so neighbouring steps are easy to tell apart.
// Review the breaks when the data is updated for a new report.
const STEPS = [
  { max: 15e6, color: "#cbd6ce", label: "Up to $15m" },
  { max: 20e6, color: "#a4b7aa", label: "$15m – $20m" },
  { max: 40e6, color: "#7c9885", label: "$20m – $40m" },
  { max: 60e6, color: "#28666e", label: "$40m – $60m" },
  { max: Infinity, color: "#16383c", label: "Over $60m" },
];
// Light neutral grey, clearly lighter than the first step, with a grey border so countries
// with no request keep their shape against the white background.
const NO_DATA = "#efefec";
const NO_DATA_BORDER = "#c9c9c4";
// Hover and selection: a dark outline over a white halo, visible on every step of the scale.
const OUTLINE_INK = "#0f1a1b";
const OUTLINE_HALO = "#ffffff";
const ASPECT = 2.2; // Equal Earth without Antarctica
const REFERENCE_WIDTH = 1520; // "too small to see" threshold is tuned at this width
const MAX_ZOOM = 12;

interface CountryStat {
  total: number;
  requests: number;
  joint: number;
}

type CountryFeature = Feature<Geometry, { name: string }>;

function stepIndex(total: number): number {
  return STEPS.findIndex((st) => total <= st.max);
}

function colorFor(total: number): string {
  return STEPS[stepIndex(total)].color;
}

function useWorld(): CountryFeature[] | null {
  const [features, setFeatures] = useState<CountryFeature[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(WORLD_URL)
      .then((r) => r.json())
      .then((topo: Topology<{ countries: GeometryCollection<{ name: string }> }>) => {
        if (cancelled) return;
        const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, { name: string }>;
        setFeatures(fc.features.filter((f) => f.properties.name !== "Antarctica"));
      })
      .catch(() => !cancelled && setFeatures([]));
    return () => {
      cancelled = true;
    };
  }, []);
  return features;
}

function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

interface Shape {
  country: string | null; // source country name, or null when no request
  d: string;
  fill: string;
}

// The country shapes don't change while zooming or hovering, so keep them out of those re-renders.
const Shapes = memo(function Shapes({
  shapes,
  onHover,
  onLeave,
  onSelect,
}: {
  shapes: Shape[];
  onHover: (country: string, e: ReactPointerEvent) => void;
  onLeave: () => void;
  onSelect: (country: string) => void;
}) {
  return (
    <>
      {shapes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill={s.fill}
          stroke={s.country ? "#ffffff" : NO_DATA_BORDER}
          strokeWidth={0.6}
          vectorEffect="non-scaling-stroke"
          className={s.country ? "cursor-pointer" : undefined}
          onPointerMove={s.country ? (e) => onHover(s.country!, e) : undefined}
          onPointerLeave={s.country ? onLeave : undefined}
          onClick={s.country ? () => onSelect(s.country!) : undefined}
        />
      ))}
    </>
  );
});

interface Props {
  projects: Project[];
  countryLong: CountryLongRow[];
  selected: string | null;
  onSelect: (country: string | null) => void;
}

// A dark line drawn over a wider white halo.
function Outline({ d, width }: { d: string; width: number }) {
  return (
    <g fill="none" pointerEvents="none" strokeLinejoin="round">
      <path d={d} stroke={OUTLINE_HALO} strokeWidth={width + 3} vectorEffect="non-scaling-stroke" />
      <path d={d} stroke={OUTLINE_INK} strokeWidth={width} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

export function CountryMap({ projects, countryLong, selected, onSelect }: Props) {
  // Approved view (the default): only countries with a Board-approved request, with a card of programme details.
  const [approvedView, setApprovedView] = useState(true);
  const [approvedCountry, setApprovedCountry] = useState<string | null>(null);
  const approved = useMemo(
    () =>
      projects
        .filter((p) => p.board_approved)
        .sort((a, b) => a.board_document_id.localeCompare(b.board_document_id)),
    [projects],
  );
  // Follow the page's country filter: show that country's programme, or the full map if it has none.
  useEffect(() => {
    if (!selected) return;
    if (approved.some((p) => p.countries.split("|").includes(selected))) setApprovedCountry(selected);
    else setApprovedView(false);
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps -- only when the filter changes
  // The card always shows a programme: the one picked, or the first that matches the filters.
  const programme = approved.find((p) => approvedCountry && p.countries.split("|").includes(approvedCountry)) ?? approved[0];
  const outlined = approvedView ? (programme?.countries.split("|") ?? []) : selected ? [selected] : [];
  const features = useWorld();
  const [containerRef, width] = useWidth<HTMLDivElement>();
  const height = Math.round(width / ASPECT);
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  // Scale the zoom buttons are animating towards, so quick repeated clicks add up.
  const targetK = useRef<number | null>(null);
  const [k, setK] = useState(1);
  const [hover, setHover] = useState<{ country: string; x: number; y: number } | null>(null);
  const [wheelHint, setWheelHint] = useState(false);

  const stats = useMemo(() => {
    const m = new Map<string, CountryStat>();
    const approvedNos = new Set(approved.map((p) => p.project_no));
    for (const r of countryLong) {
      if (approvedView && !approvedNos.has(r.project_no)) continue;
      const s = m.get(r.country) ?? { total: 0, requests: 0, joint: 0 };
      s.total += r.project_budget_usd; // joint programmes counted in full for each country
      s.requests += 1;
      if (r.country_count > 1) s.joint += 1;
      m.set(r.country, s);
    }
    return m;
  }, [countryLong, approved, approvedView]);
  const fillFor = (country: string) => (approvedView ? BAR_COLOR : colorFor(stats.get(country)!.total));

  const geo = useMemo(() => {
    if (!features || !width) return null;
    const projection = geoEqualEarth()
      .rotate([-11, 0])
      .fitSize([width, height], { type: "FeatureCollection", features });
    const path = geoPath(projection);
    const neToSource = new Map<string, string>();
    for (const c of stats.keys()) neToSource.set(NE_NAME[c] ?? c, c);
    for (const [part, whole] of Object.entries(NE_PART_OF)) if (stats.has(whole)) neToSource.set(part, whole);

    const minArea = 40 * (width / REFERENCE_WIDTH) ** 2;
    const shapes: Shape[] = [];
    const outlines = new Map<string, string>();
    const dots: { country: string; x: number; y: number }[] = [];
    for (const f of features) {
      const d = path(f);
      if (!d) continue;
      const country = neToSource.get(f.properties.name) ?? null;
      shapes.push({ country, d, fill: country ? (approvedView ? BAR_COLOR : colorFor(stats.get(country)!.total)) : NO_DATA });
      if (!country) continue;
      outlines.set(country, (outlines.get(country) ?? "") + d);
      if ((approvedView || path.area(f) < minArea) && !NE_PART_OF[f.properties.name]) {
        const p = projection(DOT_COORDS[country] ?? geoCentroid(f));
        if (p) dots.push({ country, x: p[0], y: p[1] });
      }
    }
    for (const [country, ll] of Object.entries(MISSING_COORDS)) {
      const p = stats.has(country) ? projection(ll) : null;
      if (p) dots.push({ country, x: p[0], y: p[1] });
    }
    return { shapes, outlines, dots };
  }, [features, width, height, stats, approvedView]);

  const mapReady = geo !== null;

  // Zoom and pan. Plain scrolling keeps scrolling the page; Ctrl/⌘ + scroll (and trackpad pinch) zooms.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !width || !height) return;
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, MAX_ZOOM])
      .translateExtent([
        [0, 0],
        [width, height],
      ])
      .filter((event: Event) => {
        if (event.type === "wheel") return (event as WheelEvent).ctrlKey || (event as WheelEvent).metaKey;
        if (event.type === "dblclick") return false;
        return !(event as MouseEvent).button;
      })
      .on("zoom", (event: D3ZoomEvent<SVGSVGElement, unknown>) => {
        if (event.sourceEvent) targetK.current = null; // user dragged, pinched or scrolled
        gRef.current?.setAttribute("transform", event.transform.toString());
        setK(event.transform.k);
        setHover(null);
      });
    zoomRef.current = behavior;
    const sel = select(svg);
    sel.call(behavior).call(behavior.transform, zoomIdentity);
    let hintTimer: number | undefined;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      setWheelHint(true);
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => setWheelHint(false), 1200);
    };
    svg.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      sel.on(".zoom", null);
      svg.removeEventListener("wheel", onWheel);
      window.clearTimeout(hintTimer);
    };
  }, [width, height, mapReady]);

  const zoomBy = (factor: number) => {
    const svg = svgRef.current;
    if (!svg || !zoomRef.current) return;
    const next = Math.max(1, Math.min(MAX_ZOOM, (targetK.current ?? zoomTransform(svg).k) * factor));
    targetK.current = next;
    select(svg)
      .transition()
      .duration(300)
      .call(zoomRef.current.scaleTo, next)
      .on("end", () => (targetK.current = null));
  };
  const resetZoom = () => {
    if (!svgRef.current || !zoomRef.current) return;
    targetK.current = null;
    select(svgRef.current).transition().duration(400).call(zoomRef.current.transform, zoomIdentity);
  };

  const onHover = useMemo(
    () => (country: string, e: ReactPointerEvent) => {
      const box = containerRef.current?.getBoundingClientRect();
      if (box) setHover({ country, x: e.clientX - box.left, y: e.clientY - box.top });
    },
    [containerRef],
  );
  const onLeave = useMemo(() => () => setHover(null), []);
  const toggleSelect = useMemo(
    () => (country: string) =>
      approvedView ? setApprovedCountry(country) : onSelect(country === selected ? null : country),
    [approvedView, onSelect, selected],
  );
  const toggleView = () => {
    setApprovedView((v) => !v);
    setHover(null);
    resetZoom();
  };

  const dotR = (width >= 900 ? 8 : width >= 600 ? 6 : 4) / k;
  const hoverStat = hover ? stats.get(hover.country) : undefined;
  const tipLeft = hover && hover.x > width - 260;

  return (
    <div className="rounded-md border border-rule bg-white p-4 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h3 className="font-serif text-lg font-bold leading-snug text-ink">
            {approvedView ? "Funding requests approved by the Board" : "Total funding requested by country"}
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            {approvedView
              ? "Countries with a request approved by the FRLD Board. Select a country to see its programme"
              : "Total funding requested from the FRLD for each country in USD"}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleView}
          className="rounded-md bg-peach px-4 py-2 text-sm font-semibold text-ink hover:bg-cream"
        >
          {approvedView ? "See all requests" : "See approved requests"}
        </button>
      </div>

      {approvedView && approved.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1 text-xs" role="group" aria-label="Approved requests by country">
          {approved.map((p) => (
            <button
              key={p.project_no}
              type="button"
              aria-pressed={p === programme}
              onClick={() => setApprovedCountry(p.countries.split("|")[0])}
              className={`rounded-md border px-2 py-1 ${
                p === programme ? "border-ink bg-ink font-semibold text-cream" : "border-rule text-body hover:bg-sand"
              }`}
            >
              {p.countries.replace(/\|/g, ", ")}
            </button>
          ))}
        </div>
      )}
      {approvedView && approved.length === 0 && (
        <p className="mt-3 text-sm text-muted">No approved requests match the current filters.</p>
      )}

      {!approvedView && stats.size > 0 && (
        <div className="mt-3 flex flex-wrap items-start gap-x-8 gap-y-3 text-xs text-body">
          <ul className="flex flex-wrap gap-y-2" aria-label="Colour key: total requested">
            {STEPS.map((st) => (
              <li key={st.label} className="w-28 pr-1">
                <span className="block h-3" style={{ background: st.color }} />
                <span className="mt-1 block font-semibold text-ink">{st.label}</span>
              </li>
            ))}
          </ul>
          <span className="flex items-center gap-2">
            <span className="inline-block h-3 w-5 rounded-sm" style={{ background: NO_DATA, boxShadow: `inset 0 0 0 1px ${NO_DATA_BORDER}` }} /> No request
          </span>
        </div>
      )}

      <div className="mt-3 lg:flex lg:items-center lg:gap-4">
      <div ref={containerRef} className="relative min-w-0 overflow-hidden rounded lg:flex-1" style={{ height: height || undefined }}>
        {!geo && <div className="flex h-full min-h-40 items-center justify-center text-sm text-muted">Loading map…</div>}
        {geo && (
          <svg
            ref={svgRef}
            width={width}
            height={height}
            role="img"
            aria-label={approvedView ? "World map of countries with approved requests" : "World map of requested budget by country"}
            className="block cursor-grab touch-pan-y select-none active:cursor-grabbing"
          >
            <g ref={gRef}>
              <Shapes shapes={geo.shapes} onHover={onHover} onLeave={onLeave} onSelect={toggleSelect} />
              {outlined.map((c) => geo.outlines.has(c) && <Outline key={c} d={geo.outlines.get(c)!} width={2.5} />)}
              {hover && !outlined.includes(hover.country) && geo.outlines.has(hover.country) && (
                <Outline d={geo.outlines.get(hover.country)!} width={1.5} />
              )}
              {geo.dots.map((dot) => (
                <circle
                  key={dot.country}
                  cx={dot.x}
                  cy={dot.y}
                  r={dotR}
                  fill={fillFor(dot.country)}
                  stroke={outlined.includes(dot.country) || dot.country === hover?.country ? OUTLINE_INK : "#ffffff"}
                  strokeWidth={outlined.includes(dot.country) ? 3 : 2}
                  vectorEffect="non-scaling-stroke"
                  className="cursor-pointer"
                  onPointerMove={(e) => onHover(dot.country, e)}
                  onPointerLeave={onLeave}
                  onClick={() => toggleSelect(dot.country)}
                />
              ))}
              {(approvedView || k >= 4) &&
                geo.dots.map((dot) => {
                  const left = (approvedView ? APPROVED_LABEL_LEFT : LABEL_LEFT).has(dot.country);
                  return (
                    <text
                      key={dot.country}
                      x={dot.x + (left ? -1 : 1) * (dotR + 5 / k)}
                      y={dot.y + 4 / k}
                      textAnchor={left ? "end" : "start"}
                      fontSize={(width < 600 ? 10 : 12) / k}
                      fill="#24383a"
                      fontWeight={approvedView ? 600 : undefined}
                      stroke="#ffffff"
                      strokeWidth={3 / k}
                      paintOrder="stroke"
                      pointerEvents="none"
                    >
                      {dot.country}
                    </text>
                  );
                })}
            </g>
          </svg>
        )}

        {/* Left out of the approved view on phones, where the buttons would cover Vanuatu. */}
        {geo && !(approvedView && width < 600) && (
          <div className="absolute top-2 right-2 flex flex-col gap-1.5">
            <ZoomButton label="Zoom in" onClick={() => zoomBy(1.8)}>
              +
            </ZoomButton>
            <ZoomButton label="Zoom out" onClick={() => zoomBy(1 / 1.8)}>
              −
            </ZoomButton>
            <ZoomButton label="Reset zoom" onClick={resetZoom}>
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <path d="M2 7V2h5M13 2h5v5M18 13v5h-5M7 18H2v-5" />
              </svg>
            </ZoomButton>
          </div>
        )}

        {geo && (
          <p className="pointer-events-none absolute right-3 bottom-2 hidden text-[11px] text-muted sm:block">
            Pinch, or hold Ctrl/⌘ and scroll, to zoom · drag to pan
          </p>
        )}

        {wheelHint && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/40 text-sm font-semibold text-white">
            Hold Ctrl or ⌘ and scroll to zoom the map
          </div>
        )}

        {hover && hoverStat && (
          <div
            className="pointer-events-none absolute z-10 w-max max-w-64 rounded-md border border-rule bg-white px-3 py-2 text-xs text-body shadow-md"
            style={{
              left: tipLeft ? undefined : hover.x + 14,
              right: tipLeft ? width - hover.x + 14 : undefined,
              top: Math.min(hover.y + 14, height - 80),
            }}
          >
            <p className="text-sm font-semibold text-ink">{hover.country}</p>
            <p className="mt-0.5" title={formatUsdFull(hoverStat.total)}>
              {formatUsd(hoverStat.total)} {approvedView ? "approved" : "requested"}
            </p>
            <p className="text-muted">
              {formatNumber(hoverStat.requests)} request{hoverStat.requests === 1 ? "" : "s"}
              {hoverStat.joint > 0 && `, incl. ${hoverStat.joint} joint programme${hoverStat.joint === 1 ? "" : "s"}`}
            </p>
          </div>
        )}

      </div>

      {/* Beside the map on wide screens, below it on narrow ones. */}
      {approvedView && programme && (
        <div className="mt-3 lg:mt-0 lg:w-72 lg:shrink-0">
          <ApprovedProgrammeCard programme={programme} />
        </div>
      )}
      </div>

      <p className="mt-3 border-t border-rule/70 pt-2 text-[11px] leading-snug text-muted">
        {approvedView
          ? "Approved at the tenth meeting of the FRLD Board (B.10) on 17 December 2026. Amounts exclude oversight fees, and approval does not mean that funds have been paid out. Source: FRLD/B.10/11. "
          : "Funding totals are calculated by adding the amounts requested from each application submitted to the FRLD. Joint or multi-country requests are counted in full for each participating country. "}
        The country boundaries are from Natural Earth and do not reflect endorsement by LDPI.
      </p>
    </div>
  );
}

function ZoomButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-white text-lg leading-none text-ink shadow-sm hover:border-ink"
    >
      {children}
    </button>
  );
}
