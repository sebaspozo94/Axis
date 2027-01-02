"use strict";
const fs = require("node:fs"),
  path = require("node:path");
const registry = require("../src/shell/modules.json");

// Each UI or domain factory declares its own imports as a simple destructured
// parameter. Compile these names into lexical bindings, with no runtime parsing.
module.exports = function link(compile, readSource) {
  const published = new Set(),
    registered = new Set(),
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
      const header =
        /module\.exports\s*=\s*function\s+\w+\s*\(\s*\{([\w$,\s]*)\}\s*\)/.exec(
          source,
        );
      if (!header)
        throw Error("Expected a factory with named imports in " + file);
      const args = header[1]
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const instance = compile(file) + "({" + args.join(",") + "})";
      for (const name of names) {
        if (!/^[a-zA-Z_$][\w$]*$/.test(name) || published.has(name))
          throw Error("Invalid or duplicate export " + name);
        published.add(name);
        if (widgets) continue;
        // Defer cross-module calls so cyclic dependencies resolve after initialization.
        const target = group + "." + key + (screens ? ".helpers." : ".") + name;
        const call = screens
          ? target + ".apply(this,args)"
          : target + "(...args)";
        lines.push("function " + name + "(...args){return " + call + "}");
      }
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
  lines.push(compile("shell/install") + "(App,screenModules);");
  return lines.join("\n");
};
