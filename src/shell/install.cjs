"use strict";
// Class methods were non-enumerable. Existing prototype additions were enumerable.
module.exports = function install(App, screens) {
  const owners = new Map();
  for (const [name, { methods, enumerable }] of Object.entries(screens)) {
    for (const [key, value] of Object.entries(methods)) {
      if (typeof value !== "function" || Object.hasOwn(App.prototype, key))
        throw Error(
          "Duplicate or invalid screen method " +
            key +
            " in " +
            name +
            " (previously " +
            (owners.get(key) || "App") +
            ")",
        );
      Object.defineProperty(App.prototype, key, {
        value,
        enumerable: enumerable.includes(key),
        configurable: true,
        writable: true,
      });
      owners.set(key, name);
    }
  }
};
