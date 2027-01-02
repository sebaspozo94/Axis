"use strict";
module.exports = function createCharts({
  $,
  R,
  UX,
  axis32AssetSlide,
  axis47ExpenseSlide,
  axisMoney,
  budgetPct341,
  button,
  categoryPlot592,
  chartDate,
  chartScale,
  displayPrice,
  gainReadout58,
  money,
  pct,
  productSymbol40,
  rate341,
  swipe22,
  usd,
  v6Sign,
}) {
  class ValueChart extends R.Component {
    constructor(p) {
      super(p);
      this.state = { index: null };
    }
    remember52 = (node) => {
      if (!node) return;
      node.read52 = () => this.props.dates?.[this.state.index] || null;
      node.restore52 = (date) => {
        const index = date ? this.props.dates?.indexOf(date) : -1;
        if (index >= 0) this.setState({ index });
      };
    };
    render() {
      const {
        values,
        labels,
        dates,
        priceMode,
        withoutDividends,
        color = "var(--accent)",
      } = this.props;
      const W = 360,
        H = this.props.compact ? 108 : this.props.currentAmount ? 172 : 195,
        L = 63,
        T = 13,
        B = H - 30,
        RX = W - 11;
      const {
        percent65,
        dividends65,
        staking65,
        benchmark65,
        benchmarkName65,
      } = this.props;
      const payouts = staking65?.some(Boolean)
        ? dividends65?.some(Boolean)
          ? "payouts"
          : "staking"
        : "dividends";
      const format = percent65 ? (v) => rate341(v, true) : v6Sign,
        axis = percent65 ? (v) => Number(v.toFixed(3)) + "%" : axisMoney;
      const scale = chartScale(
        values.concat(
          withoutDividends || [],
          benchmark65?.filter(Number.isFinite) || [],
        ),
      );
      const y = (v) => B - ((B - T) * (v - scale.lo)) / (scale.hi - scale.lo),
        x = (i) => L + ((RX - L) * i) / Math.max(1, values.length - 1);
      const points = (series) => series.map((v, i) => [x(i), y(v)]);
      const pathFor = (coords) =>
        coords
          .map(
            (p, i) => `${i ? "L" : "M"}${p[0].toFixed(2)},${p[1].toFixed(2)}`,
          )
          .join(" ");
      const pts = points(values),
        path = pathFor(pts),
        dashed = withoutDividends && points(withoutDividends);
      const idx = Math.max(
          0,
          Math.min(values.length - 1, this.state.index ?? values.length - 1),
        ),
        p = pts[idx],
        select = (e) => {
          let rect = e.currentTarget.getBoundingClientRect(),
            client = e.clientX ?? e.touches?.[0]?.clientX;
          if (client == null || !rect.width) return;
          let xv = ((client - rect.left) / rect.width) * W;
          this.setState({
            index: Math.max(
              0,
              Math.min(
                values.length - 1,
                Math.round(
                  ((xv - L) / (RX - L)) * Math.max(1, values.length - 1),
                ),
              ),
            ),
          });
        },
        dateAt = (i) =>
          dates?.[i] ||
          labels?.[
            Math.round(
              (i / Math.max(1, values.length - 1)) *
                Math.max(0, labels.length - 1),
            )
          ] ||
          "",
        short = (v) =>
          /^\d{4}-\d{2}-\d{2}$/.test(String(v))
            ? new Intl.DateTimeFormat("en-US", {
                month: "short",
                ...(dates &&
                dates.length <= 92 &&
                Date.parse(dates.at(-1)) - Date.parse(dates[0]) <= 92 * 86400000
                  ? { day: "numeric" }
                  : { year: "2-digit" }),
                timeZone: "UTC",
              }).format(new Date(v + "T00:00:00Z"))
            : v;
      const date = dateAt(idx),
        caption = /^\d{4}-\d{2}-\d{2}$/.test(date)
          ? chartDate.format(new Date(date + "T00:00:00Z"))
          : date;
      const amount = percent65
        ? format(values[idx])
        : priceMode
          ? displayPrice(values[idx])
          : usd(values[idx]);
      const benchValue =
        benchmark65 &&
        (benchmark65[idx] == null ? "—" : format(benchmark65[idx]));
      const reading =
        (dashed
          ? "With " +
            payouts +
            " " +
            amount +
            " · Without " +
            payouts +
            " " +
            format(withoutDividends[idx])
          : amount) +
        (benchmark65 ? " · " + benchmarkName65 + " " + benchValue : "");
      const chartLabel = dashed
        ? "Gain / loss, solid with " +
          payouts +
          " and dashed without " +
          payouts
        : this.props.comparisonName65
          ? this.props.comparisonName65 +
            " versus " +
            benchmarkName65 +
            " in percent"
          : "Value chart";
      return $(
        "div",
        { className: "chart", "data-memory52": "chart", ref: this.remember52 },
        dashed
          ? gainReadout58(
              caption,
              values[idx],
              withoutDividends[idx],
              format,
              payouts,
              dividends65[idx],
              staking65[idx],
            )
          : $(
              "div",
              { className: "chart-readout" },
              $("span", null, caption),
              idx === values.length - 1 && this.props.currentAmount === amount
                ? null
                : $("b", null, amount),
            ),
        benchmark65 &&
          $(
            "div",
            { className: "bench65" },
            benchmarkName65 + " · " + benchValue,
          ),
        this.props.detail?.(idx),
        $(
          "svg",
          {
            viewBox: `0 0 ${W} ${H}`,
            role: "img",
            "aria-label": `${chartLabel}, ${axis(scale.lo)} to ${axis(scale.hi)}. Use the slider to inspect dates.`,
            onClick: select,
            onMouseMove: (e) => {
              if (e.buttons === 1) select(e);
            },
            onTouchStart: select,
            onTouchMove: select,
            style: { touchAction: "pan-y pinch-zoom" },
          },
          scale.ticks
            .filter(
              (_, i, a) =>
                !this.props.compact ||
                !i ||
                i === a.length - 1 ||
                (i === Math.floor(a.length / 2) && a.length > 3),
            )
            .map((v) =>
              $(
                "g",
                { key: "tick-" + v },
                $("line", {
                  x1: L,
                  y1: y(v),
                  x2: RX,
                  y2: y(v),
                  stroke: "var(--chart-grid)",
                  strokeWidth: 0.6,
                  strokeDasharray: "3 4",
                }),
                $(
                  "text",
                  {
                    x: L - 7,
                    y: y(v) + 3.5,
                    textAnchor: "end",
                    fill: "var(--muted)",
                    fontSize: "var(--axis-plot-label, 12px)",
                  },
                  priceMode && Math.abs(v) < 0.01 ? displayPrice(v) : axis(v),
                ),
              ),
            ),
          !dashed &&
            $("path", {
              d: path + ` L${pts.at(-1)[0]},${B} L${pts[0][0]},${B} Z`,
              fill: color,
              fillOpacity: 0.09,
            }),
          $("path", {
            d: path,
            fill: "none",
            stroke: color,
            strokeWidth: "var(--axis-plot-width, 2.2)",
            strokeLinejoin: "round",
            strokeLinecap: "round",
          }),
          benchmark65 &&
            $("path", {
              d: benchmark65
                .map((v, i) =>
                  v == null
                    ? ""
                    : (i && benchmark65[i - 1] != null ? "L" : "M") +
                      x(i).toFixed(2) +
                      "," +
                      y(v).toFixed(2),
                )
                .join(" "),
              fill: "none",
              stroke: "var(--warning)",
              strokeWidth: "var(--axis-plot-secondary, 2)",
              strokeDasharray: "1 4",
              strokeLinecap: "round",
            }),
          benchmark65 &&
            benchmark65.map(
              (v, i) =>
                v != null &&
                (i === idx ||
                  (benchmark65[i - 1] == null && benchmark65[i + 1] == null)) &&
                $("circle", {
                  key: "bench" + i,
                  cx: x(i),
                  cy: y(v),
                  r: 3,
                  fill: "var(--warning)",
                }),
            ),
          dashed &&
            $("path", {
              d: pathFor(dashed),
              fill: "none",
              stroke: "var(--muted)",
              strokeWidth: "var(--axis-plot-secondary, 2)",
              strokeDasharray: "6 4",
              strokeLinejoin: "round",
            }),
          $("line", {
            x1: p[0],
            x2: p[0],
            y1: T,
            y2: B,
            stroke: "var(--chart-marker)",
            strokeDasharray: "3 3",
            strokeWidth: 0.8,
          }),
          dashed &&
            $("circle", {
              cx: p[0],
              cy: dashed[idx][1],
              r: 3.5,
              fill: "var(--surface)",
              stroke: "var(--muted)",
              strokeWidth: 1.7,
            }),
          $("circle", {
            cx: p[0],
            cy: p[1],
            r: 3.5,
            fill: color,
            stroke: "var(--chart-marker)",
            strokeWidth: 1,
          }),
          [0, Math.floor((values.length - 1) / 2), values.length - 1]
            .filter((v, i, a) => a.indexOf(v) === i)
            .map((v, i, a) =>
              $(
                "text",
                {
                  key: "date-" + v,
                  x: x(v),
                  y: H - 9,
                  fill: "var(--muted)",
                  fontSize: "var(--axis-plot-label, 12px)",
                  textAnchor:
                    i === 0 ? "start" : i === a.length - 1 ? "end" : "middle",
                },
                short(dateAt(v)),
              ),
            ),
        ),
        $("input", {
          type: "range",
          min: 0,
          max: Math.max(0, values.length - 1),
          step: 1,
          value: idx,
          "aria-label": "Inspect chart date",
          "aria-valuetext": caption + " · " + reading,
          onChange: (e) => this.setState({ index: Number(e.target.value) }),
          className: "chart-scrubber",
        }),
        this.props.onInspect &&
          button(
            "View " + dateAt(idx) + " transactions",
            () => this.props.onInspect(idx),
            "text",
          ),
      );
    }
  }
  class Axis32Carousel extends R.Component {
    constructor(p) {
      super(p);
      this.state = { index: 0 };
      this.gesture = swipe22((n) => this.choose(this.state.index + n));
    }
    cards() {
      return this.props.rows || this.props.items;
    }
    keyOf(x) {
      return x.symbol || x.name;
    }
    current() {
      return Math.max(0, Math.min(this.state.index, this.cards().length - 1));
    }
    setTrack = (t) => {
      this.track = t;
      if (!t) return;
      t.read52 = () => {
        const i = this.current(),
          row = this.cards()[i];
        return {
          name: row && (row.id || this.keyOf(row) || row.label),
          index: i,
          selection: this.props.selected,
        };
      };
      t.restore52 = (saved) => {
        const rows = this.cards();
        const i = saved.name
          ? rows.findIndex(
              (row) => (row.id || this.keyOf(row) || row.label) === saved.name,
            )
          : saved.index;
        if (i < 0 || i >= rows.length) return;
        // The budget chart owns its selection. The other linked selections use route state.
        if (this.props.select && saved.selection !== undefined)
          this.props.select(saved.selection);
        this.setState({ index: i }, () => this.align());
      };
    };
    componentDidMount() {
      this.sync();
      if (this.track && typeof ResizeObserver !== "undefined") {
        this.observer = new ResizeObserver(() => this.align());
        this.observer.observe(this.track);
      }
    }
    componentWillUnmount() {
      this.observer?.disconnect();
    }
    componentDidUpdate(prev) {
      if (
        prev.selected !== this.props.selected ||
        this.current() !== this.state.index
      )
        this.sync();
      else this.align();
    }
    sync() {
      const key = this.props.selected,
        i = key ? this.cards().findIndex((x) => this.keyOf(x) === key) : -1;
      const next = i < 0 ? this.current() : i;
      if (next !== this.state.index) this.setState({ index: next });
      else this.align();
    }
    align() {
      const t = this.track,
        c = t?.children[this.current()];
      if (!c || c.hidden) return;
      const x = c.offsetLeft - t.children[0].offsetLeft;
      if (Math.abs(t.scrollLeft - x) > 1) t.scrollLeft = x;
    }
    choose(i) {
      const rows = this.cards(),
        n = rows.length;
      if (!n) return;
      const index = UX.wrap(i, n);
      if (index === this.state.index) {
        this.align();
        return;
      }
      this.setState({ index }, () => {
        const card = this.track?.children[index];
        if (
          card?.animate &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          card.animate([{ opacity: 0.65 }, { opacity: 1 }], {
            duration: 150,
            easing: "ease-out",
          });
      });
      (this.props.onSelect || this.props.select)?.(this.keyOf(rows[index]));
    }
    scroll() {
      const t = this.track;
      if (!t || !t.children[1]) return;
      const step = t.children[1].offsetLeft - t.children[0].offsetLeft;
      if (step > 0)
        this.choose(
          Math.min(
            t.children.length - 1,
            Math.max(0, Math.round(t.scrollLeft / step)),
          ),
        );
    }
    deck(region, unit, renderCard, after) {
      const rows = this.cards(),
        n = rows.length,
        i = this.current();
      if (!n) return null;
      const label =
        unit === "expense"
          ? ""
          : rows[i].label ||
            (productSymbol40(rows[i].symbol) ? rows[i].name : rows[i].symbol) ||
            rows[i].name;
      return $(
        "div",
        {
          className: "axis32-carousel carousel181",
          role: "region",
          "aria-roledescription": "carousel",
          "aria-label": region,
        },
        $(
          "div",
          {
            className: "axis32-track",
            role: "group",
            "data-memory52": "cards",
            ref: this.setTrack,
            ...this.gesture,
            onScroll: () => this.scroll(),
            tabIndex: 0,
            "aria-label": "Swipe through " + unit + " cards",
            "aria-keyshortcuts": "ArrowLeft ArrowRight Home End",
            onKeyDown: (e) => {
              if (
                e.target === e.currentTarget &&
                ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
              ) {
                e.preventDefault();
                this.choose(
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? n - 1
                      : i + (e.key === "ArrowRight" ? 1 : -1),
                );
              }
            },
          },
          ...rows.map((row, index) => {
            const slide = renderCard(row, index, i);
            // Retain native scroll positions while sizing the track to its visible card.
            if (!R.isValidElement?.(slide) || typeof slide.type !== "string")
              return slide;
            return R.cloneElement(slide, {
              "aria-roledescription": "slide",
              "data-position52": index + 1,
              ...(index === i
                ? {}
                : { "data-offscreen": "true", inert: "", "aria-hidden": true }),
            });
          }),
        ),
        n > 1 &&
          $(
            "div",
            { className: "axis32-carousel-nav" },
            button("‹", () => this.choose(i - 1), "secondary", {
              "aria-label": "Previous " + unit,
              disabled: n < 2,
            }),
            $(
              "div",
              { className: "position52" },
              $(
                "span",
                { "aria-live": "polite", "aria-atomic": true },
                i +
                  1 +
                  " / " +
                  n +
                  (label && unit !== "asset" ? " · " + label : ""),
              ),
              n > 1 &&
                n <= 10 &&
                $(
                  "div",
                  { className: "dots52", "aria-hidden": true },
                  rows.map((_, j) =>
                    $("i", { key: j, className: j === i ? "current" : "" }),
                  ),
                ),
            ),
            button("›", () => this.choose(i + 1), "secondary", {
              "aria-label": "Next " + unit,
              disabled: n < 2,
            }),
          ),
        after,
      );
    }
    render() {
      return this.deck("Asset performance carousel", "asset", (h) =>
        axis32AssetSlide(h, this.props.app, this.props.account),
      );
    }
  }
  class Axis61BudgetCarousel extends Axis32Carousel {
    render() {
      const { selected, select, renderSelected } = this.props;
      return this.deck(
        "Budget category carousel",
        "budget category",
        (x) =>
          $(
            "article",
            {
              key: x.name,
              className: "axis32-slide",
              "aria-label": x.name + " budget summary",
            },
            renderSelected(x),
          ),
        button("Show total spending", () => select(""), "text", {
          disabled: !selected,
        }),
      );
    }
  }
  class Axis50Ring extends R.Component {
    constructor(p) {
      super(p);
      this.state = { selected: p.budget ? p.items[0]?.name || "" : "" };
    }
    render() {
      const {
        items,
        onInspect,
        onSelect,
        renderSelected,
        label = "Category distribution",
        budget = false,
        summary,
      } = this.props;
      const positive = items.filter((x) => x.value > 0),
        sum = positive.reduce((v, x) => v + x.value, 0),
        net = money(items.reduce((v, x) => v + x.value, 0));
      const sel = items.find(
        (x) => x.name === (this.props.selected ?? this.state.selected),
      );
      const choose = (x) => {
        const next = sel?.name === x.name ? "" : x.name;
        this.setState({ selected: next });
        if (onSelect) onSelect(next);
      };
      return $(
        "div",
        { className: "axis47-spending axis50-ring" },
        categoryPlot592(positive, sum, net, label, sel, choose),
        summary &&
          $(
            "div",
            { className: "category-ring-label" },
            $(
              "span",
              { className: "muted" },
              summary === "income" ? "TOTAL INCOME" : "NET SPENDING",
            ),
            $("strong", null, usd(net)),
            $(
              "small",
              { className: "muted" },
              items.filter((x) => Math.abs(x.value) > 1e-9).length +
                " active categories",
            ),
            sum - net > 0.005 &&
              $(
                "small",
                { className: "muted" },
                "Only positive amounts appear in the chart.",
              ),
          ),
        budget &&
          items.length > 0 &&
          $(Axis61BudgetCarousel, {
            items,
            selected: sel?.name || "",
            select: (name) => this.setState({ selected: name }),
            renderSelected,
          }),
        !budget &&
          !summary &&
          $(
            "div",
            {
              className: "axis47-spending-legend",
              "aria-label": label + " legend",
            },
            ...items.map((x) =>
              $(
                "button",
                {
                  type: "button",
                  key: x.name,
                  className:
                    "axis47-spending-row" +
                    (sel?.name === x.name ? " axis50-selected" : ""),
                  onClick: () => choose(x),
                  "aria-pressed": sel?.name === x.name,
                  "aria-label": "Inspect " + x.name + " " + usd(x.value),
                },
                $("i", { style: { background: x.color }, "aria-hidden": true }),
                $(
                  "span",
                  null,
                  $("b", null, x.name),
                  $(
                    "small",
                    {
                      className: budget && x.value < 0 ? "positive" : undefined,
                    },
                    usd(x.value) +
                      (budget
                        ? " / " +
                          (x.limit === null ? "No limit set" : usd(x.limit))
                        : ""),
                  ),
                ),
                $(
                  "strong",
                  null,
                  budget
                    ? x.limit > 0
                      ? budgetPct341(x.value, x.limit)
                      : "—"
                    : x.value > 0
                      ? pct((x.value / sum) * 100)
                      : "—",
                ),
                $(
                  "span",
                  { "aria-hidden": true },
                  sel?.name === x.name ? "✓" : "",
                ),
              ),
            ),
          ),
        sel &&
          !summary &&
          !(budget && renderSelected) &&
          (renderSelected
            ? renderSelected(sel)
            : $(
                "div",
                { className: "axis50-readout", "aria-live": "polite" },
                $("b", null, sel.name),
                onInspect &&
                  button("View transactions", () => onInspect(sel), "text", {
                    "aria-label": "View " + sel.name + " transactions",
                  }),
              )),
      );
    }
  }
  class Axis47ExpenseCarousel extends Axis32Carousel {
    render() {
      return this.deck("Unusual expense carousel", "expense", (x) =>
        axis47ExpenseSlide(x, this.props.app),
      );
    }
  }
  class Axis79Carousel extends Axis32Carousel {
    render() {
      const {
        region = "Asset carousel",
        unit = "asset",
        renderCard,
      } = this.props;
      return this.deck(region, unit, renderCard);
    }
  }
  return {
    ValueChart,
    Axis32Carousel,
    Axis61BudgetCarousel,
    Axis50Ring,
    Axis47ExpenseCarousel,
    Axis79Carousel,
  };
};
