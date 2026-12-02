// LDPI chart colours (from the ldpolicy.org palette). Every chart shows a single series, so colour
// encodes the measure: counts of requests in teal, requested budget (USD) in orange.
export const COUNT_COLOR = "#28666e";
export const BUDGET_COLOR = "#d2600f";

export const GRID_COLOR = "#ead9b5";
export const AXIS_STYLE = { fontSize: 12, fill: "#4a5d5f" };

export const TOOLTIP_PROPS = {
  contentStyle: {
    borderRadius: 6,
    border: "1px solid #ead9b5",
    fontSize: 12,
    color: "#24383a",
    fontFamily: "inherit",
  },
  labelStyle: { color: "#16383c", fontWeight: 600 },
  cursor: { fill: "#fdf1d7" },
};
