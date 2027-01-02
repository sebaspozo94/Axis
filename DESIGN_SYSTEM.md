# AXIS visual system

Use the proposed column of AXIS-Design-Preview.pdf at 375 × 812. The candidate was visually reviewed with generated Dec 22 records. The amounts and plotted history differ from the reference data.

| Screen | Visual contract |
| --- | --- |
| Dashboard | Show net worth once. Keep the date and period change near the value. Place range controls below the slider. Show spending above the budget bar, with scope and remaining amount beneath it. |
| Activity | Group Type, Category and Subcategory. Keep the date grid, balance and two example purchases visible in the five-week reference month. |
| Holdings | Pair ticker colors with the selected chart, right-align amounts and show units under each ticker. Missing daily quotes stay unavailable. Group related help disclosures under the comparison. |

## Sources

The HTML template retains CSS cascade order. Start with src/design/system.css for radii, title size, row geometry, responsive surfaces and preview layouts. Keep the existing palette overrides in foundation.css. Use gestures.css for touch rules and navigation.css and mobile.css for layout constraints. Older feature selectors remain where they protect a workflow or theme. Check both themes, nested scrolling, landscape layout and zoom before changing them.

Use src/ui/controls.cjs and components.cjs for buttons, disclosures, search and segmented controls. Fields live in fields.cjs. Use plots.cjs and widgets/charts.cjs for chart geometry and interactive React views. The distribution adapter in src/ui/distribution.cjs reads the global Appearance preference. Keep chart selection separate from navigation. Do not store chart format in individual views.

## Gallery

Run `node tools/gallery.cjs > /tmp/axis-gallery.html` after rebuilding. Open the generated file locally. It uses bundled React, real controls and synthetic values with in-memory settings. It does not load the vault, network or service worker. With Playwright installed, run `node tools/check-gallery.cjs` for keyboard, theme, chart style and viewport checks.
The pre-release optimization preserved screen source and styling. Only a trailing blank CSS line was removed.
At 522d7ac the four-width gallery passed again. The synthetic 375 × 812 Dashboard, Activity and Holdings screenshots were reviewed again. Physical device behavior remains unverified.

The shared card gap, primary plot width and font stack live in src/design/system.css. Responsive workspace cards consume the common gap. Specialized compact layouts remain explicit exceptions.

Read panel preferences through displayPrefs. Continue to render the current selection and notify about session-only choices when the browser denies persistence.

Primary and secondary plot widths, label size, focus stroke and slice transition use system.css defaults. Reduced motion disables slice motion. Forced colors use a system focus stroke and outline. Keep SVG tabindex lowercase with this runtime. Mixed-case tabIndex produced an unfocusable path in Chromium. Test focus before pressing Enter and Space.

The 375 × 812 synthetic Dashboard, Activity and Holdings captures matched byte-for-byte across the final CSS cleanup. This comparison does not cover other themes, device engines or physical devices.
