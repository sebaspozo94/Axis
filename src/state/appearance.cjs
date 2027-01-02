"use strict";
module.exports = function createAppearance({ displayPrefs, documentSafe181, v111Prefs }) {
  function axis21ActivityView() {
    try {
      const v = displayPrefs.preference("axis-activity-view-v83");
      return ["list", "charts"].includes(v) ? v : "calendar";
    } catch {
      return "calendar";
    }
  }
  function axis21RememberActivityView(view) {
    try {
      displayPrefs.savePreference("axis-activity-view-v83", view);
    } catch {}
  }
  function v111Pref(key) {
    try {
      const val = displayPrefs.preference("folio-v111-" + key);
      if (key === "period" && ["year", "lifetime"].includes(val)) return val;
      if (key === "hideZero" && (val === "true" || val === "false"))
        return val === "true";
    } catch {}
    return v111Prefs[key];
  }
  function v111SetPref(key, val) {
    v111Prefs[key] = val;
    try {
      displayPrefs.savePreference("folio-v111-" + key, String(val));
    } catch {}
  }
  function pref18(k, def = "") {
    try {
      return displayPrefs.preference("axis18-" + k) || def;
    } catch {
      return def;
    }
  }
  function store18(k, v) {
    try {
      displayPrefs.savePreference("axis18-" + k, v);
    } catch {}
  }
  function pref181(i, fallback) {
    const theme = documentSafe181();
    return theme === "light" || !theme
      ? [
          "#5058b4",
          "#327987",
          "#7365af",
          "#43688c",
          "#378077",
          "#65539e",
          "#6a618a",
        ][i % 7]
      : fallback;
  }
  return {
    axis21ActivityView,
    axis21RememberActivityView,
    v111Pref,
    v111SetPref,
    pref18,
    store18,
    pref181,
  };
};
