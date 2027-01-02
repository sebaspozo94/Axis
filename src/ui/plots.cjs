"use strict";
module.exports = function createPlots({
  $,
  Axis50Ring,
  Axis79Carousel,
  ValueChart,
  axis101AssetColor,
  axis33SelectHolding,
  axis51BudgetItems,
  axis60BudgetDetail,
  axis80BalanceSlide,
  axis80DistributionDetails,
  axis80Format,
  budgetPct341,
  budgetStatus34,
  button,
  color181,
  colors,
  displayPrice,
  fold,
  grouped29,
  iso,
  ledger,
  lendingView,
  money,
  pct,
  pref181,
  progress,
  sub,
  totals29,
  usd,
  v110Chart,
  v111LiabilityColors,
  v6OwnerMatch,
  v7Line,
  v82Drill,
  validPostingDate,
}) {
  function gainPlot58(key, h, mode, detail, compare = true) {
    const { dates } = h;
    return $(
      "div",
      { className: "chart-frame" },
      $(ValueChart, {
        key,
        values: h[mode],
        dates,
        detail,
        labels: [dates[0], dates[Math.floor(dates.length / 2)], dates.at(-1)],
        dividends65: h.dividends,
        staking65: h.staking,
        withoutDividends:
          compare && mode === "total" ? h.withoutDividends : null,
      }),
    );
  }
  function gainReadout58(
    caption,
    total,
    without,
    format,
    label,
    dividends,
    staking,
  ) {
    const detail =
      label === "payouts"
        ? usd(dividends) + " dividends · " + usd(staking) + " staking"
        : label === "staking"
          ? usd(staking) + " in staking rewards"
          : usd(dividends) + " in dividends";
    const row = (label, value, style) =>
      $(
        "div",
        { className: "gain-row58 " + style },
        $("span", null, label),
        $("strong", { className: color181(value) }, format(value)),
      );
    return $(
      "div",
      { className: "chart-readout gains58" },
      $(
        "div",
        { className: "gain-date58" },
        $("span", null, caption),
        $("span", null, detail),
      ),
      row("With " + label, total, "solid58"),
      row("Without " + label, without, "dashed58"),
    );
  }
  function chartScale(values) {
    let lo = Math.min(...values),
      hi = Math.max(...values);
    if (!Number.isFinite(lo) || !Number.isFinite(hi))
      return { lo: 0, hi: 1, ticks: [0, 0.25, 0.5, 0.75, 1] };
    if (lo === hi) {
      let pad = Math.max(1, Math.abs(lo) * 0.05);
      lo -= pad;
      hi += pad;
    }
    let raw = (hi - lo) / 4,
      pow = Math.pow(10, Math.floor(Math.log10(raw))),
      step = ([1, 2, 2.5, 5, 10].find((x) => x * pow >= raw) || 10) * pow;
    lo = Math.floor(lo / step) * step;
    hi = Math.ceil(hi / step) * step;
    if (hi <= lo) hi = lo + step;
    let ticks = Array.from(
      { length: Math.round((hi - lo) / step) + 1 },
      (_, i) => lo + i * step,
    );
    return { lo, hi, ticks };
  }
  function chart(values, labels, dates, compact = false, currentAmount) {
    return $(
      "div",
      { className: "chart-frame" },
      $(ValueChart, {
        key: JSON.stringify([values.length, labels, values[0], values.at(-1)]),
        values,
        labels,
        dates,
        compact,
        currentAmount,
      }),
    );
  }
  function categoryRing(items, kind) {
    return $(Axis50Ring, {
      items,
      label: "Category distribution",
      summary: kind,
    });
  }
  function barPlot(items, { currency = true, empty = "No data yet." } = {}) {
    let rows = items.filter(
      (x) => Number.isFinite(x.value) && Math.abs(x.value) > 1e-9,
    );
    if (!rows.length) return $("p", { className: "empty" }, empty);
    let max = Math.max(...rows.map((x) => Math.abs(x.value))) || 1;
    return $(
      "div",
      { className: "bars" },
      rows
        .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
        .map((x, i) =>
          $(
            "div",
            { className: "bar-row", key: x.name },
            $(
              "div",
              { className: "bar-head" },
              $("span", { className: "bar-label" }, x.name),
              $(
                "span",
                {
                  className: "bar-value",
                  style: {
                    color: x.value >= 0 ? "var(--positive)" : "var(--danger)",
                  },
                },
                currency ? usd(x.value) : String(x.value),
              ),
            ),
            $(
              "div",
              { className: "bar-track" },
              $("div", {
                className: "bar-fill",
                style: {
                  width: ((Math.abs(x.value) / max) * 100).toFixed(1) + "%",
                  background:
                    x.color ||
                    (x.value >= 0 ? "var(--positive)" : "var(--danger)"),
                },
              }),
            ),
          ),
        ),
    );
  }
  function v86Distribution(s, z, l = lendingView(s, ledger(s, iso()))) {
    l = totals29(s, l);
    const accounts = grouped29(s).filter((a) => v6OwnerMatch(a, z));
    const rows = accounts
      .map((a) => ({ a, value: money(l.balances[a.id] || 0) }))
      .filter((r) => Number.isFinite(r.value) && r.value !== 0);
    const group = (sign) => {
      const items = rows
        .filter((r) => sign * r.value > 0)
        .sort(
          (x, y) =>
            Math.abs(y.value) - Math.abs(x.value) ||
            x.a.name.localeCompare(y.a.name),
        );
      const total = money(items.reduce((sum, r) => sum + r.value, 0));
      return {
        total,
        items: items.map((r, i) => ({
          ...r,
          share: Math.abs(r.value / total) * 100,
          color: colors[i % colors.length],
        })),
      };
    };
    return { positive: group(1), negative: group(-1) };
  }
  function v88Treemap(items) {
    const out = [];
    function split(rows, x, y, w, h) {
      if (!rows.length) return;
      if (rows.length === 1) {
        out.push({ ...rows[0], x, y, w, h });
        return;
      }
      const total = rows.reduce((a, r) => a + Math.abs(r.value), 0);
      let sum = 0,
        best = Infinity,
        k = 1,
        weight = 0;
      for (let i = 1; i < rows.length; i++) {
        sum += Math.abs(rows[i - 1].value);
        const err = Math.abs(total / 2 - sum);
        if (err < best) {
          best = err;
          k = i;
          weight = sum;
        }
      }
      const f = weight / total;
      if (w >= h) {
        split(rows.slice(0, k), x, y, w * f, h);
        split(rows.slice(k), x + w * f, y, w * (1 - f), h);
      } else {
        split(rows.slice(0, k), x, y, w, h * f);
        split(rows.slice(k), x, y + h * f, w, h * (1 - f));
      }
    }
    split(items, 0, 0, 100, 70);
    return out;
  }
  function tileBox22(r, background) {
    // Pick the higher contrast text color for a solid palette tile.
    const channel = (offset) => {
      const v = parseInt(background.slice(offset, offset + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const light =
      0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    return {
      color: light > 0.179 ? "#000" : "#fff",
      left: r.x + "%",
      top: (r.y / 70) * 100 + "%",
      width: r.w + "%",
      height: (r.h / 70) * 100 + "%",
      background,
    };
  }
  function tileLabel22(r, name, share) {
    return (
      r.w >= 15 &&
      r.h >= 10 &&
      $(
        "span",
        { className: "v91-tile-label" },
        $("b", null, name),
        r.w >= 20 && r.h >= 18 && $("small", null, pct(share)),
      )
    );
  }
  function v88DistributionMap(app, group, label) {
    const total = usd(Math.abs(group.total)),
      palette = label === "Assets" ? colors : v111LiabilityColors,
      tiles = v88Treemap(group.items).map((r, i) => ({
        ...r,
        color: palette[i % palette.length],
      })),
      chosen = app.state.dashboardSelected?.[label],
      selected = tiles.find((r) => r.a.id === chosen),
      select = (id) =>
        app.setState((prev) => ({
          dashboardSelected: { ...prev.dashboardSelected, [label]: id },
        })),
      choose = (r) => select(selected?.a.id === r.a.id ? "" : r.a.id),
      cls = (r) =>
        "v91-tile v110-holding-tile" +
        (selected && selected.a.id !== r.a.id ? " v91-dim" : "") +
        (selected?.a.id === r.a.id ? " v91-active" : "");
    const cards = tiles.map((r) => ({ ...r, symbol: r.a.id, label: r.a.name })),
      details = axis80DistributionDetails(app.state.data);
    return $(
      "section",
      { className: "v86-wheel-section", "aria-label": label },
      $(
        "div",
        { className: "v88-map-heading" },
        $("h3", null, label),
        $("b", { className: "v88-map-total" }, total),
      ),
      tiles.length
        ? $(
            "div",
            { className: "v88-map-body" },
            v110Chart(
              tiles,
              $(
                "div",
                {
                  className: "v91-map v110-holdings-map",
                  role: "group",
                  "aria-label": label + " account treemap",
                },
                ...tiles.map((r, i) =>
                  $(
                    "button",
                    {
                      type: "button",
                      className: cls(r),
                      key: r.a.id,
                      "aria-pressed": selected?.a.id === r.a.id,
                      "aria-label":
                        r.a.name + " " + usd(r.value) + " " + pct(r.share),
                      title:
                        r.a.name + " · " + usd(r.value) + " · " + pct(r.share),
                      onClick: () => choose(r),
                      style: tileBox22(r, pref181(i, r.color)),
                    },
                    tileLabel22(r, r.a.name, r.share),
                  ),
                ),
              ),
            ),
            $(Axis79Carousel, {
              key: label + "|" + cards.map((r) => r.symbol).join(","),
              rows: cards,
              selected: selected?.a.id || "",
              onSelect: select,
              region: label + " distribution carousel",
              unit: "account",
              renderCard: (r) => axis80BalanceSlide(app, r, label, details),
            }),
            selected && button("Clear selection", () => select(""), "text"),
          )
        : $("p", { className: "empty" }, "No " + label.toLowerCase() + "."),
    );
  }
  function v86DistributionPanel(app, s, z, l, distribution) {
    const expanded = !!z.dashboardAccountExpanded?.distribution;
    const d = expanded ? distribution || v86Distribution(s, z, l) : null;
    return $(
      "section",
      { className: "card v86-distribution" },
      $(
        "button",
        {
          type: "button",
          className: "account-group-toggle v86-toggle",
          "aria-expanded": expanded,
          "aria-controls": "dashboard-distribution",
          onClick: () =>
            app.setState((prev) => ({
              dashboardAccountExpanded: {
                ...prev.dashboardAccountExpanded,
                distribution: !prev.dashboardAccountExpanded?.distribution,
              },
            })),
        },
        $(
          "span",
          { className: "account-group-chevron", "aria-hidden": true },
          expanded ? "⌄" : "›",
        ),
        $("b", null, "Distribution"),
      ),
      $(
        "div",
        { id: "dashboard-distribution", hidden: !expanded },
        d &&
          $(
            "div",
            { className: "stack v86-content" },
            v88DistributionMap(app, d.positive, "Assets"),
            v88DistributionMap(app, d.negative, "Liabilities"),
            $(
              "p",
              { className: "fine" },
              "All nonzero account balances for the selected owner. Liabilities are shown as amounts owed; individual account balances retain their signs. Transfer clearing is not an account.",
            ),
          ),
      ),
    );
  }
  function axis30PlotLabel(v, format) {
    if (format === usd && Math.abs(v) >= 1000000)
      return axis80Format({
        style: "currency",
        currency: "USD",
        notation: "compact",
        maximumFractionDigits: 2,
      }).format(v);
    return format(v);
  }
  function axis25BarChart(rows, { label = "Comparison", format = usd } = {}) {
    const W = 360,
      L = 4,
      R = 104,
      top = 6,
      step = 54,
      H = top + rows.length * step + 18,
      values = rows.flatMap((r) => r.values).filter(Number.isFinite),
      lo = Math.min(0, ...values),
      hi = Math.max(0, ...values),
      x = (v) => L + ((W - L - R) * (v - lo)) / (hi - lo || 1),
      zero = x(0),
      palette = ["var(--accent)", "var(--muted)"];
    if (!rows.length || !values.length) return null;
    return $(
      "svg",
      {
        viewBox: "0 0 " + W + " " + H,
        role: "img",
        "aria-label": label,
        style: {
          display: "block",
          width: "100%",
          height: "auto",
          maxWidth: "660px",
          margin: "auto",
        },
      },
      ...rows.map((r, i) =>
        $(
          "g",
          { key: i },
          $(
            "title",
            null,
            r.label +
              " · " +
              r.values.filter(Number.isFinite).map(format).join(" / "),
          ),
          $(
            "text",
            {
              x: L,
              y: top + i * step + 12,
              fontSize: 11,
              fontWeight: 600,
              fill: "currentColor",
            },
            r.label.length > 42 ? r.label.slice(0, 41) + "…" : r.label,
          ),
          $("line", {
            x1: zero,
            x2: zero,
            y1: top + i * step + 17,
            y2: top + i * step + 49,
            stroke: "var(--chart-grid)",
          }),
          ...r.values.map((v, j) =>
            Number.isFinite(v)
              ? $(
                  "g",
                  { key: j },
                  $(
                    "rect",
                    {
                      x: Math.min(zero, x(v)),
                      y: top + i * step + 19 + j * 15,
                      width: Math.abs(x(v) - zero),
                      height: 11,
                      rx: 2,
                      fill: r.colors?.[j] || palette[j % 2],
                    },
                    $("title", null, r.label + " · " + format(v)),
                  ),
                  $(
                    "text",
                    {
                      x: W - 3,
                      y: top + i * step + 28 + j * 15,
                      textAnchor: "end",
                      fontSize: 11,
                      fill: "currentColor",
                    },
                    axis30PlotLabel(v, format),
                  ),
                )
              : null,
          ),
        ),
      ),
      $(
        "text",
        { x: L, y: H - 3, fontSize: "var(--axis-plot-label, 12px)", fill: "var(--muted)" },
        axis30PlotLabel(lo, format),
      ),
      $(
        "text",
        {
          x: W - R,
          y: H - 3,
          textAnchor: "end",
          fontSize: "var(--axis-plot-label, 12px)",
          fill: "var(--muted)",
        },
        axis30PlotLabel(hi, format),
      ),
    );
  }
  function axis25Lines(series, labels, label, format = usd) {
    const W = 360,
      H = 195,
      L = 80,
      R = W - 12,
      T = 12,
      B = H - 28,
      values = series.flatMap((s) => s.values).filter(Number.isFinite),
      rawLo = Math.min(0, ...values),
      rawHi = Math.max(0, ...values),
      lo = rawLo === rawHi ? rawLo - 1 : rawLo,
      hi = rawLo === rawHi ? rawHi + 1 : rawHi,
      dates = labels.every(validPostingDate)
        ? labels.map((d) => Date.parse(d))
        : null,
      duration = dates ? dates.at(-1) - dates[0] : 0,
      x = (i) =>
        L +
        (R - L) *
          (duration > 0
            ? (dates[i] - dates[0]) / duration
            : i / Math.max(1, labels.length - 1)),
      y = (v) => B - ((B - T) * (v - lo)) / (hi - lo);
    if (!labels.length || !values.length) return null;
    return $(
      "div",
      { className: "stack" },
      $(
        "svg",
        {
          viewBox: "0 0 360 195",
          role: "img",
          "aria-label": label,
          style: {
            display: "block",
            width: "100%",
            height: "auto",
            maxWidth: "660px",
            margin: "auto",
          },
        },
        ...[lo, (lo + hi) / 2, hi, 0]
          .filter((v, i, a) => a.indexOf(v) === i)
          .map((v, i) =>
            $(
              "g",
              { key: i },
              $("line", {
                x1: L,
                x2: R,
                y1: y(v),
                y2: y(v),
                stroke: "var(--chart-grid)",
              }),
              $(
                "text",
                {
                  x: L - 5,
                  y: y(v) + 3,
                  textAnchor: "end",
                  fontSize: "var(--axis-plot-label, 12px)",
                  fill: "var(--muted)",
                },
                axis30PlotLabel(v, format),
              ),
            ),
          ),
        ...series.map((s) =>
          $(
            "g",
            { key: s.label },
            ...s.values
              .slice(1)
              .map((v, i) =>
                Number.isFinite(v) && Number.isFinite(s.values[i])
                  ? $("line", {
                      key: i,
                      x1: x(i),
                      x2: x(i + 1),
                      y1: y(s.values[i]),
                      y2: y(v),
                      stroke: s.color,
                      strokeWidth: "var(--axis-plot-secondary, 2)",
                      strokeDasharray: s.dash || undefined,
                    })
                  : null,
              ),
            ...s.values.map((v, i) =>
              Number.isFinite(v) && (i === 0 || i === s.values.length - 1)
                ? $(
                    "circle",
                    { key: i, cx: x(i), cy: y(v), r: 3, fill: s.color },
                    $(
                      "title",
                      null,
                      s.label + " · " + labels[i] + ": " + format(v),
                    ),
                  )
                : null,
            ),
          ),
        ),
        $(
          "text",
          { x: L, y: H - 7, fontSize: "var(--axis-plot-label, 12px)", fill: "var(--muted)" },
          labels[0],
        ),
        $(
          "text",
          {
            x: R,
            y: H - 7,
            textAnchor: "end",
            fontSize: "var(--axis-plot-label, 12px)",
            fill: "var(--muted)",
          },
          labels.at(-1),
        ),
      ),
      $(
        "div",
        { className: "page-actions" },
        ...series.map((s) =>
          $(
            "small",
            { key: s.label, style: { color: s.color } },
            "● " + s.label,
          ),
        ),
      ),
      fold(
        "Chart values",
        ...series.map((s) =>
          $(
            "div",
            { key: s.label },
            $("b", null, s.label),
            v7Line(
              labels[0],
              Number.isFinite(s.values[0])
                ? format(s.values[0])
                : "Unavailable",
            ),
            v7Line(
              labels.at(-1),
              Number.isFinite(s.values.at(-1))
                ? format(s.values.at(-1))
                : "Unavailable",
            ),
          ),
        ),
      ),
    );
  }
  function axis32Legend(
    app,
    a,
    x,
    selected = "",
    pick = (symbol) => axis33SelectHolding(app, a, symbol),
  ) {
    const sum = x.holdings.reduce((n, h) => n + Math.max(0, h.value), 0);
    return $(
      "div",
      {
        className: "axis32-legend",
        role: "group",
        "aria-label": "Compact holdings legend",
      },
      ...x.holdings.map((h) =>
        $(
          "button",
          {
            type: "button",
            key: h.symbol,
            className:
              "axis32-legend-row" +
              (selected === h.symbol
                ? " axis33-selected"
                : selected
                  ? " axis33-dim"
                  : ""),
            "aria-pressed": selected === h.symbol,
            onClick: () => pick(h.symbol),
            "aria-label":
              "Select asset " +
              h.symbol +
              " " +
              (sum && h.value > 0 ? pct((h.value / sum) * 100) : "0%"),
          },
          $("i", {
            "aria-hidden": true,
            style: { background: axis101AssetColor(h.symbol) },
          }),
          $("span", null, h.symbol),
          $("b", null, sum && h.value > 0 ? pct((h.value / sum) * 100) : "0%"),
        ),
      ),
    );
  }
  function axis32Spark(row) {
    const data = row.spark;
    if (data.length < 2)
      return $(
        "p",
        { className: "fine axis32-spark-empty" },
        "Not enough recorded prices for a 30-day trend.",
      );
    const values = data.map((p) => p.price),
      lo = Math.min(...values),
      hi = Math.max(...values),
      span = Date.parse(data.at(-1).observed) - Date.parse(data[0].observed),
      x = (p, i) =>
        5 +
        290 *
          (span > 0
            ? (Date.parse(p.observed) - Date.parse(data[0].observed)) / span
            : i / (data.length - 1)),
      y = (p) => (hi === lo ? 25 : 45 - (40 * (p.price - lo)) / (hi - lo)),
      color = values.at(-1) >= values[0] ? "var(--positive)" : "var(--danger)";
    return $(
      "div",
      { className: "axis32-spark" },
      $(
        "div",
        { className: "axis32-spark-label" },
        $("small", null, "Recorded unit price · 30D"),
        $("b", null, displayPrice(values.at(-1))),
      ),
      $(
        "svg",
        {
          viewBox: "0 0 300 50",
          role: "img",
          "aria-label": row.symbol + " recorded unit price trend",
          style: { width: "100%", height: "auto" },
        },
        $("polyline", {
          points: data.map((p, i) => x(p, i) + "," + y(p)).join(" "),
          fill: "none",
          stroke: color,
          strokeWidth: "var(--axis-plot-secondary, 2)",
          strokeLinejoin: "round",
          strokeLinecap: "round",
        }),
      ),
      $(
        "div",
        { className: "axis32-spark-label" },
        $("small", null, data[0].observed),
        $("small", null, data.at(-1).observed),
      ),
    );
  }
  function axis47Legend(items) {
    return $(
      "div",
      { className: "axis47-legend", "aria-label": "Chart legend" },
      ...items.map(([color, label]) =>
        $(
          "span",
          { key: label },
          $("i", { style: { background: color }, "aria-hidden": true }),
          label,
        ),
      ),
    );
  }
  function categoryPlot592(positive, sum, net, label, sel, choose) {
    const readout = {
      name: sel?.name || "TOTAL",
      value: sel ? sel.value : net,
      detail: !sel
        ? ""
        : sel.value > 0
          ? pct((sel.value / sum) * 100)
          : sel.value < 0
            ? "Net refund"
            : "No net spending",
    };
    const tiles = v88Treemap(positive);
    const map = $(
      "div",
      {
        className: "v91-map v110-holdings-map",
        role: "group",
        "aria-label": label + " treemap",
      },
      ...tiles.map((x) => {
        const selected = sel?.name === x.name,
          share = (x.value / sum) * 100;
        return $(
          "button",
          {
            type: "button",
            key: x.name,
            className:
              "v91-tile v110-holding-tile" +
              (selected ? " v91-active" : sel?.value > 0 ? " v91-dim" : ""),
            "aria-label": "Select " + x.name,
            "aria-pressed": selected,
            title: x.name + " · " + usd(x.value) + " · " + pct(share),
            onClick: () => choose(x),
            style: tileBox22(x, x.color),
          },
          tileLabel22(x, x.name, share),
        );
      }),
    );
    const plot = tiles.length ? v110Chart(tiles, map, readout) : null;
    return $(
      "div",
      { className: "category-plot592" },
      (!plot || plot === map) &&
        $(
          "div",
          { className: "category-value592", "aria-live": "polite" },
          $("b", null, readout.name),
          $("strong", null, usd(readout.value)),
          readout.detail && $("small", null, readout.detail),
        ),
      plot ||
        $(
          "small",
          { className: "fine" },
          "No positive category amounts to plot.",
        ),
    );
  }
  function axis51BudgetRing(app, s, groups, b, range) {
    const items = axis51BudgetItems(s, groups, b),
      detail = (x) => {
        const limit = b.budgets.find((l) => l.category === x.name),
          remaining = x.limit === null ? null : money(x.limit - x.value);
        return $(
          "div",
          { className: "axis51-budget-detail" },
          $(
            "div",
            { className: "axis32-asset-head" },
            $(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  minWidth: 0,
                },
              },
              $("i", {
                "aria-hidden": true,
                style: {
                  background: x.color,
                  width: 12,
                  height: 12,
                  borderRadius: 4,
                  flexShrink: 0,
                },
              }),
              $("h3", null, x.name),
            ),
            x.limit > 0 &&
              $(
                "span",
                {
                  className:
                    "axis32-asset-weight" +
                    (x.value > x.limit
                      ? " negative"
                      : budgetStatus34({ spent: x.value, limit: x.limit }) ===
                          "near"
                        ? " warning"
                        : ""),
                },
                budgetPct341(x.value, x.limit),
              ),
          ),
          $(
            "div",
            { className: "axis32-current" },
            $(
              "small",
              null,
              "Net spending / " +
                (b.multiplier === 1 ? "monthly" : "period") +
                " limit",
            ),
            $(
              "strong",
              null,
              usd(x.value) +
                (x.limit === null ? " · No limit set" : " / " + usd(x.limit)),
            ),
          ),
          remaining !== null &&
            v7Line(
              remaining < 0 ? "Over limit" : "Remaining",
              usd(Math.abs(remaining)),
            ),
          x.limit > 0 &&
            progress(
              Math.max(0, x.value),
              x.limit,
              x.value > x.limit
                ? "var(--danger)"
                : budgetStatus34({ spent: x.value, limit: x.limit }) === "near"
                  ? "var(--warning)"
                  : x.color,
            ),
          x.recovered > 0 && v7Line("Reimbursements", usd(x.recovered)),
          axis60BudgetDetail(s, app.state, x, b),
          $(
            "div",
            { className: "page-actions" },
            button(
              "View transactions",
              () => v82Drill(app, "expense", range, x.name),
              "text",
              { "aria-label": "View " + x.name + " transactions" },
            ),
            button(
              limit ? "Edit monthly limit" : "Set monthly limit",
              () => app.open("budgets", limit || { category: x.name }),
              "text",
            ),
          ),
          x.rows.length > 0 &&
            fold(
              "Subcategories",
              ...x.rows.map((r) =>
                $(
                  "div",
                  { key: r.key, className: "cash-row" },
                  $("span", null, r.name),
                  $("b", null, usd(r.value)),
                ),
              ),
            ),
        );
      };
    return $(
      "div",
      { className: "stack" },
      $(Axis50Ring, {
        key: JSON.stringify([range.activityOwner, b.from, b.to, b.multiplier]),
        items,
        label: "Budget spending categories",
        budget: true,
        renderSelected: detail,
      }),
      $(
        "small",
        { className: "fine" },
        "Swipe categories in descending budget utilization. Tap the chart to jump to a category. The total button restores the full chart. Categories without positive spending remain available in the carousel.",
      ),
    );
  }
  function chart181(rows, label) {
    const all = rows.flatMap((x) => x.values).filter(Number.isFinite);
    if (all.length < 2) return sub("More history is needed for a trend.");
    const lo = Math.min(...all),
      hi = Math.max(...all),
      y = (v) => (hi === lo ? 50 : 92 - (84 * (v - lo)) / (hi - lo));
    return $(
      "svg",
      {
        viewBox: "0 0 320 100",
        role: "img",
        "aria-label": label,
        className: "curve181",
      },
      ...[8, 50, 92].map((v) =>
        $("path", {
          key: v,
          d: "M5 " + v + " H315",
          stroke: "var(--line)",
          strokeDasharray: "4 3",
        }),
      ),
      ...rows.map((r, i) => {
        const times = r.dates?.map(Date.parse),
          span = times?.at(-1) - times?.[0],
          p = r.values.map((v, j) => [
            5 +
              310 *
                (span > 0
                  ? (times[j] - times[0]) / span
                  : j / Math.max(1, r.values.length - 1)),
            y(v),
          ]),
          c = r.color || "var(--accent)";
        return $(
          "g",
          { key: "series" + i },
          $(
            "title",
            null,
            r.label + " · " + usd(r.values[0]) + " → " + usd(r.values.at(-1)),
          ),
          rows.length === 1 &&
            $("polygon", {
              points:
                "5,100 " + p.map((v) => v.join(",")).join(" ") + " 315,100",
              fill: c,
              opacity: 0.12,
            }),
          $("polyline", {
            points: p.map((v) => v.join(",")).join(" "),
            stroke: c,
            strokeWidth: 2.6,
            strokeLinejoin: "round",
            fill: "none",
          }),
          $("circle", { cx: p.at(-1)[0], cy: p.at(-1)[1], r: 4, fill: c }),
        );
      }),
    );
  }
  return {
    gainPlot58,
    gainReadout58,
    chartScale,
    chart,
    categoryRing,
    barPlot,
    v86Distribution,
    v88Treemap,
    tileBox22,
    tileLabel22,
    v88DistributionMap,
    v86DistributionPanel,
    axis25BarChart,
    axis25Lines,
    axis32Legend,
    axis32Spark,
    axis47Legend,
    categoryPlot592,
    axis51BudgetRing,
    chart181,
  };
};
