"use strict";
const fs = require("node:fs"),
  path = require("node:path");
const registry = require("../src/shell/modules.json");

// The original root adapters capture these callbacks before factories initialize.
// Keep just these bindings hoisted. All other imports use direct lexical references.
const early = new Set([
  "accounts20",
  "assets412",
  "axis13Observation",
  "axis44Income",
  "breakdown",
  "catName",
  "category67",
  "combinedBalances341",
  "date20",
  "destinations67",
  "earningKinds40",
  "flagged27",
  "history68",
  "investmentSnapshots341",
  "liquidity341",
  "merchant26",
  "observation34",
  "options20",
  "posting331",
  "receipt19",
  "scope29",
  "source412",
  "sources412",
  "v102Context",
  "v102Effective",
  "v81Children",
  "v90Activity",
  "v90Hierarchy",
]);
module.exports = function link(compile, readSource, compact) {
  const published = new Set(),
    registered = new Set(),
    bindings = [],
    lines = [];
  for (const [group, entries] of Object.entries(registry)) {
    const widgets = group === "widgets",
      screens = group === "screenModules";
    const factories = [];
    for (const [key, { path: file, exports: names }] of Object.entries(
      entries,
    )) {
      if (
        !/^(?:engine|panels|state|services|ui|screens|widgets)\/[a-z]+$/.test(
          file,
        ) ||
        registered.has(file)
      )
        throw Error("Invalid or duplicate registration " + file);
      registered.add(file);
      const source = readSource(file + ".cjs");
      // In the browser bundle each factory gets its own scope within the shell.
      // Strip only the plain destructured header. No default arguments or aliases.
      const match =
        /^"use strict";\s*module\.exports\s*=\s*function\s+\w+\s*\(\s*\{([\w$,\s]*)\}\s*\)\s*\{([\s\S]*)\};\s*$/.exec(
          source,
        );
      if (!match || /\brequire\s*\(/.test(source))
        throw Error("Unsupported factory format in " + file);
      const instance = "\n// " + file + "\n(()=>{" + compact(match[2]) + "})()";
      const direct = [];
      for (const name of names) {
        if (!/^[a-zA-Z_$][\w$]*$/.test(name) || published.has(name))
          throw Error("Invalid or duplicate export " + name);
        published.add(name);
        if (widgets) continue;
        if (early.has(name))
          lines.push(
            "function " +
              name +
              "(...args){return " +
              group +
              "." +
              key +
              "." +
              name +
              "(...args)}",
          );
        else direct.push(name);
      }
      if (direct.length)
        bindings.push(
          "const {" +
            direct.join(",") +
            "}=" +
            group +
            "." +
            key +
            (screens ? ".helpers" : "") +
            ";",
        );
      if (widgets)
        lines.push("const {" + names.join(",") + "}=" + instance + ";");
      else factories.push(key + ":" + instance);
    }
    if (!widgets)
      lines.push("const " + group + "={" + factories.join(",\n") + "};");
  }
  for (const folder of ["screens", "panels", "widgets"]) {
    for (const file of fs.readdirSync(
      path.resolve(__dirname, "../src", folder),
    )) {
      if (
        file.endsWith(".cjs") &&
        !registered.has(folder + "/" + file.slice(0, -4))
      )
        throw Error("Unregistered " + folder + "/" + file);
    }
  }
  lines.unshift("const workspace=" + compile("services/workspace") +
    "({getVault:()=>window.FolioVault,getSync:()=>window.FolioSync,clock183,syncHours,iso,axis66BackupLimit,storage:()=>localStorage,online:()=>navigator.onLine,visible:()=>!document.hidden});const {slot183}=workspace;");
  lines.unshift("const displayPrefs=" + compile("services/display") + "();");
  lines.push(...bindings);
  lines.push(compile("shell/install") + "(App,screenModules);");
  return lines.join("\n");
};
