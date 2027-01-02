// Optional offline audit from the repo root. Requires acorn 8.19.2 and eslint-scope 8.4.0.
// Review findings manually. Dynamic lookup and public APIs are outside this check.
const fs = require("fs"),
  acorn = require("acorn"),
  scope = require("eslint-scope");
const read = (p) => fs.readFileSync(p, "utf8");
const parse = (s) =>
  acorn.parse(s, { ecmaVersion: 2023, ranges: true, locations: true });
const sm = (a) => scope.analyze(a, { ecmaVersion: 2022 });
const app = read("app.js"),
  ast = parse(app),
  appScopes = sm(ast);
const appRoot = appScopes.acquire(
  ast.body[0].expression.callee.body.body.find(
    (x) =>
      x.type === "ExpressionStatement" &&
      x.expression.type === "CallExpression",
  ).expression.callee,
);
const registry = require(process.cwd() + "/src/shell/modules.json");
const issues = [];
let count = 0;
for (const { path } of Object.values(registry).flatMap(Object.values)) {
  const source = read("src/" + path + ".cjs"),
    tree = parse(source);
  const factory = tree.body[1].expression.right;
  const deps = factory.params[0].properties.map((p) => p.key.name);
  for (const ref of sm(tree).globalScope.through)
    if (appRoot.set.has(ref.identifier.name))
      issues.push([path, "captured", ref.identifier.name]);
  for (const dep of deps)
    if (!appRoot.set.has(dep)) issues.push([path, "missing", dep]);
  count += deps.length;
}
if (issues.length) throw Error(JSON.stringify(issues));
const unused = appScopes.scopes
  .flatMap((s) => s.variables)
  .filter(
    (v) =>
      v.defs.some((d) => d.type === "FunctionName" || d.type === "Variable") &&
      !v.references.some((r) => r.isRead()) &&
      v.name !== "arguments",
  );
// Named function expressions are called through their outer binding.
const candidates = unused.filter(
  (v) => v.scope.type !== "function-expression-name",
);
console.log(
  JSON.stringify(
    {
      dependencyCount: count,
      review: candidates.map((v) => ({
        name: v.name,
        line: v.identifiers[0].loc.start.line,
      })),
    },
    null,
    2,
  ),
);
