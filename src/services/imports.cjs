"use strict";
module.exports = function createImports({
  assets412,
  axis120CashAccount,
  axis140ViewRevision,
  axis87Draft,
  axis87SaveLending,
  axis87Virtual,
  axis95DescriptionSuggestion,
  categoryOptions,
  clearMove67,
  csvCells28,
  dayShift,
  days21,
  displayAccounts,
  earning67,
  earnings412,
  fingerprint,
  frequent67,
  groups29,
  id,
  inferTrade69,
  isRecovery,
  iso,
  ledger,
  loanIds,
  member295,
  money,
  norm20,
  payout67,
  postTrade69,
  posting331,
  receiptDate,
  reviewed,
  sources412,
  trade69,
  unposted48,
  usd,
  v106Migrate,
  v107RecordOptions,
  v89Description,
  v90Activity,
  v90Hierarchy,
  v90LedgerCategory,
  v90Record,
  v90Valid,
  validPostingDate,
  validate,
}) {
  function detect67(text, action = "") {
    if (
      /\b(?:tax|withholding|withheld|fee|reversal|reversed|adjustment|sold|buy|sell|bought|unstaking|transfer|payment in lieu|yield projection)\b/i.test(
        text,
      )
    )
      return "";
    if (/^(staking|stacking)$/i.test(action)) return "staking";
    if (/\b(?:dividends?|cash div|qualified div|div paid|drip)\b/i.test(text))
      return "dividend";
    if (
      /\b(?:staking|stacking|staked)\s+(?:income|rewards?|payouts?|earnings?)\b|\b(?:rewards? for staking|staking reward|staking payout)\b/i.test(
        text,
      ) ||
      /^(?:staking|stacking)$/i.test(text.trim())
    )
      return "staking";
    return "";
  }
  function reward67(r, text, asset = "", units = "", kind = detect67(text)) {
    if (
      !kind ||
      ["in", "out", "refund"].includes(r.kind) ||
      (r.kind === "expense" && !r.unsigned)
    )
      return r;
    const reinvest = /\b(?:reinvest(?:ed|ment)?|drip)\b/i.test(text);
    return {
      ...r,
      kind,
      special: true,
      assetHint: asset.trim().toUpperCase(),
      sourceAsset: "",
      receive:
        reinvest || (kind === "staking" && units)
          ? "reinvest"
          : kind === "staking"
            ? ""
            : "cash",
      buyUnits: units,
    };
  }
  function rewardOptions67(s, r) {
    const accounts = sources412(s, r.kind),
      row = accounts.find((a) => a.id === r.source);
    return { accounts, assets: assets412(s, row, r.date) };
  }
  function rewardSuggestion67(s, r) {
    const parent = groups29(s).find((g) => g.cash?.id === r.source)?.a.id;
    const draft = parent ? { ...r, source: parent } : r;
    const { assets } = rewardOptions67(s, draft),
      words =
        draft.note.toUpperCase().match(/[A-Z0-9]+(?:[.-][A-Z0-9]+)*/g) || [];
    const candidates = assets.filter((a) =>
      draft.assetHint
        ? a === draft.assetHint
        : words.includes(a) &&
          a.length > 1 &&
          !["DIV", "CASH", "PAID", "IN", "ON", "FOR", "USD", "DRIP"].includes(
            a,
          ),
    );
    return {
      ...draft,
      sourceAsset: candidates.length === 1 ? candidates[0] : "",
      suggestion:
        candidates.length === 1
          ? "Matched account asset"
          : "Choose the earning asset",
    };
  }
  function category67(s, r) {
    if (!["expense", "income"].includes(r.kind) || r.special) return r;
    const paths = Object.entries(options20(s, r.kind)).flatMap(
      ([category, subs]) =>
        (subs.length ? subs : [""]).map((sub) => ({ category, sub })),
    );
    const pick = (matches, label) => {
      if (!matches.length || new Set(matches.map((x) => x.category)).size !== 1)
        return null;
      return {
        ...r,
        category: matches[0].category,
        sub: matches.length === 1 ? matches[0].sub : "",
        suggestion: label,
      };
    };
    if (r.categoryHint) {
      const match = pick(
        paths.filter(
          (x) =>
            (norm20(x.category) === norm20(r.categoryHint) ||
              norm20(x.sub) === norm20(r.categoryHint)) &&
            (!r.subHint || norm20(x.sub) === norm20(r.subHint)),
        ),
        "CSV category",
      );
      if (match) return match;
    }
    const note = norm20(r.note),
      rules =
        r.kind === "income"
          ? [
              [
                /\b(payroll|salary|paycheck|direct deposit)\b/,
                /^(main employment|salary|paycheck|payroll|wages)$/,
              ],
            ]
          : [
              [
                /\b(grocer(?:y|ies)|supermarket|aldi|trader joe s|whole foods|kroger|safeway)\b/,
                /\bgroceries\b/,
              ],
              [
                /\b(restaurant|cafe|starbucks|doordash|uber eats|grubhub|chipotle)\b/,
                /^(dining out|restaurants?|eating out|dining|food delivery)$/,
              ],
              [
                /\b(netflix|spotify|hulu|disney plus)\b/,
                /\b(streaming|subscriptions)\b/,
              ],
              [/\b(gas station|fuel|exxon|chevron)\b/, /^(gas|gasoline|fuel)$/],
              [/\b(rent payment|monthly rent|apartment rent)\b/, /^rent$/],
              [
                /\b(pharmacy|prescription)\b/,
                /^(pharmacy|medication|medications|prescriptions)$/,
              ],
              [
                /\b(uber|lyft)\b(?! eats)/,
                /^(rideshare|ride sharing|taxi|uber lyft)$/,
              ],
            ];
    const hints = rules
      .filter(([pattern]) => pattern.test(note))
      .map(([, match]) => match);
    const relevant = (label) => hints.some((re) => re.test(norm20(label)));
    const exact = (label) =>
      norm20(label).length >= 4 &&
      (" " + note + " ").includes(" " + norm20(label) + " ");
    const sub = paths.filter(
      (x) => relevant(x.sub) || (!hints.length && exact(x.sub)),
    );
    return (
      pick(
        sub.length
          ? sub
          : paths.filter(
              (x) =>
                relevant(x.category) || (!hints.length && exact(x.category)),
            ),
        "Suggested from description",
      ) || r
    );
  }
  function date20(line, ref, stripWeekday = true) {
    const m = line.match(
      /\b(today|yesterday|\d{4}-\d\d-\d\d|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:,?\s+\d{4})?)\b/i,
    );
    if (!m) return null;
    const token = m[0].toLowerCase(),
      nums = token.match(/\d+/g) || [];
    let date;
    if (!nums.length) date = token === "today" ? ref : dayShift(ref, -1);
    else if (token.includes("-")) date = token;
    else {
      const named = !token.includes("/"),
        month = named
          ? "jan feb mar apr may jun jul aug sep oct nov dec"
              .split(" ")
              .indexOf(token.slice(0, 3)) + 1
          : +nums.shift(),
        day = +nums.shift();
      const end =
        "-" +
        String(month).padStart(2, "0") +
        "-" +
        String(day).padStart(2, "0");
      const year = nums.length
        ? (nums[0].length === 2 ? "20" : "") + nums[0]
        : Number(ref.slice(0, 4)) - (end > ref.slice(4) ? 1 : 0);
      date = year + end;
    }
    const remainder = line.replace(m[0], "");
    return {
      date,
      line: (stripWeekday
        ? remainder.replace(/^(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s*/i, "")
        : remainder
      ).trim(),
    };
  }
  function lines21(lines) {
    if (!lines.every((l) => l.bbox && l.bbox.y1 > l.bbox.y0)) return lines;
    const out = [];
    for (const l of [...lines].sort(
      (a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0,
    )) {
      const prev = out.at(-1),
        a = prev?.bbox,
        b = l.bbox;
      if (
        a &&
        Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) >=
          0.65 * Math.min(a.y1 - a.y0, b.y1 - b.y0) &&
        (a.x1 <= b.x0 || b.x1 <= a.x0)
      ) {
        prev.text =
          a.x0 < b.x0
            ? prev.text.trim() + " " + l.text.trim()
            : l.text.trim() + " " + prev.text.trim();
        prev.confidence = Math.min(prev.confidence, l.confidence);
        a.x0 = Math.min(a.x0, b.x0);
        a.x1 = Math.max(a.x1, b.x1);
      } else
        out.push({ text: l.text, confidence: l.confidence, bbox: { ...b } });
    }
    return out;
  }
  function quantity67(text) {
    const m = text.match(
      /(?:^|\s)\+?(\d+(?:\.\d+)?)\s+(shares?|units?|[A-Z][A-Z0-9.-]{1,11})\b/,
    );
    if (
      !m ||
      /^(USD|DR|CR|AM|PM|DIVIDEND|STAKING|REWARD|REWARDS)$/.test(m[2]) ||
      !(Number(m[1]) > 0)
    )
      return null;
    return {
      units: m[1],
      asset: /^(shares?|units?)$/i.test(m[2]) ? "" : m[2],
      token: m[0],
    };
  }
  function parse20(lines, ref, source, file) {
    const rows = [];
    let date = "",
      carry = "",
      pending = null,
      trailing = false,
      onHold = false;
    for (const l of lines) {
      let line = l.text.trim().replace(/[−–—]/g, "-").replace(/\s+/g, " ");
      if (!line) continue;
      if (
        /^(?:posted|completed)(?: transactions)?$/i.test(line) ||
        (/^\w+(?: transactions)?$/i.test(line) && unposted48(line))
      ) {
        onHold = unposted48(line);
        carry = "";
        pending = null;
        continue;
      }
      if (
        /^(?:available credit|(?:daily |remaining |running |previous |new )?balance|account total|total (?:credits|debits)|minimum payment|amount due|credit limit)\b/i.test(
          line,
        )
      ) {
        carry = "";
        pending = null;
        continue;
      }
      line = line.replace(/(\d)\s*\.\s*(\d\d)(?!\d)/g, "$1.$2");
      const stamp = date20(line, ref);
      if (stamp) {
        date = stamp.date;
        line = stamp.line;
        if (
          pending &&
          (pending.fallback || trailing) &&
          (!line ||
            /^[+\-]?\s*[\d.]+ (USDC|USD|BTC|ETH|MORPHO|SOL|ATOM)\b/i.test(line))
        ) {
          trailing = true;
          pending.date = date;
          pending.fallback = false;
        }
        pending = null;
        if (!line) {
          carry = "";
          if (trailing) date = "";
          continue;
        }
        carry = "";
      }
      if (
        /^(?:available |current |opening |closing |statement |ending |total )?balance\b|^total\b|^transactions?$|^posted$|^activity$|^pending$|^this month$|^account summary/i.test(
          line,
        )
      )
        continue;
      const quantity = quantity67(line);
      if (
        quantity &&
        quantity.token.trim() === line &&
        pending &&
        earning67(pending.kind)
      ) {
        pending.buyUnits = quantity.units;
        pending.assetHint = quantity.asset || pending.assetHint;
        pending.receive = "reinvest";
        pending.raw += " · " + line;
        pending.confidence = Math.min(pending.confidence, l.confidence);
        continue;
      }
      const hasReward = detect67(carry + " " + line);
      if (
        quantity &&
        (hasReward ||
          (/\b(?:sell|sold|buy|bought|reinvest(?:ed|ment)?)\b/i.test(line) &&
            /\$/.test(line)))
      ) {
        if (
          !/\$|\bUSD\b/i.test(line) &&
          line.replace(quantity.token, " ").match(/\d\.\d\d\b/) === null
        ) {
          carry = (carry + " " + line).trim();
          continue;
        }
        line = line.replace(quantity.token, " ").trim();
      }
      if (
        /^[+\-]?\s*[\d,.]+\s*(?:USDC|BTC|ETH|MORPHO|SOL|ATOM|shares?)\b/i.test(
          line,
        )
      )
        continue;
      // Preserve a warning whenever a character repair changes the parsed number.
      const corrected = line.replace(
        /(\$\s*[-+]?\s*)([\dOo,]+\.([\dOo]{2}))(?!\w)/g,
        (_, prefix, value) => prefix + value.replace(/[oO]/g, "0"),
      );
      const repaired = corrected !== line;
      line = corrected;
      const amounts = [
        ...line.matchAll(
          /(?:\(\s*)?[+\-]?\s*\$?\s*[+\-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}(?!\d)\s*\)?/g,
        ),
      ];
      if (!amounts.length) {
        if (line.length > 2 && !/^\d{1,2}:\d{2}/.test(line)) {
          carry =
            detect67(carry) && /^[A-Z][A-Z.-]{1,10}$/.test(line)
              ? carry + " " + line
              : line;
          pending = null;
        }
        continue;
      }
      const explicit = amounts.filter((m) => m[0].includes("$"));
      // Avoid treating a per-share price as the payout or a balance as a debit.
      const chosen =
        explicit.find(
          (m) =>
            !/^(?:per |\/)(?:share|unit)\b/i.test(
              line.slice(m.index + m[0].length).trim(),
            ) && !/(?:\bat|@|price)\s*$/i.test(line.slice(0, m.index)),
        ) ||
        explicit[0] ||
        amounts[0];
      const raw = chosen[0],
        amount = raw.replace(/[^\d.]/g, ""),
        suffix = line.slice(chosen.index + raw.length).trim();
      const prefix = line.slice(0, chosen.index).trim();
      const note =
        carry && detect67(carry) && !detect67(prefix)
          ? (carry + " " + prefix).trim()
          : prefix || carry || suffix;
      const plus = raw.includes("+") || /^(?:(?:CR|credit)\b|\+)/i.test(suffix),
        minus = /[-(]/.test(raw) || /^(?:(?:DR|debit)\b|-)/i.test(suffix);
      const incoming =
        plus ||
        (!minus &&
          /payroll|direct deposit|refund|lending withdrawal|reward|interest paid|received|(?:transfer|xfer) from/i.test(
            note,
          ));
      const transfer =
        /\b(?:transfer|xfer|lent usdc|lending withdrawal|card payment|payment thank you|payment received thank you)\b/i.test(
          note,
        );
      const kind = transfer
        ? incoming
          ? "in"
          : "out"
        : /refund|reimbursement/i.test(note) && !minus
          ? "refund"
          : incoming
            ? "income"
            : "expense";
      const special =
        /\b(?:bought|sold|staking|dividends?|reinvestment|reinvest|buy|sell|conversion|morpho|trade)\b/i.test(
          note,
        );
      pending = {
        id: id(),
        source,
        file,
        date: date || ref,
        fallback: !date,
        note,
        amount,
        kind,
        category: "",
        sub: "",
        other: "",
        confidence: l.confidence,
        onHold: onHold || unposted48(line + " " + note),
        repaired,
        ambiguous:
          repaired || amounts.length > 1 || (plus && minus) || !/[$]/.test(raw),
        unsigned: !plus && !minus,
        special,
        checked: false,
      };
      if (kind === "expense" && quantity) {
        pending.tradeAsset = quantity.asset;
        pending.tradeUnits = quantity.units;
      }
      pending.raw = [carry, l.text].filter(Boolean).join(" · ");
      if (detect67(note) && !minus) {
        const received = quantity || quantity67(carry);
        pending = reward67(pending, note, received?.asset, received?.units);
        if (earning67(pending.kind) && received) pending.receive = "reinvest";
      }
      pending = inferTrade69(
        pending,
        note,
        quantity?.asset || "",
        quantity?.units || "",
      );
      rows.push(pending);
      carry = "";
    }
    return rows;
  }
  function options20(s, kind) {
    const h = v90Hierarchy(s);
    if (kind === "in" || kind === "out") return {};
    if (kind === "refund")
      return Object.fromEntries(
        (h?.["Other Movement"]?.Reimbursements || []).map((c) => [c, []]),
      );
    if (!h)
      return Object.fromEntries(
        categoryOptions(s, kind)
          .filter((c) => !isRecovery(c))
          .map((c) => [c, []]),
      );
    return h[kind === "expense" ? "Expense" : "Income"] || {};
  }
  function importAccounts34(s, advanced = false, keep = []) {
    const groups = groups29(s);
    return accounts20(s).flatMap((a) => {
      const g = groups.find((x) => member295(x, a.id));
      if (!g) return [[a.id, a.name]];
      const settlement = (g.cash || g.a).id;
      if (a.id === settlement)
        return [[a.id, g.a.name + (advanced ? " · Cash" : "")]];
      if (!advanced && !keep.includes(a.id)) return [];
      return [[a.id, a.id === g.a.id ? g.a.name + " · Trading" : a.name]];
    });
  }
  function accounts20(s) {
    return displayAccounts(s).filter(
      (a) =>
        !a.archived &&
        !a.closed &&
        (axis120CashAccount(a) ||
          a.virtualLending ||
          a.type === "Crypto" ||
          a.type === "Brokerage"),
    );
  }
  function merchant26(text) {
    return merchantFromNote(norm20(text));
  }
  function merchantFromNote(note) {
    // Strip only explicit reference suffixes. Keep store numbers and account names.
    return note.replace(
      / (?:ref|reference|auth|authorization|trace|confirmation) (?:no |number )?[a-z0-9]{5,}$/,
      "",
    );
  }
  function merchant67(text) {
    return storeFromMerchant(merchant26(text));
  }
  function storeFromMerchant(merchant) {
    const name = merchant
      .replace(
        /^(?:(?:pos|debit card|visa|mastercard|recurring|online|card|checkcard|purchase|tst|sq|paypal) )+/,
        "",
      )
      .replace(/ (?:[a-z]{0,3}\d{7,}|x{2,}\d{4})$/, "")
      .trim();
    return name.length >= 5 &&
      !/^(?:payment|transfer|purchase|deposit|withdrawal|online|debit|credit|refund)$/.test(
        name,
      )
      ? name
      : "";
  }
  function history21(s) {
    const rev = axis140ViewRevision(s);
    if (rev?.reviewIndex) return rev.reviewIndex;
    const notes = new Map(),
      postings = new Map(),
      merchants = new Map(),
      stores = new Map();
    function add(map, key, t) {
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    }
    for (const t of s.transactions) {
      if (t.type === "price") continue;
      const key = norm20(t.note);
      if (key.length >= 3) {
        add(notes, key, t);
        const merchant = merchantFromNote(key);
        add(merchants, merchant, t);
        const store = storeFromMerchant(merchant);
        if (store) add(stores, store, t);
      }
      const x = axis87Draft(s, t);
      add(postings, x.date, x);
      if (x.type === "transfer" && receiptDate(x) !== x.date)
        add(postings, receiptDate(x), x);
    }
    const index = { notes, postings, merchants, stores };
    if (rev) rev.reviewIndex = index;
    return index;
  }
  function suggest20(s, r) {
    if (trade69(r.kind))
      return { ...r, source: posting331(s, r.source, "investment") };
    if (earning67(r.kind)) return rewardSuggestion67(s, r);
    const note = norm20(r.note),
      index = history21(s),
      history = index.notes.get(note) || [];
    if (
      !history.length &&
      !r.special &&
      v90Hierarchy(s) &&
      ["expense", "income"].includes(r.kind)
    ) {
      const choice = axis95DescriptionSuggestion(
        s,
        {},
        r.kind === "income" ? "Income" : "Expense",
        r.source,
        r.note,
      );
      if (choice)
        return {
          ...r,
          category: choice.category,
          sub: choice.subcategory,
          suggestion: "From " + choice.count + " matching descriptions",
        };
    }
    const routes = history.filter(
      (t) =>
        t.type === "transfer" && (t.account === r.source || t.to === r.source),
    );
    if (r.kind === "in" || r.kind === "out") {
      const from = r.kind === "out";
      const ids = new Set(
        routes
          .filter((t) => (from ? t.account : t.to) === r.source)
          .map((t) => (from ? t.to : t.account)),
      );
      const accounts = accounts20(s).filter((a) => a.id !== r.source);
      const named = accounts.filter((a) =>
        [
          a.name,
          a.statementName,
          ...(Array.isArray(a.aliases) ? a.aliases : []),
        ].some((label) => {
          const key = norm20(label);
          return (
            key.length >= 4 && (" " + note + " ").includes(" " + key + " ")
          );
        }),
      );
      const other =
        ids.size === 1
          ? accounts.find(
              (a) => ids.has(a.id) && (!named.length || named.includes(a)),
            )
          : !ids.size && named.length === 1
            ? named[0]
            : null;
      if (other && posting331(s, other.id, "all") === other.id)
        return { ...r, other: other.id, suggestion: "Suggested transfer" };
      if (!named.length && !ids.size && from) {
        const pick = frequent67(
          s,
          r.source,
          [["", accounts.map((a) => ({ value: a.id, label: a.name }))]],
          r.date,
        );
        if (pick) return { ...r, routeHint: pick };
      }
      return r;
    }
    const categories = options20(s, r.kind),
      matches = new Map(),
      recent69 = [],
      loans = loanIds(s);
    const merchant = merchantFromNote(note);
    const related =
      merchant.length >= 3 ? index.merchants.get(merchant) || [] : [];
    const eligible = (t) =>
      t.account === r.source &&
      t.type === (r.kind === "refund" ? "income" : r.kind) &&
      !reviewed(t) &&
      t.date <= iso() &&
      !t.linkedEventId &&
      !t.earningsKind;
    const exact = history.some(eligible),
      reference = related.some(eligible);
    const pool = exact
      ? history
      : reference
        ? related
        : index.stores.get(storeFromMerchant(merchant)) || [];
    let votes = 0;
    for (const t of pool) {
      if (!eligible(t)) continue;
      const a = v90Hierarchy(s)
        ? v90Activity(s, t, loans)
        : { category: t.category, subcategory: "" };
      if (
        a.excluded ||
        (v90Hierarchy(s) &&
          (r.kind === "refund"
            ? a.category !== "Reimbursements"
            : a.type !== (r.kind === "expense" ? "Expense" : "Income")))
      )
        continue;
      const category = r.kind === "refund" ? a.subcategory : a.category,
        sub = r.kind === "refund" ? "" : a.subcategory || "";
      if (
        Object.hasOwn(categories, category) &&
        (!categories[category].length || categories[category].includes(sub))
      ) {
        matches.set(JSON.stringify([category, sub]), { category, sub });
        votes++;
        recent69.push({ date: t.date, category, sub });
      }
    }
    if (matches.size > 1) {
      recent69.sort((a, b) => b.date.localeCompare(a.date));
      const { category, sub } = recent69[0];
      if (
        exact &&
        recent69.length >= 3 &&
        recent69
          .slice(0, 3)
          .every((x) => x.category === category && x.sub === sub)
      )
        return {
          ...r,
          category,
          sub,
          suggestion: "Last three matching entries · older categories differ",
          ambiguous: true,
          checked: false,
        };
      return { ...r, suggestion: "Past categories differ · choose one" };
    }
    if (matches.size === 1 && (exact || reference || votes >= 2))
      return {
        ...r,
        ...matches.values().next().value,
        suggestion: exact ? "From history" : "Matching merchant · " + votes,
      };
    return category67(s, r);
  }
  function route20(r) {
    return r.kind === "in" ? [r.other, r.source] : [r.source, r.other];
  }
  function closeAmount48(a, b) {
    const gap = Math.abs(a - b);
    return gap <= 200 && gap * 100 <= 2 * Math.min(a, b);
  }
  function duplicates20(s, rows) {
    const flags = new Map(),
      details = new Map(),
      batch = new Map(),
      byMerchant = new Map();
    flags.details = details;
    if (!rows.length) return flags;
    const { postings } = history21(s),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    const name = (k) => names.get(k) || k || "Unknown account";
    const incoming = (k) =>
      earning67(k) || ["in", "income", "refund", "sell"].includes(k);
    for (const [i, r] of rows.entries()) {
      const amount = Math.round(Number(r.amount) * 100);
      if (!(amount > 0) || !validPostingDate(r.date)) continue;
      const merchant = merchant26(r.note),
        hits = [],
        credit = incoming(r.kind);
      for (let d = -7; d <= 7; d++) {
        const date = dayShift(r.date, d);
        for (const x of postings.get(date) || []) {
          const move = x.type === "transfer",
            other = move ? receiptDate(x) : x.date;
          if (move && other !== x.date) {
            const a = Math.abs(days21(x.date, r.date)),
              b = Math.abs(days21(other, r.date));
            if (
              date !==
              (a < b || (a === b && r.source !== x.to) ? x.date : other)
            )
              continue;
          }
          const cents = Math.round(Math.abs(x.amount) * 100),
            diff = Math.abs(cents - amount);
          if (!cents || !closeAmount48(cents, amount)) continue;
          const label = v89Description(x) || x.category || x.type,
            sameLabel = merchant.length >= 3 && merchant === merchant26(label);
          if (diff && !sameLabel) continue;
          const same = x.account === r.source || (move && x.to === r.source);
          const direction = move || incoming(x.type) === credit;
          const reason = [
            diff ? "Similar amount and label" : "Same amount",
            !same && "different account",
            !direction && "opposite direction",
            d ? Math.abs(d) + "d apart" : "same day",
          ]
            .filter(Boolean)
            .join(" · ");
          const account = name(x.account) + (move ? " → " + name(x.to) : "");
          const title = move
            ? "Recorded transfer"
            : !diff && same && direction && !d
              ? "Likely match"
              : "Possible match";
          hits.push({
            rank:
              (diff ? 50 : 0) +
              (direction ? 0 : 20) +
              (same ? 0 : 4) +
              (sameLabel ? 0 : 3) +
              Math.abs(d),
            text:
              title +
              " · " +
              account +
              " · " +
              date +
              " · " +
              label +
              " · " +
              x.type +
              " " +
              usd(cents / 100) +
              " · " +
              reason,
          });
        }
      }
      // Check near matches once per pair, in either import order. Equal
      // amounts still warn across merchants, directions and accounts.
      const candidates = batch.get(amount) || [],
        related = merchant.length >= 3 ? byMerchant.get(merchant) || [] : [];
      for (const prior of [
        ...candidates,
        ...related.filter((x) => x.amount !== amount),
      ]) {
        const diff = Math.abs(prior.amount - amount);
        if (
          !closeAmount48(prior.amount, amount) ||
          Math.abs(days21(prior.r.date, r.date)) > 7
        )
          continue;
        hits.push({
          rank: diff ? 60 : 10,
          text:
            "Similar entry in this import · see row " +
            prior.n +
            " · " +
            name(prior.r.source) +
            " · " +
            prior.r.date +
            " · " +
            prior.r.note +
            " · " +
            usd(prior.amount / 100),
        });
      }
      const entry = { r, n: i + 1, amount };
      candidates.push(entry);
      batch.set(amount, candidates);
      if (merchant.length >= 3) {
        related.push(entry);
        byMerchant.set(merchant, related);
      }
      if (r.group67) {
        const b = r.group67.b,
          other = duplicates20(s, [b]);
        for (const text of other.details.get(b.id) || [])
          hits.push({ rank: 0, text: "Paired row · " + text });
      }
      if (hits.length) {
        const matches = hits.sort((a, b) => a.rank - b.rank).map((h) => h.text);
        flags.set(r.id, matches[0]);
        details.set(r.id, matches);
      }
    }
    return flags;
  }
  function csv28(text, ref, source, invert = false, columns = null) {
    const table = csvCells28(text.replace(/^\uFEFF/, "")),
      rows = [],
      issues = [];
    if (columns) {
      const header = table.findIndex((x) => x.length > 1);
      if (
        header < 0 ||
        columns.length !== table[header].length ||
        !columns.includes("Date") ||
        new Set(columns.filter(Boolean)).size !== columns.filter(Boolean).length
      )
        throw Error("Map Date and use each field only once.");
      table[header] = columns;
    }
    const dateKeys = [
      "run date",
      "timestamp",
      "trade date",
      "transaction date",
      "date",
      "posting date",
      "posted date",
      "post date",
      "trans date",
      "effective date",
    ];
    const start = table.findIndex((row) =>
      row.some((x) => dateKeys.includes(norm20(x))),
    );
    if (start < 0) throw Error("CSV needs a Date or Transaction Date column.");
    const header = table[start].map(norm20);
    const col = (keys) =>
      keys.map((k) => header.indexOf(k)).find((i) => i >= 0) ?? -1;
    const date = col(dateKeys),
      desc = col([
        "description",
        "transaction description",
        "details",
        "merchant",
        "payee",
        "name",
        "memo",
        "transaction",
        "notes",
        "action",
        "transaction type",
      ]),
      value = col([
        "amount usd",
        "usd amount",
        "net amount usd",
        "total inclusive of fees and or spread",
        "total inclusive of fees and or spread usd",
        "total usd",
        "net amount",
        "amount",
        "transaction amount",
        "signed amount",
        "subtotal",
      ]),
      debit = col([
        "debit",
        "debits",
        "withdrawal",
        "withdrawals",
        "debit amount",
        "money out",
      ]),
      credit = col([
        "credit",
        "credits",
        "deposit",
        "deposits",
        "credit amount",
        "money in",
      ]),
      status = col(["status", "transaction status"]),
      type = col([
        "action",
        "transaction type",
        "type",
        "debit credit",
        "credit debit",
      ]);
    const asset = col(["symbol", "ticker", "asset", "instrument"]),
      qty = col([
        "quantity transacted",
        "quantity",
        "shares",
        "units",
        "quantity shares",
      ]),
      currency = col(["price currency", "spot price currency", "currency"]),
      category = col(["category", "transaction category"]),
      sub = col(["subcategory", "sub category"]);
    const fees = col([
        "fees",
        "fee",
        "fees usd",
        "commission",
        "commission usd",
        "fees and or spread",
      ]),
      price = col([
        "price at transaction",
        "spot price at transaction",
        "price usd",
        "unit price usd",
      ]);
    const split = debit >= 0 && credit >= 0;
    if (desc < 0 || (!split && value < 0 && (price < 0 || qty < 0)))
      throw Error(
        "CSV needs Description and either Amount or both Debit and Credit.",
      );
    if (
      [
        date,
        desc,
        type,
        asset,
        qty,
        currency,
        price,
        ...(split ? [debit, credit] : [value]),
      ].some((i) => i >= 0 && header.lastIndexOf(header[i]) !== i)
    )
      throw Error("Remove duplicate CSV column names first.");
    const number = (raw) => {
      const v = raw.trim().replace(/\s/g, "").replace(/−/g, "-");
      if (!v) return 0;
      if (
        !/^(?:\(\$?|[+-]?\$?|\$[+-]?)(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?(?:\)|CR|DR|-)?$/i.test(
          v,
        ) ||
        v.startsWith("(") !== v.endsWith(")")
      )
        return NaN;
      return Number(v.replace(/[^\d.]/g, "")) * (/[-(]|DR$/i.test(v) ? -1 : 1);
    };
    for (let n = start + 1; n < table.length; n++) {
      const cells = table[n].map((x) => x.trim());
      const bad = () => issues.push(n + 1);
      if (cells.length !== header.length) {
        bad();
        continue;
      }
      const stamp = date20(
        cells[date].replace(
          /(?:T|\s+)\d\d?:\d\d(?::\d\d(?:\.\d+)?)?(?:\s*(?:UTC|Z|[+-]\d\d:?\d\d))?$/i,
          "",
        ),
        ref,
      );
      const action = cells[type] || "",
        symbol = cells[asset] || "",
        rawQty = (cells[qty] || "").replace(/^\+/, "");
      const units =
        /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(rawQty) &&
        Number(rawQty.replace(/,/g, "")) > 0
          ? rawQty.replace(/,/g, "")
          : "";
      const note = cells[desc] || action,
        context = [action, note].join(" ").trim();
      const reward = detect67(context, action);
      if (
        cells[currency] &&
        !/^usd$/i.test(cells[currency]) &&
        !header[value]?.includes("usd")
      ) {
        bad();
        continue;
      }
      if (!stamp || stamp.line || !validPostingDate(stamp.date) || !note) {
        bad();
        continue;
      }
      let amount;
      const mode = norm20(cells[type]);
      if (split) {
        const a = number(cells[debit]),
          b = number(cells[credit]);
        if (!Number.isFinite(a + b) || !!a === !!b) {
          bad();
          continue;
        }
        amount = b ? Math.abs(b) : -Math.abs(a);
      } else {
        const raw = cells[value] || "";
        amount = number(raw);
        if (reward && /^\+?\$?\d+\.\d{3,}$/.test(raw))
          amount = money(Number(raw.replace("$", "")));
        if (
          reward &&
          !raw &&
          units &&
          /^\$?\d+(?:\.\d+)?$/.test(cells[price] || "")
        )
          amount = money(Number(units) * Number(cells[price].replace("$", "")));
        if (
          !reward &&
          (!raw || (qty >= 0 && header[value] === "subtotal" && type >= 0))
        ) {
          bad();
          continue;
        }
        if (invert && !reward) amount = -amount;
        if (/^(?:debit|dr|withdrawal|purchase|sale|expense)$/.test(mode))
          amount = -Math.abs(amount);
        if (/^(?:credit|cr|deposit|refund|income)$/.test(mode))
          amount = Math.abs(amount);
      }
      if (!Number.isFinite(amount) || !amount) {
        bad();
        continue;
      }
      const transfer =
        /\b(transfer|xfer|(?:credit )?card payment|payment thank you|payment received thank you)\b/i.test(
          note + " " + mode,
        );
      const kind = transfer
        ? amount < 0
          ? "out"
          : "in"
        : amount < 0
          ? "expense"
          : /refund|reimburse/i.test(note + " " + mode)
            ? "refund"
            : "income";
      const draft = {
        id: id(),
        source,
        date: stamp.date,
        note,
        categoryHint: cells[category],
        subHint: cells[sub],
        amount: Math.abs(amount).toFixed(2),
        kind,
        category: "",
        sub: "",
        other: "",
        origin: "CSV row " + (n + 1),
        confidence: 100,
        onHold: unposted48([cells[status], mode, note].join(" ")),
        special:
          /\b(buy|sell|sold|bought|trade|conversion|convert|reinvestment|reinvest|staking|dividends?)\b/i.test(
            context,
          ),
      };
      const fee = number(cells[fees] || "");
      if (!Number.isFinite(fee)) {
        bad();
        continue;
      }
      const row = reward
        ? reward67(draft, context, symbol, units, reward)
        : inferTrade69(
            draft,
            context,
            symbol,
            units || (/^-[\d.]+$/.test(rawQty) ? rawQty.slice(1) : ""),
            Math.abs(fee),
          );
      if (earning67(row.kind) && row.receive === "cash" && units)
        row.receive = "";
      if (row.kind === "expense") {
        row.tradeAsset = symbol.toUpperCase();
        row.tradeUnits = units;
      }
      row.raw = [
        cells[date],
        action !== note ? action : "",
        note,
        symbol,
        rawQty,
        split ? cells[debit] || cells[credit] : cells[value] || cells[price],
      ]
        .filter(Boolean)
        .join(" · ");
      rows.push(row);
    }
    return { rows, issues };
  }
  function pdfLines28(items) {
    const lines = [];
    for (const item of items
      .filter((i) => i.str?.trim())
      .sort((a, b) => b.transform[5] - a.transform[5])) {
      const y = item.transform[5];
      if (
        !lines.length ||
        Math.abs(lines.at(-1).y - y) >
          Math.max(2, Math.min(5, item.height * 0.38))
      )
        lines.push({ y, items: [] });
      lines.at(-1).items.push(item);
    }
    return lines.map((l) => ({
      text: l.items
        .sort((a, b) => a.transform[4] - b.transform[4])
        .map((i) => i.str.trim())
        .join(" "),
      confidence: 99,
    }));
  }
  function pdfRows28(lines, ref, source, page) {
    const result = [];
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      const stamp = date20(line.text, ref);
      if (
        !stamp ||
        !validPostingDate(stamp.date) ||
        !/^\s*(?:\d|[a-z]{3,9}\.?\s+\d)/i.test(line.text)
      )
        continue;
      let text = stamp.line.replace(/^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s+/, "");
      if (
        /^(?:(?:beginning|opening|previous|ending|closing|new|available|daily) )?(?:balance|total|summary)\b/i.test(
          text,
        )
      )
        continue;
      // Join a wrapped row only up to its first amount and never past the next date.
      let wrapped = false;
      for (
        let j = i + 1;
        j <= i + 2 && j < lines.length && !/\d\.\d\d\b/.test(text);
        j++
      ) {
        const part = lines[j];
        if (
          date20(part.text, ref) ||
          /^(?:balance|total|summary|page|ending|opening|closing|available|daily)\b/i.test(
            part.text.trim(),
          )
        )
          break;
        text = (text + " " + part.text).trim();
        wrapped = true;
        line = {
          ...line,
          confidence: Math.min(line.confidence, part.confidence),
        };
      }
      const [r] = parse20(
        [{ ...line, text: stamp.date + " " + text }],
        ref,
        source,
        page,
      );
      if (r && r.note && Number(r.amount) > 0) {
        r.origin = "PDF page " + page;
        if (
          !/\$/.test(text) &&
          !r.unsigned &&
          !r.repaired &&
          (text.match(/\.\d{2}\b/g) || []).length === 1
        )
          r.ambiguous = false;
        if (wrapped) r.ambiguous = true;
        result.push(r);
      }
    }
    return result;
  }
  function matches67(s, rows) {
    const candidates = [],
      freq = new Map(),
      names = new Map(s.accounts.map((a) => [a.id, a.name]));
    function offer(a, b, label, patch) {
      candidates.push({ a, b, label, patch });
      for (const row of [a, b]) freq.set(row, (freq.get(row) || 0) + 1);
    }
    const pool = rows.filter(
      (r) =>
        !r.group67 &&
        !r.onHold &&
        !r.refundFor &&
        !r.refundBy &&
        validPostingDate(r.date) &&
        +r.amount > 0,
    );
    const payment = (r) =>
      /\b(?:withdrawal|deposit|payment thank you|card payment|autopay|credit card|transfer|xfer|ach credit|ach debit)\b/i.test(
        r.raw || r.note,
      );
    const merchant = (r) =>
      merchant67(
        r.note.replace(
          /\b(?:refund|returned|reimbursement|credit|purchase|refund issued)\b/gi,
          " ",
        ),
      );
    for (const a of pool) {
      const source = posting331(s, a.source, "funding");
      for (const b of pool) {
        if (a === b || b.date < a.date || +a.amount !== +b.amount) continue;
        const days = Math.abs(days21(a.date, b.date));
        if (
          a.kind === "expense" &&
          b.kind === "refund" &&
          a.source === b.source &&
          days <= 60 &&
          merchant(a) &&
          merchant(a) === merchant(b)
        ) {
          offer(a, b, "Link purchase and reimbursement", { refund: true });
          continue;
        }
        if (days > 7) continue;
        if (earning67(a.kind) && [a.source, source].includes(b.source)) {
          if (b.kind === "out" && b.other !== source) {
            offer(
              a,
              b,
              "Transfer earnings" +
                (b.other ? " to " + names.get(b.other) : ""),
              {
                receive: "transfer",
                moveTo: b.other || "",
                sent: b.date,
                arrival: b.arrival || b.date,
              },
            );
          } else if (
            !days &&
            ["buy", "expense"].includes(b.kind) &&
            /\b(?:bought|buy|purchase|reinvest(?:ed|ment)?|drip)\b/i.test(
              b.raw || b.note,
            )
          ) {
            const symbol = b.tradeAsset || a.sourceAsset;
            if (
              !symbol ||
              (a.sourceAsset && a.sourceAsset !== symbol) ||
              (!b.tradeAsset &&
                !b.note.toUpperCase().split(/\s+/).includes(symbol))
            )
              continue;
            offer(a, b, "Reinvest in " + symbol, {
              receive: "reinvest",
              sourceAsset: symbol,
              buyUnits: b.tradeUnits || a.buyUnits || "",
            });
          }
        }
        if (
          a.source === b.source ||
          !names.has(a.source) ||
          !names.has(b.source) ||
          (a.other && a.other !== b.source) ||
          (b.other && b.other !== a.source)
        )
          continue;
        if (
          (a.kind === "out" || (a.kind === "expense" && payment(a))) &&
          (b.kind === "in" || (b.kind === "income" && payment(b)))
        ) {
          offer(
            a,
            b,
            "Transfer · " + names.get(a.source) + " → " + names.get(b.source),
            {
              kind: "out",
              other: b.source,
              arrival: b.date,
              category: "",
              sub: "",
            },
          );
        }
      }
    }
    return candidates.filter(
      ({ a, b }) => freq.get(a) === 1 && freq.get(b) === 1,
    );
  }
  function group67(rows, { a, b, label, patch }) {
    const review = {
      checked: false,
      override: false,
      reviewed27: false,
      suggestion: label,
    };
    if (patch.refund)
      return rows.map((r) =>
        r === a
          ? { ...a, ...review, refundBy: b.id }
          : r === b
            ? { ...b, ...review, refundFor: a.id, category: a.category }
            : r,
      );
    return rows
      .filter((r) => r !== b)
      .map((r) =>
        r === a
          ? {
              ...a,
              ...clearMove67,
              ...patch,
              ...review,
              group67: { a, b, label, patch },
            }
          : r,
      );
  }
  function ungroup67(rows, r) {
    const original = (x) => ({
      ...x,
      checked: false,
      override: false,
      reviewed27: false,
      refundBy: "",
      refundFor: "",
      suggestion: "",
    });
    if (r.group67)
      return rows.flatMap((x) =>
        x === r ? [original(r.group67.a), original(r.group67.b)] : x,
      );
    return rows.map((x) =>
      [r.id, r.refundBy, r.refundFor].includes(x.id) ? original(x) : x,
    );
  }
  function refundTarget67(s, r) {
    if (r.kind !== "refund" || r.refundFor) return null;
    const key = merchant67(
      r.note.replace(/\b(?:refund|returned|reimbursement|credit)\b/gi, " "),
    );
    if (!key) return null;
    const hits = s.transactions.filter(
      (t) =>
        t.account === r.source &&
        t.type === "expense" &&
        !t.linkedEventId &&
        t.amount === +r.amount &&
        t.date <= r.date &&
        Math.abs(days21(t.date, r.date)) <= 60 &&
        merchant67(t.note) === key &&
        v90Activity(s, t).type === "Expense",
    );
    return hits.length === 1 ? hits[0] : null;
  }
  function flagged27(r) {
    return !!(
      trade69(r.kind) ||
      r.group67 ||
      r.refundBy ||
      r.refundFor ||
      r.purchaseId ||
      earning67(r.kind) ||
      r.onHold ||
      r.special ||
      r.unsigned ||
      r.fallback ||
      r.ambiguous ||
      r.repaired ||
      r.confidence < 80
    );
  }
  function classify27(rows, batch) {
    return rows.map((r) =>
      r.checked && r.kind === batch.kind && !flagged27(r)
        ? { ...r, ...batch, override: false, suggestion: "" }
        : r,
    );
  }
  function prepare20(s, rows, makeId = id) {
    const chosen = rows.filter((r) => r.checked),
      acc = accounts20(s),
      allowed = new Set(acc.map((a) => a.id)),
      names = new Map(acc.map((a) => [a.id, a.name])),
      flags = duplicates20(s, rows);
    if (!chosen.length || chosen.length > 100)
      throw Error("Choose between 1 and 100 transactions.");
    let next = s;
    const summary = [],
      posted = new Map();
    const ordered = chosen
      .slice()
      .sort((a, b) => Number(!!a.refundFor) - Number(!!b.refundFor));
    for (const [i, r] of ordered.entries()) {
      const fail = (message) => {
        throw Error(
          (r.note || "Selected row " + (i + 1)).slice(0, 50) + " · " + message,
        );
      };
      if (r.group67) {
        const { a, b, patch } = r.group67;
        if (
          r.kind !== (patch.kind || a.kind) ||
          r.source !== a.source ||
          r.date !== a.date ||
          +r.amount !== +a.amount ||
          (patch.receive && r.receive !== patch.receive) ||
          (patch.other && r.other !== patch.other) ||
          (patch.sourceAsset && r.sourceAsset !== patch.sourceAsset) ||
          (patch.moveTo && r.moveTo !== patch.moveTo)
        )
          fail("Undo grouping before changing the matched transaction.");
        if (earning67(r.kind) && payout67(s, r).used !== +b.amount)
          fail(
            "The amount no longer matches the paired row. Undo grouping first.",
          );
      }
      if (
        r.refundBy &&
        !chosen.some(
          (x) =>
            x.id === r.refundBy &&
            x.refundFor === r.id &&
            x.kind === "refund" &&
            r.kind === "expense" &&
            x.source === r.source &&
            Number(x.amount) === Number(r.amount),
        )
      )
        fail("Select the linked reimbursement too, or unlink the pair.");
      if (r.refundFor && (!posted.has(r.refundFor) || r.kind !== "refund"))
        fail("Select the original expense too, or unlink the pair.");
      if (flagged27(r) && !r.reviewed27)
        fail("Confirm the warning on this row before importing.");
      if (flags.has(r.id) && !r.override)
        fail("Review the possible duplicate before including it.");
      const amount = Number(r.amount),
        note = r.note.trim(),
        date = r.date,
        kind = r.kind;
      if (
        !validPostingDate(date) ||
        !note ||
        note.length > 500 ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > 1e12 ||
        money(amount) !== amount ||
        (!earning67(kind) && !trade69(kind) && !allowed.has(r.source))
      )
        fail("Check account, date, description and positive dollar amount.");
      if (trade69(kind)) {
        try {
          next = postTrade69(next, r, makeId());
        } catch (e) {
          fail(e.message);
        }
        summary.push({
          id: r.id,
          date,
          note,
          amount,
          type: kind,
          warning: flags.get(r.id),
          review27: "Trade reviewed",
          detail: [
            names.get(r.source),
            r.tradeAsset,
            r.tradeUnits + " units",
            "Fees " + usd(+r.tradeFee || 0),
          ].join(" · "),
        });
        continue;
      }
      if (earning67(kind)) {
        if (!r.receive || !r.sourceAsset)
          fail("Choose an asset and how you received the earnings.");
        if (note.length > 380)
          fail("Shorten the earnings description to 380 characters.");
        try {
          const event = earnings412(
            next,
            { ...r, amount, note },
            "earnings:" + makeId(),
          );
          const plan = payout67(next, r);
          next = event.next;
          const account = s.accounts.find((a) => a.id === r.source);
          summary.push({
            id: r.id,
            date,
            note,
            amount,
            type: "income",
            warning: flags.get(r.id),
            review27: "Earnings reviewed",
            lines: plan.lines,
            detail: [
              account.name,
              kind === "staking" ? "Staking" : "Dividend",
              r.sourceAsset,
              r.receive === "cash"
                ? "Cash"
                : r.receive === "transfer"
                  ? "Transfer to " + names.get(r.moveTo)
                  : "Reinvested · " + r.buyUnits + " units",
            ].join(" · "),
          });
        } catch (e) {
          fail(e.message);
        }
        continue;
      }
      const [from, to] = route20(r),
        transfer = kind === "out" || kind === "in",
        vault = axis87Virtual(s, from) || axis87Virtual(s, to);
      if (transfer && (!allowed.has(to) || !allowed.has(from) || from === to))
        fail("Choose two different accounts.");
      if (
        !transfer &&
        (vault || !["expense", "income", "refund"].includes(kind))
      )
        fail(
          "Use transfers for lending principal. Record rewards in the receiving account.",
        );
      const a = transfer
        ? {
            type: "Other Movement",
            category: "Internal Transfer",
            subcategory: "Between Accounts",
          }
        : kind === "refund"
          ? {
              type: "Other Movement",
              category: "Reimbursements",
              subcategory: r.category,
            }
          : {
              type: kind === "expense" ? "Expense" : "Income",
              category: r.category,
              subcategory: r.sub,
            };
      if (
        (!transfer && !Object.hasOwn(options20(s, kind), r.category)) ||
        (v90Hierarchy(s) && !v90Valid(s, a))
      )
        fail("Choose a category and subcategory.");
      const type = transfer
          ? "transfer"
          : kind === "expense"
            ? "expense"
            : "income",
        t = {
          id: makeId(),
          account: from,
          date,
          type,
          amount,
          note,
          ...(transfer ? { to } : {}),
        };
      if (transfer && r.arrival && r.arrival !== date) {
        if (vault || !validPostingDate(r.arrival) || r.arrival < date)
          fail("Check the transfer arrival date.");
        t.destinationDate = r.arrival;
      }
      posted.set(r.id, t.id);
      t.category = v90LedgerCategory(s, a, type, t, null);
      if (vault) next = axis87SaveLending(next, t, null, t.id);
      else {
        next = { ...next, transactions: [...next.transactions, t] };
        if (v90Hierarchy(s)) {
          next = v90Record(next, t, a, null);
          const purchase = posted.get(r.refundFor) || r.purchaseId;
          if (kind === "refund" && purchase)
            next = v107RecordOptions(next, t, a, {
              linked_purchase_id: purchase,
            });
        }
      }
      summary.push({
        review27: flagged27(r)
          ? r.onHold
            ? "Posting status reviewed"
            : "Manually reviewed"
          : null,
        warning: flags.get(r.id),
        id: r.id,
        date,
        note,
        amount,
        type,
        detail:
          names.get(from) +
          (transfer
            ? " → " + names.get(to)
            : " · " + [r.category, r.sub].filter(Boolean).join(" / ")),
        vault: !!vault,
      });
    }
    next = v106Migrate(next);
    validate(next);
    ledger(next);
    const added = next.transactions.slice(s.transactions.length);
    return {
      next: {
        ...next,
        lastImport: added.map((t) => ({
          id: t.id,
          fingerprint: fingerprint(t),
        })),
      },
      summary,
      added,
    };
  }
  function similar21(rows, r) {
    if (
      !r.category ||
      !r.checked ||
      r.special ||
      !["income", "expense", "refund"].includes(r.kind)
    )
      return [];
    const note = norm20(r.note);
    if (note.length < 3) return [];
    return rows.filter(
      (x) =>
        x !== r &&
        x.checked &&
        !x.category &&
        !x.special &&
        x.kind === r.kind &&
        x.source === r.source &&
        norm20(x.note) === note,
    );
  }
  return {
    rewardOptions67,
    category67,
    date20,
    lines21,
    parse20,
    options20,
    importAccounts34,
    accounts20,
    merchant26,
    merchant67,
    history21,
    suggest20,
    closeAmount48,
    duplicates20,
    csv28,
    pdfLines28,
    pdfRows28,
    matches67,
    group67,
    ungroup67,
    refundTarget67,
    flagged27,
    classify27,
    prepare20,
    similar21,
  };
};
