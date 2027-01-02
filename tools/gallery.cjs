// Run node tools/gallery.cjs > /tmp/axis-gallery.html after building.
const fs = require("node:fs"),
  path = require("node:path");
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");
const css = read("index.html")
  .match(/<style>[\s\S]*?<\/style>/g)
  .join("\n");
function gallery() {
  const R = window.React,
    $ = (tag, props, ...children) =>
      R.createElement(tag, props, ...children.flat(Infinity));
  const { button, fold } = AxisComponents.controls({ $ });
  const { tabs181 } = AxisComponents({
    R,
    $,
    button,
    sub: (t) => $("small", null, t),
  });
  const usd = (v) =>
    v.toLocaleString("en-US", { style: "currency", currency: "USD" });
  const data = [
    ["Housing", 1250, "#484CCA"],
    ["Transit", 450, "#08795D"],
    ["Food", 300, "#A64475"],
  ].map(([name, value, color]) => ({ name, value, color }));
  let theme = "light",
    mode = "pie",
    selected = 0;
  const { v110Chart } = AxisComponents.distribution({
    $,
    usd,
    v81Children: (map) => R.Children.toArray(map.props.children),
    storage: () => ({ getItem: () => mode }),
  });
  function render() {
    document.documentElement.dataset.theme = theme;
    const map = $(
      "div",
      { className: "sample-map", "aria-label": "Budget treemap" },
      ...data.map(({ name, value, color }, i) =>
        button(name, () => pick(i), "text", {
          key: name,
          "aria-label": name,
          "aria-pressed": selected === i,
          style: { background: color, color: "white", flex: value },
        }),
      ),
    );
    function pick(i) {
      selected = i;
      render();
    }
    ReactDOM.render(
      $(
        "main",
        { className: "shell gallery" },
        $(
          "header",
          null,
          $("strong", null, "AXIS  /  DEVELOPMENT"),
          $("h1", null, "Component gallery"),
          $("p", null, "Synthetic monthly budget · No data is saved."),
        ),
        $(
          "section",
          { className: "card stack" },
          $("h2", null, "Appearance"),
          tabs181(
            "Theme",
            [
              ["light", "Light"],
              ["dark", "Dark"],
            ],
            theme,
            (v) => {
              theme = v;
              render();
            },
          ),
        ),
        $(
          "section",
          { className: "card stack" },
          $("h2", null, "Spending by category"),
          tabs181(
            "Distribution",
            [
              ["treemap", "Treemap"],
              ["pie", "Pie"],
            ],
            mode,
            (v) => {
              mode = v;
              render();
            },
          ),
          v110Chart(data, map),
          $(
            "output",
            { "aria-live": "polite" },
            data[selected].name + " · " + usd(data[selected].value),
          ),
          fold(
            "All categories",
            ...data.map(({ name, value }, i) =>
              button(name + " · " + usd(value), () => pick(i), "secondary", {
                key: name,
              }),
            ),
          ),
        ),
      ),
      document.getElementById("root"),
    );
  }
  render();
}
module.exports = function buildGallery() {
  const scripts = [
    "src/shell/react.js",
    "src/shell/react-dom.js",
    "components.js",
  ].map(read);
  scripts.push("(" + gallery.toString() + ")()");
  return (
    '<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AXIS component gallery</title>' +
    css +
    '<style>.shell.gallery{display:grid;grid-template-columns:minmax(0,1fr);max-width:620px;gap:16px;margin:0 auto;padding:24px 16px;height:auto}.gallery header strong{letter-spacing:.12em;color:var(--accent);font-size:12px}.gallery output{text-align:center;font-weight:700}.gallery .sample-map{display:flex;min-height:150px;gap:3px}.gallery .sample-map button{min-width:0;padding:3px;overflow-wrap:anywhere}.gallery .sample-map [aria-pressed=true]{outline:2px solid var(--ink)}</style><body><div id="root"></div>' +
    scripts.map((s) => "<script>" + s + "</script>").join("") +
    "</body></html>"
  );
};
if (require.main === module) process.stdout.write(module.exports());
