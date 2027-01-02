"use strict";
module.exports = function distribution({
  $,
  usd,
  colors,
  v81Children,
  storage = () => localStorage,
}) {
  // shared chart format, independent of the ledger and navigation state.
  let v110Format = "treemap";

  function v110ChartFormat() {
    try {
      const stored = storage().getItem("folio-chart-format-v1");
      if (stored === "pie" || stored === "treemap") return stored;
    } catch {}
    return v110Format;
  }
  function v110SetChartFormat(format) {
    if (!["treemap", "pie"].includes(format)) return;
    v110Format = format;
    try {
      storage().setItem("folio-chart-format-v1", format);
    } catch {}
  }
  function v110Arc(start, end) {
    const point = (r, a) => [120 + r * Math.cos(a), 120 + r * Math.sin(a)],
      p = point(112, start),
      q = point(112, end),
      r = point(65, end),
      t = point(65, start),
      span = end - start;
    if (span >= 2 * Math.PI - 1e-10) {
      return "M120 8 A112 112 0 1 1 120 232 A112 112 0 1 1 120 8 Z M120 55 A65 65 0 1 0 120 185 A65 65 0 1 0 120 55 Z";
    }
    const large = span > Math.PI ? 1 : 0;
    return `M${p.join(" ")} A112 112 0 ${large} 1 ${q.join(" ")} L${r.join(" ")} A65 65 0 ${large} 0 ${t.join(" ")} Z`;
  }
  // show actual selected names inside every interactive ring.
  function axis164PieLines(value, limit = 18) {
    const label =
        String(value ?? "")
          .replace(/\s+/g, " ")
          .trim() || "TOTAL",
      chars = Array.from(label);
    if (chars.length <= limit) return [label];
    let cut = chars.slice(0, limit + 1).lastIndexOf(" ");
    if (cut < Math.floor(limit / 2)) cut = limit;
    const first = chars.slice(0, cut).join("").trim(),
      remaining = Array.from(chars.slice(cut).join("").trim());
    return [
      first,
      remaining.length > limit
        ? remaining
            .slice(0, limit - 1)
            .join("")
            .trimEnd() + "…"
        : remaining.join(""),
    ];
  }
  function axis164PieName(row) {
    return row?.a?.name || row?.symbol || row?.name || row?.category || "TOTAL";
  }
  function axis164PieCaption(
    name,
    { x, y, size, width, limit = 18, className, fill },
  ) {
    const full =
        String(name ?? "")
          .replace(/\s+/g, " ")
          .trim() || "TOTAL",
      lines = axis164PieLines(full, limit);
    return $(
      "text",
      {
        x,
        y,
        className,
        fill,
        fontSize: size,
        textAnchor: "middle",
        pointerEvents: "none",
        "aria-label": full,
        "data-pie-center-label": full,
        style: { letterSpacing: 0, fontSize: size },
      },
      $("title", null, full),
      ...lines.map((line, i) =>
        $(
          "tspan",
          {
            key: i,
            x,
            y: y - (lines.length - 1 - i) * (size + 2),
            ...(Array.from(line).length * size * 0.75 > width
              ? { textLength: width, lengthAdjust: "spacingAndGlyphs" }
              : {}),
          },
          line,
        ),
      ),
    );
  }

  // All distribution charts use the device preference. Readouts may include a signed
  // net amount when refunds are excluded from the positive areas of a chart.
  function v110Chart(rows, map, center = "TOTAL") {
    if (v110ChartFormat() !== "pie") return map;
    const total = rows.reduce((sum, r) => sum + Math.abs(r.value), 0),
      children = v81Children(map);
    if (!total || children.length !== rows.length) return map;
    let angle = -Math.PI / 2;
    const slices = rows.map((r, i) => {
      const original = children[i],
        p = original.props || {},
        start = angle;
      angle += (Math.abs(r.value) / total) * 2 * Math.PI;
      const cls = p.className || "",
        attrs = {
          role: "button",
          tabindex: 0,
          "aria-label": p["aria-label"] || p.title || axis164PieName(r),
          "aria-pressed": p["aria-pressed"],
          "data-map-category": p["data-map-category"],
          onClick: p.onClick,
          onKeyDown: (e) => {
            if (!e.repeat && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              p.onClick?.(e);
            }
          },
          className:
            "v110-slice" +
            (cls.includes("v91-dim") ? " v110-dim" : "") +
            (cls.includes("v91-active") ? " v110-active" : ""),
          key: r.key || r.name || r.a?.id || i,
          d: v110Arc(start, angle),
          fill: r.color || p.style?.background || colors[i % colors.length],
          fillRule: "evenodd",
        };
      return $("path", attrs, $("title", null, p.title || p["aria-label"]));
    });
    const selected = rows.find(
      (r, i) => children[i].props?.["aria-pressed"] === true,
    );
    const { name, value, detail } =
      typeof center === "object"
        ? center
        : {
            name: selected ? axis164PieName(selected) : center,
            value: selected ? Math.abs(selected.value) : total,
          };
    return $(
      "div",
      {
        className: "v110-pie",
        role: "group",
        "aria-label": (map.props?.["aria-label"] || "Distribution").replace(
          /treemap/gi,
          "pie chart",
        ),
      },
      $(
        "svg",
        { viewBox: "0 0 240 240", className: "v110-pie-svg" },
        ...slices,
        axis164PieCaption(name, {
          x: 120,
          y: detail ? 104 : 112,
          size: 10,
          width: 108,
          limit: 18,
          className: "v110-pie-caption",
        }),
        $(
          "text",
          {
            x: 120,
            y: detail ? 124 : 132,
            className: "v110-pie-amount",
            textAnchor: "middle",
            pointerEvents: "none",
          },
          usd(value),
        ),
        detail &&
          $(
            "text",
            {
              x: 120,
              y: 141,
              fontSize: 11,
              textAnchor: "middle",
              fill: "var(--muted)",
              pointerEvents: "none",
            },
            detail,
          ),
      ),
    );
  }
  return {
    v110ChartFormat,
    v110SetChartFormat,
    v110Arc,
    axis164PieLines,
    axis164PieName,
    axis164PieCaption,
    v110Chart,
  };
};
