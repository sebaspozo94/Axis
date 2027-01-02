"use strict";
module.exports = function controls({ $ }) {
  const fold = (title, ...content) =>
    $(
      "details",
      { className: "collapse" },
      $("summary", null, title),
      $("div", { className: "stack" }, ...content),
    );

  const button = (label, fn, cls = "secondary", props = {}) =>
    $(
      "button",
      { type: "button", className: "btn " + cls, onClick: fn, ...props },
      label,
    );
  return { button, fold };
};
