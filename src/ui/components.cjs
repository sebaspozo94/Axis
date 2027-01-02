"use strict";
module.exports = function ({ R, $, button, sub }) {
  function info79(label, ...body) {
    return $(
      "details",
      { className: "info79" },
      $("summary", null, $("span", { "aria-hidden": true }, "ⓘ "), label),
      ...body,
    );
  }

  class Find80 extends R.Component {
    constructor(p) {
      super(p);
      this.state = { term: "" };
    }
    render() {
      const { label, items, change } = this.props,
        q = this.state.term.toLowerCase().trim();
      const hits = items
        .filter((x) => String(x.label).toLowerCase().includes(q))
        .slice(0, 8);
      const title = "Search " + label.toLowerCase();
      return $(
        "details",
        {
          className: "find80",
          onToggle: (e) => {
            if (e.currentTarget.open)
              e.currentTarget.querySelector("input")?.focus();
            else if (this.state.term) this.setState({ term: "" });
          },
        },
        $(
          "summary",
          { "aria-label": title, title },
          $(
            "svg",
            {
              viewBox: "0 0 24 24",
              width: 19,
              height: 19,
              fill: "none",
              stroke: "currentColor",
              strokeWidth: 2,
              "aria-hidden": true,
            },
            $("circle", { cx: 10, cy: 10, r: 7 }),
            $("path", { d: "M15 15l6 6" }),
          ),
        ),
        $("input", {
          type: "search",
          "aria-label": title,
          placeholder: title,
          value: this.state.term,
          autoComplete: "off",
          onChange: (e) => this.setState({ term: e.target.value }),
          onKeyDown: (e) => {
            if (e.key === "Enter") e.preventDefault();
          },
        }),
        hits.length
          ? hits.map((x) =>
              button(
                x.label,
                (e) => {
                  const d = e.currentTarget.closest("details");
                  d.open = false;
                  d.querySelector("summary").focus();
                  this.setState({ term: "" });
                  change(x.value);
                },
                "text",
                { key: JSON.stringify(x.value) },
              ),
            )
          : sub("No matches"),
      );
    }
  }
  function searchable80(field, label, items, change) {
    return items.length < 10
      ? field
      : $(
          "div",
          { className: "search80", key: label },
          field,
          $(Find80, { label, items, change }),
        );
  }

  function tabs181(label, arr, selected, change) {
    return $(
      "div",
      {
        className: "seg181 segmented-control",
        role: "group",
        "aria-label": label,
      },
      ...arr.map(([v, t]) =>
        button(t, () => change(v), v === selected ? "selected" : "text", {
          key: v,
          "aria-pressed": v === selected,
        }),
      ),
    );
  }

  return { info79, Find80, searchable80, tabs181 };
};
