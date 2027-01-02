# Mobile reference
AXIS-Design-Preview.pdf, proposed column, 375 × 812. Dashboard shows net worth once and leaves room for budget and remaining funds. Activity groups three filters and keeps both Dec 22 purchases visible. Holdings pairs chart and table colors with right-aligned gains. Reuse V89 styling. Preserve both chart styles, zoom, touch and keyboard navigation. Visual comparison pending.
The reporting extraction retains the existing shell, CSS and public chart API.
Checked the synthetic WebKit Dashboard at 390 × 844. Net worth appears once, with January budget and remaining amount above navigation. Exact 375 × 812 PDF comparison still pending.

Settings remains bound to the same public vault methods.

Dashboard, account and reporting adapters share ledger reads without changing labels or periods.

src/design/system.css defines shared radii, row height, title size, palette and preview layouts. Preserve theme overrides in foundation.css. Generate a standalone development page with node tools/gallery.cjs > /tmp/axis-gallery.html. No vault, network or worker is loaded. Legacy rules still require consolidation.

Screen adapters reuse the existing components, distribution chart and shell styles. No screen-specific chart style preference was introduced.

src/ui/plots.cjs owns shared time plots, treemaps, legends and rings. src/ui/fields.cjs contains fields and grouped inputs.

Compared all three proposed PDF pages at 375 × 812. Synthetic screenshots generated via AXIS_PREVIEW_DIR. Dashboard and Activity fit. Dashboard budget layout and Holdings help links still differ from the reference.

Reviewed Dashboard, Activity and Holdings at 375 × 812 with a fixed Dec 22 synthetic fixture. Both purchases are visible. The budget amount and remaining amount fit above navigation. Missing daily prices stay unavailable. This is visual review, not a pixel match.

The UI split preserves the reviewed 375 × 812 layout. The preceding polish checkpoint passed both pinned browser engines.
