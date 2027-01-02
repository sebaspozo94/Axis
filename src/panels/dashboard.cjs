"use strict";
module.exports = function createDashboard({
  $,
  Axis79Carousel,
  R,
  UX,
  accountOwner,
  accountPostingDate,
  amt181,
  axis13Scope,
  axis14Projection,
  axis20Ordered,
  axis80Memo,
  axis80Snapshot,
  axis90Brief,
  budgetPct341,
  button,
  card,
  compact50,
  coverage27,
  date341,
  dayShift,
  displayAccounts,
  fold,
  hint18,
  homeLayoutKey23,
  homeOptions23,
  iso,
  loanAccount,
  marketSnapshot34,
  matchesDisplayAccount,
  money,
  navIcon,
  overdue27,
  pct,
  pick18,
  portfolioAccounts,
  priceIssues34,
  section41,
  simple40,
  stack18,
  store18,
  summary24,
  swipe22,
  totals29,
  trading27,
  usd,
  v102Parent,
  v111Pref,
  v111StatusLabel,
  v113DashboardReturns,
  v6Owner,
  v6Row,
  v6Sign,
  v7Cached,
  v7Line,
}) {
  function visibleCards24(z) {
    let ids = z.cards24;
    if (!ids)
      try {
        ids = JSON.parse(localStorage.getItem("axis-summary-24"));
      } catch {}
    const shown = summary24.filter(
      (k) => Array.isArray(ids) && ids.includes(k),
    );
    return shown.length ? shown : summary24;
  }
  function changeCards24(app, cards24) {
    try {
      localStorage.setItem("axis-summary-24", JSON.stringify(cards24));
    } catch {
      app.notify("Card preferences apply to this session only.");
    }
    app.setState({ cards24 });
  }
  function homeLayout23(value) {
    const allowed = homeOptions23.map(([id]) => id),
      list = Array.isArray(value)
        ? [...new Set(value.filter((id) => allowed.includes(id)))]
        : [];
    return list.length ? list : allowed;
  }
  function priorities27(app) {
    const s = app.state.data,
      z = app.state,
      today = iso();
    if (!window.AxisCashFlow) return null;
    const alerts = v7Cached(
      s,
      JSON.stringify(["priorities27", v6Owner(z), today]),
      () => {
        const list = [],
          p = axis14Projection(
            s,
            { ...z, cashflowHorizon: 30, cashflowAccount: "" },
            today,
          );
        const due = overdue27(s, z, today).filter(
          (e) => e.status !== "candidate",
        );
        const route = {
          flow181: "forecast",
          cashflowHorizon: 30,
          cashflowAccount: "",
        };
        if (due.length)
          list.push([
            "Check " +
              due.length +
              " unresolved payment" +
              (due.length === 1 ? "" : "s"),
            usd(due.reduce((n, x) => n + x.amount, 0)),
            "cashflow",
            route,
          ]);
        const low = p.accountShortfalls[0];
        if (low)
          list.push([
            (p.eligible.find((a) => a.id === low.account)?.name || "Cash") +
              " falls below zero · " +
              low.firstShortfall,
            usd(low.low),
            "cashflow",
            { ...route, cashflowAccount: low.account },
          ]);
        if (p.invalid.length)
          list.push([
            "Review excluded schedules",
            String(p.invalid.length),
            "cashflow",
            route,
          ]);
        if (window.AxisInvestment) {
          const scope = axis13Scope(s, z);
          if (scope.length) {
            const c = coverage27(s, z, today);
            if (c.stale + c.missing)
              list.push([
                priceIssues34(s, marketSnapshot34(s, z, today)),
                String(c.stale + c.missing) + " of " + c.positions,
                "valuations",
                {
                  valuationCoverage: "scoped",
                  valuationCoverageAccount: "",
                  valuationSymbol: "",
                },
              ]);
          }
        }
        return list;
      },
    );
    return alerts.length
      ? $(
          "section",
          {
            className: "alerts27",
            key: "attention",
            "aria-label": "Needs attention",
          },
          ...alerts.map(([title, value, path, route]) =>
            $(
              "button",
              {
                key: title,
                type: "button",
                onClick: () => app.go(path, route),
              },
              $("span", null, title),
              $("b", null, value + " ›"),
            ),
          ),
        )
      : null;
  }
  function observe49(app, prev) {
    const z = app.state;
    if (
      app.replaying52 ||
      !z.quick49?.learn ||
      !z.quick49.show ||
      z.hidden18 ||
      !z.data.accounts.length
    )
      return;
    if (
      prev.page === z.page &&
      prev.modal === z.modal &&
      prev.intelTab === z.intelTab &&
      prev.intelAnalysisTab === z.intelAnalysisTab &&
      prev.analyticsTab === z.analyticsTab &&
      prev.axis46InsightsView === z.axis46InsightsView &&
      prev.autoTab === z.autoTab &&
      prev.flow181 === z.flow181 &&
      prev.planTab === z.planTab
    )
      return;
    if (prev.modal && !z.modal && prev.page === z.page) return;
    const tool = (s) =>
      UX.destination(s, s.page === "investments" ? section41(s) : "");
    const id = tool(z);
    if (id && id !== tool(prev) && !z.quick49.hidden.includes(id))
      update49(app, { type: "visit", id });
  }
  async function load49(app) {
    if (!window.FolioVault.navigation49) return;
    try {
      const prefs = await window.FolioVault.navigation49();
      if (app.alive) app.setState({ quick49: prefs, week49: UX.week() });
    } catch {
      if (app.alive) app.setState({ quickError49: true });
    }
  }
  async function update49(app, op) {
    try {
      const prefs = await window.FolioVault.changeNavigation49(op);
      if (!app.alive) return;
      // Keep the same order on screen until the next visit to Dashboard.
      if (op.type === "visit") {
        app.tally49 = prefs;
        return;
      }
      app.tally49 = null;
      app.setState({
        quick49: prefs,
        start49: 0,
        quickError49: false,
        week49: UX.week(),
      });
      if (op.type === "reset")
        app.notify("Shortcut history cleared. Pins kept.");
    } catch {
      if (app.alive) app.setState({ quickError49: true });
    }
  }
  function allowed49(app) {
    const s = app.state.data;
    const invests = v7Cached(
      s,
      "quick-investments-49",
      () => !simple40(s) && portfolioAccounts(s).length > 0,
    );
    return UX.tools.filter(
      (t) => invests || !["investments", "valuations"].includes(t.page),
    );
  }
  function open49(app, t) {
    if (t.id === "import") return app.open("scan20");
    app.go(t.page, { ...t.extra });
  }
  function preferences49(app) {
    const z = app.state,
      p = z.quick49;
    if (!p)
      return hint18(
        z.quickError49
          ? "Shortcut preferences unavailable. Reopen AXIS to retry."
          : "Loading shortcuts…",
      );
    const tools = allowed49(app),
      selected = UX.select(p, tools, z.week49);
    const edit = (type, id, by) => update49(app, { type, id, by });
    const toggle = (key, label) =>
      $(
        "label",
        { className: "check-label" },
        $("input", {
          type: "checkbox",
          checked: p[key],
          onChange: (e) =>
            update49(app, { type: key, value: e.target.checked }),
        }),
        label,
      );
    const list = [
      ...p.pins.map((id) => UX.tools.find((t) => t.id === id)),
      ...tools.filter((t) => !p.pins.includes(t.id)),
    ];
    return $(
      "div",
      { className: "quick-settings49" },
      toggle("show", "Show Quick Access"),
      toggle("learn", "Suggest frequently used tools"),
      hint18(
        "Pins come first. Suggestions refresh on Mondays using four weeks of encrypted tool counts on this device. Hiding Quick Access or turning suggestions off pauses counting.",
      ),
      $(
        "div",
        { className: "line181" },
        $("b", null, "Pinned · " + p.pins.length + " / 5"),
        button(
          "Clear history",
          () => {
            if (
              confirm("Clear usage counts on this device? Your pins will stay.")
            )
              edit("reset");
          },
          "text",
        ),
      ),
      ...list.map((t) => {
        const id = t.id,
          i = p.pins.indexOf(id),
          status = i >= 0 ? "pin" : p.hidden.includes(id) ? "hide" : "auto",
          suggested = i < 0 && selected.some((x) => x.id === id);
        return $(
          "div",
          { className: "quick-option49", key: id },
          $(
            "div",
            null,
            $("b", null, t.label),
            !tools.includes(t)
              ? hint18("Unavailable")
              : suggested
                ? hint18("Suggested")
                : null,
          ),
          i > 0 &&
            button("↑", () => edit("move", id, -1), "text", {
              "aria-label": "Move " + t.label + " up",
            }),
          $(
            "select",
            {
              "aria-label": t.label + " shortcut",
              value: status,
              onChange: (e) => edit(e.target.value, id),
            },
            $(
              "option",
              { value: "pin", disabled: i < 0 && p.pins.length >= 5 },
              "Pinned",
            ),
            $("option", { value: "auto" }, p.learn ? "Automatic" : "Unpinned"),
            $("option", { value: "hide" }, "Hidden"),
          ),
        );
      }),
      z.quickError49 &&
        $(
          "p",
          { role: "alert" },
          "Unable to save shortcut preferences. Try again.",
        ),
      button(
        "Done",
        (e) => {
          const fold = e.currentTarget.closest("details");
          if (fold) {
            fold.open = false;
            fold.querySelector("summary")?.focus();
            return;
          }
          app.setState({ edit49: false }, () => {
            const target =
              document.getElementById("edit-shortcuts49") ||
              document.getElementById("workspace53");
            target?.focus();
          });
        },
        "secondary",
      ),
    );
  }
  function quick49(app) {
    const z = app.state,
      p = z.quick49;
    if (!p || (!p.show && !z.edit49)) return null;
    const rows = UX.select(p, allowed49(app), z.week49),
      n = rows.length;
    const index = n > 3 ? UX.wrap(z.start49 || 0, n) : 0;
    const move = (by) => {
      if (n > 3) app.setState({ start49: UX.wrap(index + by, n) });
    };
    const edit = () => app.setState({ edit49: !z.edit49 });
    const keys = (e) => {
      if (e.key === "Escape" && z.edit49) {
        edit();
        document.getElementById("edit-shortcuts49")?.focus();
        return;
      }
      if (!n || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
        return;
      e.preventDefault();
      const root = e.currentTarget,
        buttons = Array.from(root.querySelectorAll("[data-quick]")).filter(
          (b) => b.offsetWidth,
        );
      const current = buttons.indexOf(e.target);
      const target =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? n - 1
            : UX.wrap(
                index + Math.max(0, current) + (e.key === "ArrowLeft" ? -1 : 1),
                n,
              );
      const shown = buttons.find((b) => b.dataset.quick === rows[target].id);
      if (shown) shown.focus();
      else
        app.setState({ start49: target }, () =>
          root.querySelector("[data-quick]")?.focus(),
        );
    };
    return $(
      "section",
      {
        className: "quick49",
        role: "region",
        "aria-label": "Quick access",
        "aria-roledescription": "carousel",
      },
      $(
        "div",
        { className: "quick-row49", onKeyDown: keys, ...swipe22(move) },
        $(
          "div",
          { className: "quick-list49", "aria-live": "polite" },
          n
            ? rows.map((_, i) => {
                const t = rows[(index + i) % n];
                return button(
                  [navIcon(t.icon), $("span", { key: "name" }, t.label)],
                  () => open49(app, t),
                  "secondary",
                  {
                    key: i,
                    "data-quick": t.id,
                    "aria-label": "Open " + t.label,
                  },
                );
              })
            : button("Choose shortcuts", edit, "secondary"),
        ),
        n > 3 &&
          button(
            $("span", null, "›", $("small", null, index + 1 + "/" + n)),
            () => move(1),
            "text",
            { className: "btn text more49", "aria-label": "Next shortcuts" },
          ),
        button(navIcon("pencil"), edit, "text", {
          id: "edit-shortcuts49",
          "aria-label": "Edit quick access",
          "aria-expanded": !!z.edit49,
          title: "Edit quick access",
        }),
      ),
      z.edit49 &&
        $(
          "div",
          { className: "card" },
          $("h2", null, "Quick access"),
          preferences49(app),
        ),
    );
  }
  function layout50(app) {
    return pick18(
      "Dashboard layout",
      compact50(app) ? "compact" : "standard",
      [
        ["standard", "Standard"],
        ["compact", "Compact"],
      ],
      (v) => {
        store18("dashboard50", v);
        app.setState({ layout50: v });
      },
    );
  }
  function homeOrder23(app) {
    let order = app.state.home23;
    if (!order)
      try {
        order = JSON.parse(localStorage.getItem(homeLayoutKey23));
      } catch {}
    return homeLayout23(order);
  }
  function home23(app, hero, ...sections) {
    const order = homeOrder23(app);
    return $(
      "div",
      {
        className:
          "stack v83-dashboard axis102-dashboard" +
          (compact50(app) ? " compact50" : ""),
      },
      quick49(app),
      hero,
      !order.includes("budget") && priorities27(app),
      ...order.flatMap((id) => {
        const section = sections[homeOptions23.findIndex(([k]) => id === k)]();
        const card =
          section && R.cloneElement
            ? R.cloneElement(section, { key: id })
            : section;
        return id === "budget" ? [card, priorities27(app)] : [card];
      }),
    );
  }
  function Daily18({ s, z }) {
    const { rows, day } = trading27(s, z);
    const incomplete = rows.some((r) => r.daily.carried);
    return stack18(
      $(
        "strong",
        { className: "a18-big" },
        amt181(day, true) + (incomplete && day != null ? " *" : ""),
      ),
      incomplete &&
        hint18(day == null ? "Missing prices" : "Partial · see Investments"),
    );
  }
  function axis90BriefCard(app) {
    const b = axis90Brief(app.state.data, iso(), app.state),
      levels = [
        "Action required",
        "Worth reviewing",
        "Positive progress",
        "Informational",
      ],
      rows = b.items
        .slice(0, 3)
        .map((x) => ({ ...x, symbol: x.id, label: x.category || x.title }));
    const slide = (x) =>
      $(
        "article",
        {
          key: x.id,
          className: "axis32-slide axis93-insight",
          "aria-label": x.title,
        },
        $(
          "small",
          {
            className:
              "axis100-insight-status " +
              (x.priority === 0
                ? "negative"
                : x.priority === 1
                  ? "warning"
                  : x.priority === 2
                    ? "positive"
                    : "muted"),
          },
          levels[x.priority],
        ),
        $("h3", null, x.category ? x.category + " budget" : x.title),
        $(
          "strong",
          { className: "axis93-value" },
          x.limit ? budgetPct341(x.spent, x.limit) : x.value,
        ),
        x.limit &&
          $(
            "div",
            { className: "stack" },
            $(
              "div",
              {
                className: "bar-track",
                role: "progressbar",
                "aria-label": "Budget utilization",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": Math.min(
                  100,
                  Math.max(0, (100 * x.spent) / x.limit),
                ),
              },
              $("div", {
                className: "bar-fill",
                style: {
                  width:
                    Math.min(100, Math.max(0, (100 * x.spent) / x.limit)) + "%",
                  background:
                    x.spent > x.limit ? "var(--danger)" : "var(--warning)",
                },
              }),
            ),
            v7Line("Spent / budget", x.value),
            v7Line(
              x.spent > x.limit ? "Over budget" : "Remaining",
              usd(Math.abs(x.limit - x.spent)),
            ),
          ),
        $("p", { className: "fine" }, x.detail),
        button("Review details ›", () => app.go(x.page, x.extra), "secondary"),
      );
    return card(
      "Financial briefing",
      "Household · " + date341(b.asOf),
      rows.length
        ? $(Axis79Carousel, {
            key: rows.map((x) => x.id).join("|"),
            rows,
            region: "Financial briefing carousel",
            unit: "insight",
            renderCard: slide,
          })
        : $(
            "p",
            { className: "fine" },
            "No observations available from the recorded information.",
          ),
      b.items.length > 3 &&
        fold(
          "More observations · " + (b.items.length - 3),
          ...b.items
            .slice(3)
            .map((x) =>
              v6Row(x.title, x.detail, x.value, () => app.go(x.page, x.extra)),
            ),
        ),
      b.gaps.length > 0 &&
        fold(
          "Data limitations · " + b.gaps.length,
          ...b.gaps.map((g, i) => $("p", { key: i, className: "fine" }, g)),
        ),
    );
  }
  function axis80BalanceSlide(app, r, label, details) {
    const a = r.a,
      q = details.get(a.id),
      m = (name, value, cls) =>
        $(
          "div",
          null,
          $("small", null, name),
          $("b", { className: cls || "" }, value),
        ),
      gain = (name, value, owed = false) =>
        m(
          name,
          v6Sign(value),
          value === 0
            ? "muted"
            : (owed ? value < 0 : value > 0)
              ? "positive"
              : "negative",
        );
    return $(
      "article",
      {
        className: "axis32-slide axis79-balance-slide",
        key: r.symbol,
        "aria-label": a.name + " balance card",
      },
      $(
        "div",
        { className: "axis32-asset-head" },
        $(
          "h3",
          null,
          $("i", {
            className: "axis79-swatch",
            style: { background: r.color },
            "aria-hidden": true,
          }),
          a.name,
        ),
        $("span", { className: "axis32-asset-weight" }, pct(r.share)),
      ),
      $(
        "small",
        null,
        a.type +
          " · " +
          accountOwner(a) +
          (a.archived ? " · " + v111StatusLabel(a) : ""),
      ),
      $(
        "div",
        { className: "axis32-current" },
        $(
          "small",
          null,
          label === "Liabilities"
            ? "Recorded balance · amount owed"
            : "Recorded balance",
        ),
        $("strong", { className: r.value < 0 ? "negative" : "" }, usd(r.value)),
        $("small", null, pct(r.share) + " of " + label.toLowerCase()),
      ),
      q &&
        $(
          "div",
          { className: "axis32-metrics" },
          gain(q.owed ? "1D debt change" : "1D balance change", q.day, q.owed),
          gain(
            q.owed ? "30D debt change" : "30D balance change",
            q.month,
            q.owed,
          ),
          q.positions > 0 && m("Invested assets", usd(q.invested)),
          q.positions > 0 && m("Cash balance", usd(q.cash)),
          q.positions > 0 && m("Open positions", String(q.positions)),
          q.growth !== null &&
            gain(q.growthLabel + " net earnings / growth", q.growth),
          m("Last posted activity", date341(q.last) || "None recorded"),
          !q.virtual &&
            m("Last statement verified", date341(q.verified) || "Not recorded"),
        ),
      q &&
        $(
          "small",
          { className: "fine" },
          q.owed
            ? "Positive debt change means more owed."
            : "Balance changes include transfers and contributions; they are not investment returns.",
        ),
      button(
        loanAccount(a) ? "View loans ›" : "View account ›",
        () => (loanAccount(a) ? app.go("loans") : app.openAccount(a)),
        "secondary",
      ),
    );
  }
  function axis80DistributionDetails(
    s,
    end = iso(),
    period = v111Pref("period"),
  ) {
    return axis80Memo(s, ["distribution-details", end, period], () => {
      const current = totals29(s, axis80Snapshot(s, end).l),
        prior = totals29(s, axis80Snapshot(s, dayShift(end, -1)).l),
        month = totals29(s, axis80Snapshot(s, dayShift(end, -30)).l),
        accounts = displayAccounts(s),
        byReal = new Map(),
        last = new Map(),
        hold = new Map(),
        inv = new Set(portfolioAccounts(s).map((a) => a.id)),
        returns = v113DashboardReturns(
          s,
          accounts.filter((a) => !loanAccount(a)),
          current,
          inv,
          period,
          end,
        );
      for (const a of accounts) {
        const id = a.virtualLending ? a.parent : a.id;
        if (!byReal.has(id)) byReal.set(id, []);
        byReal.get(id).push(a);
      }
      for (const t of axis20Ordered(s)) {
        if (t.date > end) break;
        if (t.type === "price") continue;
        for (const id of new Set([t.account, t.to].filter(Boolean)))
          for (const a of byReal.get(id) || []) {
            if (!matchesDisplayAccount(t, a)) continue;
            const date = accountPostingDate(
              t,
              a.virtualLending ? a.parent : a.id,
            );
            if (date <= end && date > (last.get(a.id) || ""))
              last.set(a.id, date);
          }
      }
      for (const h of current.holdings) {
        const key = v102Parent(h.account),
          q = hold.get(key) || { count: 0, value: 0 };
        q.count++;
        q.value += h.value;
        hold.set(key, q);
      }
      return new Map(
        accounts.map((a) => {
          const value = current.balances[a.id] || 0,
            q = hold.get(a.id),
            owed = value < 0,
            change = (l) =>
              money(
                owed
                  ? Math.max(0, -value) - Math.max(0, -(l.balances[a.id] || 0))
                  : value - (l.balances[a.id] || 0),
              );
          return [
            a.id,
            {
              day: change(prior),
              month: change(month),
              cash: current.cash[a.id] || 0,
              invested: money(q?.value || 0),
              positions: q?.count || 0,
              growth: returns.has(a.id) ? returns.get(a.id) : null,
              growthLabel: period === "year" ? "YTD" : "Lifetime",
              last: last.get(a.id) || "",
              verified: a.virtualLending ? "" : a.reconciledOn || "",
              virtual: !!a.virtualLending,
              owed,
            },
          ];
        }),
      );
    });
  }
  return {
    visibleCards24,
    changeCards24,
    homeLayout23,
    observe49,
    load49,
    preferences49,
    layout50,
    homeOrder23,
    home23,
    Daily18,
    axis90BriefCard,
    axis80BalanceSlide,
    axis80DistributionDetails,
  };
};
