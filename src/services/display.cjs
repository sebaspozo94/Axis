"use strict";
// Device-only display choices. Keep the legacy keys and formats for rollback.
// Access storage lazily because private browsing may throw even on lookup.
module.exports = function displayPreferences(getStorage = () => localStorage) {
  const columns = "axis-holdings-columns";
  const layout = "axis-home-layout-23";
  const category = "folio-category-presentation";
  const read = (key, parse = (value) => value) => {
    try {
      return parse(getStorage().getItem(key));
    } catch {
      return null;
    }
  };
  const write = (key, value, serialize = String) => {
    try {
      getStorage().setItem(key, serialize(value));
      return true;
    } catch {
      return false;
    }
  };
  return {
    summary: () => read("axis-summary-24", JSON.parse),
    saveSummary: (list) => write("axis-summary-24", list, JSON.stringify),
    period: () => read("axis-period-41"),
    savePeriod: (value) => write("axis-period-41", value),
    homeExtras: () => read("folio-v6-home-extras") === "true",
    preference: (key) => read(key),
    savePreference: (key, value) => write(key, value),
    columns: () => read(columns, JSON.parse),
    saveColumns: (list) => write(columns, list, JSON.stringify),
    layout: () => read(layout, JSON.parse),
    saveLayout: (order) => write(layout, order, JSON.stringify),
    category: () => read(category),
    saveCategory: (value) => write(category, value),
  };
};
